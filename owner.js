const express = require('express');
const bcrypt = require('bcryptjs');
const { getDb, hash } = require('./db');
const tokenLib = require('./token');
const S = require('./seguranca');
const fs = require('fs');
const CAT = require('./catalogo');
const PAPEIS = ['admin', 'coordenacao', 'professor', 'secretaria'];
const PERMS_PADRAO = { turmas: true, relatorios: true, evoia: true, tickets: true, treinamento: true };
const ehLogin = (u) => /^[a-z0-9._-]{3,40}$/i.test(u || '');

const router = express.Router();

async function requireOwner(req, res, next) {
  const auth = req.header('authorization') || req.header('x-owner-token') || '';
  const t = auth.startsWith('Bearer ') ? auth.slice(7) : auth;
  const db = await getDb();
  const payload = tokenLib.verify(t);
  if (!payload || !payload.owner || !db.data.owner) {
    return res.status(401).json({ error: 'Acesso restrito ao dono da plataforma' });
  }
  // senha provisória: só deixa trocar a senha
  if (db.data.owner.mustChangePassword && req.path !== '/change-password') return res.status(403).json({ error: 'Troque sua senha para continuar.' });
  req.db = db;
  next();
}

async function logVisit(db, { acao, escolaId, escolaNome, detalhe }) {
  if (db.data.ownerVisitLog.length > 5000) db.data.ownerVisitLog.splice(0, db.data.ownerVisitLog.length - 5000); // guarda os 5.000 mais recentes
  db.data.ownerVisitLog.push({
    id: db.data.ownerVisitLog.length + 1,
    quando: new Date().toISOString(),
    acao,
    escolaId: escolaId || null,
    escolaNome: escolaNome || null,
    detalhe: detalhe || null,
  });
  await db.write();
}

// POST /api/owner/login { username, password } — sem campo "escola"
router.post('/login', async (req, res) => {
  const { username, password } = req.body || {};
  if (S.bloqueado(req, 'dono')) return res.status(429).json({ error: 'Muitas tentativas. Espere 15 minutos e tente de novo.' });
  const db = await getDb();
  const owner = db.data.owner;
  const ok = owner && String(owner.username).toLowerCase() === String(username || '').trim().toLowerCase();
  if (!S.confere(password, ok ? owner.passwordHash : null)) {
    S.registraFalha(req, 'dono');
    return res.status(401).json({ error: 'Usuário ou senha inválidos' });
  }
  S.limpaFalhas(req, 'dono');
  const t = tokenLib.sign({ owner: true, username: owner.username }, 1000 * 60 * 60 * 12); // sessão do dono: 12 h
  await logVisit(db, { acao: 'login', detalhe: 'Login do dono na plataforma' });
  res.json({ token: t, mustChangePassword: !!owner.mustChangePassword, user: { username: owner.username, role: 'owner', avatar: owner.avatar || null } });
});

// GET /api/owner/schools — lista todas as escolas (a escola nunca é notificada)
router.get('/schools', requireOwner, async (req, res) => {
  const db = req.db;
  const schools = db.data.schools.map((s) => ({
    id: s.id, slug: s.slug, name: s.name, city: s.city, state: s.state,
    active: s.active !== false,
    totalUsers: s.users.length,
    totalClasses: s.classes.length,
    totalStudents: s.classes.reduce((a, c) => a + c.students.length, 0),
    totalCourses: CAT.licencas(s).length,
    masters: s.users.filter((u) => u.role === 'admin').map((u) => u.name || u.username),
  }));
  await logVisit(db, { acao: 'listar_escolas', detalhe: `${schools.length} escolas listadas` });
  res.json({ schools });
});

// GET /api/owner/schools/:id — detalhe (gera entrada no log privado)
router.get('/schools/:id', requireOwner, async (req, res) => {
  const db = req.db;
  const school = db.data.schools.find((s) => s.id === Number(req.params.id));
  if (!school) return res.status(404).json({ error: 'Escola não encontrada' });

  await logVisit(db, {
    acao: 'ver_detalhe_escola', escolaId: school.id, escolaNome: school.name,
    detalhe: 'Dono acessou detalhe da escola',
  });

  res.json({
    school: {
      id: school.id, slug: school.slug, name: school.name, city: school.city, state: school.state,
      active: school.active !== false,
      logoDataUrl: school.logoDataUrl || null,
      email: school.email || '', phone: school.phone || '', cpfCnpj: school.cpfCnpj || '',
      users: school.users.map((u) => ({ id: u.id, username: u.username, name: u.name, role: u.role, email: u.email || '', phone: u.phone || '', active: u.active !== false })),
      licenses: CAT.licencas(school), enabledCourses: CAT.ligados(school),
      classes: school.classes.map((c) => ({
        id: c.id, name: c.name,
        students: c.students.map((s) => ({ id: s.id, name: s.name, username: s.username })),
      })),
    },
  });
});

// GET /api/owner/visit-log — log privado, visível SÓ pro dono
router.get('/visit-log', requireOwner, async (req, res) => {
  res.json({ log: [...req.db.data.ownerVisitLog].reverse() });
});

// GET /api/owner/suggestions
router.get('/suggestions', requireOwner, async (req, res) => {
  res.json({ suggestions: [...req.db.data.suggestions].reverse() });
});

// PUT /api/owner/schools/:id/users/:userId { username?, password?, name? }
// Só o dono pode trocar o LOGIN de um usuário de escola. Senha também pode
// ser trocada por aqui (útil se a escola perder acesso total).
router.put('/schools/:id/users/:userId', requireOwner, async (req, res) => {
  const db = req.db;
  const school = db.data.schools.find((s) => s.id === Number(req.params.id));
  if (!school) return res.status(404).json({ error: 'Escola não encontrada' });
  const user = school.users.find((u) => u.id === Number(req.params.userId));
  if (!user) return res.status(404).json({ error: 'Usuário não encontrado' });

  const { username, password, name } = req.body || {};
  if (username && username.trim() && username.trim() !== user.username) {
    const emUso = school.users.some((u) => u.id !== user.id && u.username === username.trim());
    if (emUso) return res.status(409).json({ error: 'Já existe outro usuário com esse login nesta escola' });
    user.username = username.trim();
  }
  if (password) {
    if (!S.senhaForte(password)) return res.status(400).json({ error: 'A senha precisa ter pelo menos 8 caracteres, com letras e números' });
    if (S.ehSenhaPublica(password)) return res.status(400).json({ error: 'Esta senha é pública e não pode ser usada' });
    user.passwordHash = hash(password);
    user.mustChangePassword = true; // senha provisória: a pessoa cria a dela no próximo acesso
  }
  if (name && name.trim()) user.name = S.txt(name, 120);

  await db.write();
  await logVisit(db, {
    acao: 'editar_login_senha_usuario', escolaId: school.id, escolaNome: school.name,
    detalhe: `Login/senha do usuário "${user.username}" foi alterado pelo dono`,
  });
  res.json({ user: { id: user.id, username: user.username, name: user.name, role: user.role } });
});

// PUT /api/owner/schools/:id/status { active: true|false }
// Trava/destrava o acesso de uma escola inteira (ex: inadimplência).
router.put('/schools/:id/status', requireOwner, async (req, res) => {
  const db = req.db;
  const school = db.data.schools.find((s) => s.id === Number(req.params.id));
  if (!school) return res.status(404).json({ error: 'Escola não encontrada' });

  const { active } = req.body || {};
  school.active = !!active;
  await db.write();
  await logVisit(db, {
    acao: school.active ? 'reativar_escola' : 'suspender_escola',
    escolaId: school.id, escolaNome: school.name,
    detalhe: school.active ? 'Acesso da escola reativado pelo dono' : 'Acesso da escola suspenso pelo dono',
  });
  res.json({ school: { id: school.id, active: school.active } });
});

// PUT /api/owner/change-password { currentPassword, newPassword }
router.put('/change-password', requireOwner, async (req, res) => {
  const db = req.db;
  const { currentPassword, newPassword } = req.body || {};
  if (!S.senhaForte(newPassword)) return res.status(400).json({ error: 'A senha precisa ter pelo menos 8 caracteres, com letras e números' });
  if (S.ehSenhaPublica(newPassword)) return res.status(400).json({ error: 'Esta senha é pública e não pode ser usada' });
  if (S.bloqueado(req, 'dono-troca')) return res.status(429).json({ error: 'Muitas tentativas. Espere 15 minutos e tente de novo.' });
  if (!bcrypt.compareSync(currentPassword || '', db.data.owner.passwordHash)) {
    S.registraFalha(req, 'dono-troca');
    return res.status(401).json({ error: 'Senha atual incorreta' });
  }
  if (currentPassword === newPassword) return res.status(400).json({ error: 'A nova senha precisa ser diferente da atual' });
  db.data.owner.passwordHash = hash(newPassword);
  db.data.owner.mustChangePassword = false;
  await db.write();
  res.json({ ok: true });
});

// POST /api/owner/schools { schoolName, city, state, adminName, adminUsername, adminPassword }
// Cadastrar uma escola nova na plataforma é ação exclusiva do Painel Evolution —
// a autorização do dono É o próprio ato de criar por aqui.
router.post('/schools', requireOwner, async (req, res) => {
  const db = req.db;
  const b = req.body || {};
  const schoolName = S.txt(b.schoolName, 120), city = S.txt(b.city, 80), state = S.txt(b.state, 40);
  const adminName = S.txt(b.adminName, 120), adminUsername = S.txt(b.adminUsername, 60), adminPassword = typeof b.adminPassword === 'string' ? b.adminPassword : '';
  if (!schoolName || !adminName || !adminUsername || !adminPassword) {
    return res.status(400).json({ error: 'Preencha nome da escola, nome do admin, usuário e senha' });
  }
  if (!S.senhaForte(adminPassword)) return res.status(400).json({ error: 'A senha precisa ter pelo menos 8 caracteres, com letras e números' });
  if (S.ehSenhaPublica(adminPassword)) return res.status(400).json({ error: 'Esta senha é pública e não pode ser usada' });
  const slugify = (name) => name.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  let slug = slugify(schoolName);
  let suffix = 1;
  while (db.data.schools.some((s) => s.slug === slug)) {
    slug = slugify(schoolName) + '-' + (++suffix);
  }

  if (!ehLogin(adminUsername)) return res.status(400).json({ error: 'O usuário deve ter de 3 a 40 caracteres: letras, números, ponto, hífen ou sublinhado (sem espaços)' });
  const validos = (db.data.catalog || []).filter((c) => !c.archived).map((c) => c.id);
  const licenses = Array.isArray(b.licenses) ? [...new Set(b.licenses.filter((id) => validos.includes(id)))] : CAT.IDS_BASE.slice();
  const school = {
    id: (db.data.schools.reduce((max, s) => Math.max(max, s.id), 0) || 0) + 1,
    slug, name: schoolName, city: city || '', state: state || '', createdAt: new Date().toISOString(),
    active: true, logoDataUrl: null, email: '', phone: '', cpfCnpj: '', taxId: '', zip: S.txt(b.zip, 10),
    lang: ['pt-BR', 'en', 'es'].includes(b.lang) ? b.lang : 'en',
    users: [{
      id: 1, username: adminUsername, name: adminName, role: 'admin',
      passwordHash: hash(adminPassword), email: '', phone: '', cpf: '',
      permissions: { ...PERMS_PADRAO }, active: true,
      mustChangePassword: true, pwChecked: true, // senha provisória: a direção cria a dela no 1º acesso
    }],
    classes: [],
    tickets: [],
    licenses, enabledCourses: licenses.slice(),
  };
  db.data.schools.push(school);
  await db.write();
  await logVisit(db, { acao: 'criar_escola', escolaId: school.id, escolaNome: school.name, detalhe: 'Escola cadastrada pelo dono' });
  res.status(201).json({ school: { id: school.id, slug: school.slug, name: school.name, licenses } });
});

// DELETE /api/owner/schools/:id — exclusão de escola é sempre ação exclusiva do dono.
router.delete('/schools/:id', requireOwner, async (req, res) => {
  const db = req.db;
  const school = db.data.schools.find((s) => s.id === Number(req.params.id));
  if (!school) return res.status(404).json({ error: 'Escola não encontrada' });
  db.data.schools = db.data.schools.filter((s) => s.id !== school.id);
  if (Array.isArray(db.data.conversas)) {
    // conversas e anexos saem junto (LGPD)
    const ids = new Set(db.data.conversas.filter((c) => c.schoolId === school.id).map((c) => String(c.id)));
    try { const pasta = require('path').join(require('./db').DATA_DIR, 'anexos'); fs.readdirSync(pasta).forEach((f) => { if (ids.has(f.split('-')[0])) fs.unlinkSync(require('path').join(pasta, f)); }); } catch (_) {}
    db.data.conversas = db.data.conversas.filter((c) => c.schoolId !== school.id);
  }
  await db.write();
  await logVisit(db, { acao: 'excluir_escola', escolaId: school.id, escolaNome: school.name, detalhe: 'Escola excluída pelo dono' });
  res.json({ ok: true });
});

// GET /api/owner/backup — baixa uma cópia completa dos dados (só o dono)
router.get('/backup', requireOwner, async (req, res) => {
  const db = req.db;
  await logVisit(db, { acao: 'baixar_backup', detalhe: 'Dono baixou a cópia de segurança completa' });
  res.set('Content-Disposition', 'attachment; filename="evolution-america-backup-' + new Date().toISOString().slice(0, 10) + '.json"');
  res.type('application/json').send(JSON.stringify(db.data, null, 2));
});

// GET /api/owner/status — saúde dos dados: onde estão gravados e quando foi o último backup
router.get('/status', requireOwner, async (req, res) => {
  const { DATA_DIR } = require('./db');
  let backups = [];
  try { backups = fs.readdirSync(require('path').join(DATA_DIR, 'backups')).filter((f) => f.endsWith('.json')).sort().reverse(); } catch (_) {}
  res.json({ persistent: require('./db').DADOS_PERMANENTES, lastBackup: backups[0] || null, backups: backups.length });
});

// GET /api/owner/search?q=termo — busca estudantes por nome em todas as escolas
// (ferramenta de suporte do dono; a escola já tem sua própria busca restrita à
// própria base, ver /api/reports/search).
router.get('/search', requireOwner, async (req, res) => {
  const db = req.db;
  const q = (req.query.q || '').toLowerCase().trim();
  if (!q) return res.json({ results: [] });
  const results = [];
  db.data.schools.forEach((school) => {
    school.classes.forEach((klass) => {
      klass.students.forEach((st) => {
        if (st.name.toLowerCase().includes(q) || st.username.toLowerCase().includes(q)) {
          results.push({
            studentId: st.id, name: st.name, username: st.username,
            schoolId: school.id, schoolName: school.name,
            className: klass.name, enrolledModule: st.enrolledModule || 'm1',
          });
        }
      });
    });
  });
  res.json({ results });
});

// ===================== CURSOS (PRODUTOS) =====================
// GET /api/owner/catalog — todos os cursos, com quantas escolas contrataram cada um
router.get('/catalog', requireOwner, async (req, res) => {
  const db = req.db;
  const courses = (db.data.catalog || []).map((c) => ({
    ...CAT.publico(c, req.lang),
    schools: db.data.schools.filter((s) => CAT.licencas(s).includes(c.id)).length,
  }));
  res.json({ courses });
});

function textos3(v, max) {
  const o = {};
  if (v && typeof v === 'object') ['pt-BR', 'en', 'es'].forEach((l) => { const t = S.txt(v[l], max); if (t) o[l] = t; });
  return o;
}

// POST /api/owner/catalog { names:{pt-BR,en,es}, descs, audiences, icon } — novo curso (produto) no catálogo
router.post('/catalog', requireOwner, async (req, res) => {
  const db = req.db;
  const b = req.body || {};
  const names = textos3(b.names, 100);
  if (!names['pt-BR'] && !names.en && !names.es) return res.status(400).json({ error: 'Dê um nome ao curso' });
  const base = (names['pt-BR'] || names.en || names.es).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '').slice(0, 40) || 'curso';
  let id = 'c-' + base, n = 1;
  while (db.data.catalog.some((c) => c.id === id)) id = 'c-' + base + '-' + (++n);
  const curso = {
    id, builtin: false, ready: false, modules: [], icon: S.txt(b.icon, 4) || '📘',
    name: names, desc: textos3(b.descs, 600), audience: textos3(b.audiences, 60), archived: false, createdAt: new Date().toISOString(),
  };
  db.data.catalog.push(curso);
  await db.write();
  await logVisit(db, { acao: 'criar_curso', detalhe: 'Curso "' + CAT.nome(curso, 'pt-BR') + '" criado no catálogo' });
  res.status(201).json({ course: CAT.publico(curso, req.lang) });
});

// PUT /api/owner/catalog/:id { names?, descs?, audiences?, icon?, archived? }
router.put('/catalog/:id', requireOwner, async (req, res) => {
  const db = req.db;
  const c = db.data.catalog.find((x) => x.id === req.params.id);
  if (!c) return res.status(404).json({ error: 'Curso não encontrado' });
  const b = req.body || {};
  if (b.names) { const n = textos3(b.names, 100); if (Object.keys(n).length) c.name = { ...c.name, ...n }; }
  if (b.descs) c.desc = { ...(c.desc || {}), ...textos3(b.descs, 600) };
  if (b.audiences) c.audience = { ...(c.audience || {}), ...textos3(b.audiences, 60) };
  if (typeof b.icon === 'string' && b.icon.trim()) c.icon = S.txt(b.icon, 4);
  if (typeof b.archived === 'boolean') c.archived = b.archived;
  // carga horária oficial do curso (horas) que sai no certificado; vazio = a plataforma calcula pelo conteúdo
  if (b.cargaHoraria !== undefined) { const h = Number(String(b.cargaHoraria).replace(',', '.')); c.cargaHoraria = b.cargaHoraria === null || b.cargaHoraria === '' ? null : (h > 0 && h <= 2000 ? Math.round(h * 10) / 10 : c.cargaHoraria || null); }
  // capas por idioma: { 'pt-BR': dataUrl | null, en: ..., es: ... } (null = volta para a capa padrão)
  if (b.covers && typeof b.covers === 'object') {
    c.covers = c.covers || {};
    for (const l of ['pt-BR', 'en', 'es']) {
      if (!(l in b.covers)) continue;
      const v = b.covers[l];
      if (v === null || v === '') { delete c.covers[l]; continue; }
      if (typeof v !== 'string' || v.length > 700000 || !/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(v)) return res.status(400).json({ error: 'Imagem muito grande. Use um arquivo menor (até ~500KB).' });
      c.covers[l] = v;
    }
    c.coverV = (c.coverV || 1) + 1;
  }
  await db.write();
  await logVisit(db, { acao: 'editar_curso', detalhe: 'Curso "' + CAT.nome(c, 'pt-BR') + '" atualizado' + (b.archived === true ? ' (arquivado)' : b.archived === false ? ' (reativado)' : '') });
  res.json({ course: CAT.publico(c, req.lang) });
});

// PUT /api/owner/schools/:id/licenses { licenses: [ids] } — quais cursos esta escola contratou
router.put('/schools/:id/licenses', requireOwner, async (req, res) => {
  const db = req.db;
  const school = db.data.schools.find((s) => s.id === Number(req.params.id));
  if (!school) return res.status(404).json({ error: 'Escola não encontrada' });
  const lista = (req.body || {}).licenses;
  if (!Array.isArray(lista)) return res.status(400).json({ error: 'Dados inválidos' });
  const validos = db.data.catalog.map((c) => c.id);
  const novas = [...new Set(lista.filter((id) => validos.includes(id)))];
  const antes = CAT.licencas(school);
  const ligadosAntes = CAT.ligados(school);
  school.licenses = novas;
  // curso recém-contratado já chega ligado; curso retirado sai do ambiente da escola
  school.enabledCourses = novas.filter((id) => ligadosAntes.includes(id) || !antes.includes(id));
  await db.write();
  const add = novas.filter((id) => !antes.includes(id)), rem = antes.filter((id) => !novas.includes(id));
  await logVisit(db, { acao: 'cursos_da_escola', escolaId: school.id, escolaNome: school.name, detalhe: 'Cursos contratados: +' + add.length + ' / -' + rem.length + (add.length ? ' (liberou ' + add.join(', ') + ')' : '') + (rem.length ? ' (retirou ' + rem.join(', ') + ')' : '') });
  res.json({ licenses: school.licenses, enabledCourses: school.enabledCourses });
});

// ===================== ACESSOS DA ESCOLA (MASTER) =====================
// POST /api/owner/schools/:id/users { name, username, password, role } — o dono cria um acesso (ex.: outro master)
router.post('/schools/:id/users', requireOwner, async (req, res) => {
  const db = req.db;
  const school = db.data.schools.find((s) => s.id === Number(req.params.id));
  if (!school) return res.status(404).json({ error: 'Escola não encontrada' });
  const b = req.body || {};
  const name = S.txt(b.name, 120), username = S.txt(b.username, 40), password = typeof b.password === 'string' ? b.password : '';
  const role = PAPEIS.includes(b.role) ? b.role : 'admin';
  if (!name || !username || !password) return res.status(400).json({ error: 'Preencha nome, usuário e senha' });
  if (!ehLogin(username)) return res.status(400).json({ error: 'O usuário deve ter de 3 a 40 caracteres: letras, números, ponto, hífen ou sublinhado (sem espaços)' });
  if (!S.senhaForte(password)) return res.status(400).json({ error: 'A senha precisa ter pelo menos 8 caracteres, com letras e números' });
  if (S.ehSenhaPublica(password)) return res.status(400).json({ error: 'Esta senha é pública e não pode ser usada' });
  if (school.users.some((u) => u.username === username)) return res.status(409).json({ error: 'Já existe outro usuário com esse login nesta escola' });
  const user = {
    id: school.users.reduce((m, u) => Math.max(m, u.id), 0) + 1, username, name, role,
    passwordHash: hash(password), email: '', phone: '', cpf: '', permissions: { ...PERMS_PADRAO }, active: true, mustChangePassword: true, pwChecked: true,
  };
  school.users.push(user);
  await db.write();
  await logVisit(db, { acao: 'criar_acesso', escolaId: school.id, escolaNome: school.name, detalhe: 'Acesso "' + username + '" (' + role + ') criado pelo dono' });
  res.status(201).json({ user: { id: user.id, username, name, role, active: true } });
});

// PUT /api/owner/schools/:id/users/:userId/role { role } — dar ou tirar o nível master da escola
router.put('/schools/:id/users/:userId/role', requireOwner, async (req, res) => {
  const db = req.db;
  const school = db.data.schools.find((s) => s.id === Number(req.params.id));
  if (!school) return res.status(404).json({ error: 'Escola não encontrada' });
  const user = school.users.find((u) => u.id === Number(req.params.userId));
  if (!user) return res.status(404).json({ error: 'Usuário não encontrado' });
  const role = (req.body || {}).role;
  if (!PAPEIS.includes(role)) return res.status(400).json({ error: 'Dados inválidos' });
  if (user.role === 'admin' && role !== 'admin' && school.users.filter((u) => u.role === 'admin' && u.active !== false).length <= 1) {
    return res.status(400).json({ error: 'A escola precisa ter pelo menos um master ativo' });
  }
  user.role = role;
  if (role === 'admin') user.active = true;
  await db.write();
  await logVisit(db, { acao: 'nivel_de_acesso', escolaId: school.id, escolaNome: school.name, detalhe: 'Nível de "' + user.username + '" agora é ' + role });
  res.json({ user: { id: user.id, username: user.username, role: user.role } });
});

// ===================== FOTO DO PERFIL DO DONO =====================
router.get('/me', requireOwner, async (req, res) => res.json({ user: { username: req.db.data.owner.username, role: 'owner', avatar: req.db.data.owner.avatar || null } }));
router.put('/avatar', requireOwner, async (req, res) => {
  const v = (req.body || {}).avatar;
  if (!S.fotoOk(v)) return res.status(400).json({ error: 'Imagem muito grande. Use um arquivo menor (até ~500KB).' });
  req.db.data.owner.avatar = v || null; await req.db.write();
  res.json({ avatar: req.db.data.owner.avatar });
});

// ===================== TLT FÁCIL DO DONO =====================
router.get('/tlt', requireOwner, async (req, res) => res.json({ tlt: req.db.data.owner.tlt || {} }));
router.put('/tlt', requireOwner, async (req, res) => {
  const t = require('./tlt-progresso').limpa(req.body, req.db.data.owner.tlt);
  if (!t) return res.status(400).json({ error: 'Dados inválidos' });
  req.db.data.owner.tlt = t; await req.db.write();
  res.json({ tlt: t });
});

// ===================== 👁 VER COMO (só visualização) =====================
// O dono abre o ambiente de uma pessoa da escola (equipe, estudante ou responsável) para conferir as telas.
// O acesso dura 1 hora, é só leitura (nada é gravado) e fica registrado no log de visitas.
const PAPEL_EQ = { admin: 'Direção', secretaria: 'Secretaria', coordenacao: 'Coordenação', professor: 'Professor(a)' };
router.get('/ver-como/:schoolId', requireOwner, async (req, res) => {
  const sc = req.db.data.schools.find((x) => x.id === Number(req.params.schoolId));
  if (!sc) return res.status(404).json({ error: 'Escola não encontrada' });
  res.json({
    escola: sc.name,
    equipe: (sc.users || []).filter((u) => u.active !== false).map((u) => ({ id: u.id, nome: u.name || u.username, papel: PAPEL_EQ[u.role] || u.role })),
    estudantes: (sc.classes || []).flatMap((k) => k.students.map((st) => ({ id: st.id, nome: st.name, turma: k.name, temResp: !!(st.resp && st.resp.username) }))),
  });
});
router.post('/ver-como', requireOwner, async (req, res) => {
  const b = req.body || {}; const db = req.db;
  const sc = db.data.schools.find((x) => x.id === Number(b.schoolId));
  if (!sc) return res.status(404).json({ error: 'Escola não encontrada' });
  const H = 1000 * 60 * 60;
  let t = null, nome = '', papel = b.papel;
  if (papel === 'equipe') {
    const u = (sc.users || []).find((x) => x.id === Number(b.id)); if (!u) return res.status(404).json({ error: 'Pessoa não encontrada' });
    t = tokenLib.sign({ schoolId: sc.id, userId: u.id, previa: true }, H); nome = u.name || u.username;
  } else if (papel === 'aluno' || papel === 'resp') {
    let st = null; for (const k of sc.classes || []) { st = k.students.find((x) => x.id === Number(b.id)); if (st) break; }
    if (!st) return res.status(404).json({ error: 'Estudante não encontrado' });
    if (papel === 'resp' && !(st.resp && st.resp.username)) return res.status(400).json({ error: 'Este estudante não tem responsável com acesso.' });
    t = tokenLib.sign(papel === 'resp' ? { student: true, resp: true, schoolId: sc.id, studentId: st.id, previa: true } : { student: true, schoolId: sc.id, studentId: st.id, previa: true }, H);
    nome = papel === 'resp' ? (st.resp.nome || st.resp.username) : st.name;
  } else return res.status(400).json({ error: 'Escolha equipe, estudante ou responsável' });
  await logVisit(db, { acao: 'ver-como', escolaId: sc.id, escolaNome: sc.name, detalhe: `Ver como ${papel === 'equipe' ? 'equipe' : papel === 'resp' ? 'responsável' : 'estudante'}: ${nome}` });
  await db.write();
  res.json({ token: t, papel, nome, escola: sc.name, expira: Date.now() + H });
});

module.exports = { router, requireOwner };
