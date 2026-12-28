const express = require('express');
const bcrypt = require('bcryptjs');
const { getDb, hash } = require('./db');
const tokenLib = require('./token');
const S = require('./seguranca');
const fs = require('fs');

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
  const ok = owner && owner.username === String(username || '').trim();
  if (!S.confere(password, ok ? owner.passwordHash : null)) {
    S.registraFalha(req, 'dono');
    return res.status(401).json({ error: 'Usuário ou senha inválidos' });
  }
  S.limpaFalhas(req, 'dono');
  const t = tokenLib.sign({ owner: true, username: owner.username }, 1000 * 60 * 60 * 12); // sessão do dono: 12 h
  await logVisit(db, { acao: 'login', detalhe: 'Login do dono na plataforma' });
  res.json({ token: t, mustChangePassword: !!owner.mustChangePassword, user: { username: owner.username, role: 'owner' } });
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
      users: school.users.map((u) => ({ id: u.id, username: u.username, name: u.name, role: u.role, email: u.email || '', phone: u.phone || '' })),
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

  const school = {
    id: (db.data.schools.reduce((max, s) => Math.max(max, s.id), 0) || 0) + 1,
    slug, name: schoolName, city: city || '', state: state || '',
    active: true, logoDataUrl: null, email: '', phone: '', cpfCnpj: '', taxId: '', zip: S.txt(b.zip, 10),
    lang: ['pt-BR', 'en', 'es'].includes(b.lang) ? b.lang : 'en',
    users: [{
      id: 1, username: adminUsername, name: adminName, role: 'admin',
      passwordHash: hash(adminPassword), email: '', phone: '', cpf: '',
      permissions: { turmas: true, relatorios: true, evoia: true, tickets: true },
      mustChangePassword: true, pwChecked: true, // senha provisória: a direção cria a dela no 1º acesso
    }],
    classes: [],
    tickets: [],
  };
  db.data.schools.push(school);
  await db.write();
  await logVisit(db, { acao: 'criar_escola', escolaId: school.id, escolaNome: school.name, detalhe: 'Escola cadastrada pelo dono' });
  res.status(201).json({ school: { id: school.id, slug: school.slug, name: school.name } });
});

// DELETE /api/owner/schools/:id — exclusão de escola é sempre ação exclusiva do dono.
router.delete('/schools/:id', requireOwner, async (req, res) => {
  const db = req.db;
  const school = db.data.schools.find((s) => s.id === Number(req.params.id));
  if (!school) return res.status(404).json({ error: 'Escola não encontrada' });
  db.data.schools = db.data.schools.filter((s) => s.id !== school.id);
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
  res.json({ persistent: !!process.env.DATA_DIR, lastBackup: backups[0] || null, backups: backups.length });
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

module.exports = { router, requireOwner };
