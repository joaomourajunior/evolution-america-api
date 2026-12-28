const express = require('express');
const { requireSchoolAuth, requireSchoolAdmin } = require('./auth-middleware');
const S = require('./seguranca');
const { txt } = S;
const { hash } = require('./db');
const CAT = require('./catalogo');
const PAPEIS_EQUIPE = ['coordenacao', 'professor', 'secretaria'];
const PERMS_PADRAO = { turmas: true, relatorios: true, evoia: true, tickets: true, treinamento: true };
const ehLogin = (u) => /^[a-z0-9._-]{3,40}$/i.test(u || '');

const router = express.Router();
router.use(requireSchoolAuth);

// GET /api/schools/me — dados da própria escola (marca, contato, status)
router.get('/me', async (req, res) => {
  const s = req.school;
  res.json({
    school: {
      id: s.id, slug: s.slug, name: s.name, city: s.city, state: s.state,
      active: s.active !== false,
      logoDataUrl: s.logoDataUrl || null,
      email: s.email || '', phone: s.phone || '', cpfCnpj: s.cpfCnpj || '',
      taxId: s.taxId || s.cpfCnpj || '', zip: s.zip || '', lang: s.lang || 'en',
      courseCover: s.courseCover || null,
      modules: CAT.modulosDaEscola(req.db, s),
    },
  });
});

// PUT /api/schools/course-cover { title, desc, tag, color, imageDataUrl } — capa da trilha desta escola (direção)
router.put('/course-cover', requireSchoolAdmin, async (req, res) => {
  const b = req.body || {};
  const title = txt(b.title, 140);
  if (!title) return res.status(400).json({ error: 'Dados inválidos' });
  const cover = { title, desc: txt(b.desc, 600), tag: txt(b.tag, 60), color: /^#[0-9a-f]{6}$/i.test(b.color || '') ? b.color : null, imageDataUrl: (req.school.courseCover || {}).imageDataUrl || null };
  if (typeof b.imageDataUrl === 'string') {
    if (b.imageDataUrl && !/^data:image\/(png|jpe?g|webp|gif);base64,/i.test(b.imageDataUrl)) return res.status(400).json({ error: 'Dados inválidos' });
    if (b.imageDataUrl.length > 900000) return res.status(413).json({ error: 'Imagem muito grande. Use um arquivo menor (até ~500KB).' });
    cover.imageDataUrl = b.imageDataUrl || null;
  }
  req.school.courseCover = cover;
  await req.db.write();
  res.json({ courseCover: cover });
});

// PUT /api/schools/branding { logoDataUrl, email, phone, cpfCnpj, name, city, state }
// Autoatendimento da própria escola — restrito à direção (admin) da escola.
// O nome da escola também pode ser editado por aqui (ex: trocar o nome de
// demonstração pelo nome real da instituição). Nota importante: cadastrar ou
// excluir uma ESCOLA NOVA (não editar a que já existe) é ação exclusiva do
// Painel Evolution — ver routes/owner.js. Uma escola nunca cria outra escola.
router.put('/branding', requireSchoolAdmin, async (req, res) => {
  const db = req.db;
  const { logoDataUrl, email, phone, cpfCnpj, name, city, state, taxId, zip, lang } = req.body || {};
  if (typeof logoDataUrl === 'string') {
    if (logoDataUrl && !/^data:image\/(png|jpe?g|webp|gif);base64,/i.test(logoDataUrl)) return res.status(400).json({ error: 'Dados inválidos' });
    if (logoDataUrl.length > 700000) {
      return res.status(413).json({ error: 'Imagem muito grande. Use um arquivo menor (até ~500KB).' });
    }
    req.school.logoDataUrl = logoDataUrl || null;
  }
  if (typeof email === 'string') req.school.email = txt(email, 160);
  if (typeof phone === 'string') req.school.phone = txt(phone, 40);
  if (typeof cpfCnpj === 'string') req.school.cpfCnpj = txt(cpfCnpj, 30);
  if (typeof taxId === 'string') { req.school.taxId = txt(taxId, 30); req.school.cpfCnpj = req.school.taxId; } // EUA: EIN
  if (typeof zip === 'string') req.school.zip = txt(zip, 10);
  if (['pt-BR', 'en', 'es'].includes(lang)) req.school.lang = lang;
  if (typeof name === 'string' && name.trim()) req.school.name = txt(name, 120);
  if (typeof city === 'string') req.school.city = txt(city, 80);
  if (typeof state === 'string') req.school.state = txt(state, 40);
  await db.write();
  res.json({
    school: {
      name: req.school.name, city: req.school.city, state: req.school.state,
      logoDataUrl: req.school.logoDataUrl || null,
      email: req.school.email || '', phone: req.school.phone || '', cpfCnpj: req.school.cpfCnpj || '',
      taxId: req.school.taxId || '', zip: req.school.zip || '', lang: req.school.lang || 'en',
    },
  });
});

// GET /api/schools/users — lista os usuários da própria escola, com permissões
router.get('/users', requireSchoolAdmin, async (req, res) => {
  const users = req.school.users.map((u) => ({
    id: u.id, username: u.username, name: u.name, role: u.role, active: u.active !== false, me: u.id === req.user.id,
    mustChangePassword: !!u.mustChangePassword,
    permissions: u.role === 'admin' ? { ...PERMS_PADRAO } : { ...PERMS_PADRAO, ...(u.permissions || {}) },
    tlt: u.tlt || {},
  }));
  res.json({ users });
});

// PUT /api/schools/users/:userId/permissions { permissions: { turmas, relatorios, evoia } }
// A diretora decide, aos poucos, o que cada funcionário da própria escola pode ver.
// Nunca afeta outra escola — a rota só enxerga req.school (a escola de quem está logado).
router.put('/users/:userId/permissions', requireSchoolAdmin, async (req, res) => {
  const db = req.db;
  const user = req.school.users.find((u) => u.id === Number(req.params.userId));
  if (!user) return res.status(404).json({ error: 'Usuário não encontrado nesta escola' });
  if (user.role === 'admin') {
    return res.status(400).json({ error: 'A direção da escola sempre tem acesso completo' });
  }
  const { permissions } = req.body || {};
  if (!permissions || typeof permissions !== 'object') {
    return res.status(400).json({ error: 'permissions é obrigatório' });
  }
  user.permissions = {
    turmas: !!permissions.turmas,
    relatorios: !!permissions.relatorios,
    evoia: !!permissions.evoia,
    tickets: permissions.tickets === undefined ? (user.permissions || {}).tickets !== false : !!permissions.tickets,
    treinamento: permissions.treinamento === undefined ? (user.permissions || {}).treinamento !== false : !!permissions.treinamento,
  };
  await db.write();
  res.json({ user: { id: user.id, username: user.username, permissions: user.permissions } });
});

// ===================== EQUIPE (o master da escola cuida) =====================
function achaUsuario(req, res) {
  const user = req.school.users.find((u) => u.id === Number(req.params.userId));
  if (!user) { res.status(404).json({ error: 'Usuário não encontrado nesta escola' }); return null; }
  if (user.role === 'admin') { res.status(403).json({ error: 'Acessos master são cuidados pelo Painel Evolution' }); return null; }
  return user;
}

// POST /api/schools/users { name, username, password, role, permissions } — novo funcionário
router.post('/users', requireSchoolAdmin, async (req, res) => {
  const b = req.body || {};
  const name = txt(b.name, 120), username = txt(b.username, 40), password = typeof b.password === 'string' ? b.password : '';
  const role = PAPEIS_EQUIPE.includes(b.role) ? b.role : 'professor';
  if (!name || !username || !password) return res.status(400).json({ error: 'Preencha nome, usuário e senha' });
  if (!ehLogin(username)) return res.status(400).json({ error: 'O usuário deve ter de 3 a 40 caracteres: letras, números, ponto, hífen ou sublinhado (sem espaços)' });
  if (!S.senhaForte(password)) return res.status(400).json({ error: 'A senha precisa ter pelo menos 8 caracteres, com letras e números' });
  if (S.ehSenhaPublica(password)) return res.status(400).json({ error: 'Esta senha é pública e não pode ser usada' });
  if (req.school.users.some((u) => u.username === username)) return res.status(409).json({ error: 'Já existe outro usuário com esse login nesta escola' });
  if (req.school.users.length >= 300) return res.status(400).json({ error: 'Limite de usuários da escola atingido' });
  const p = b.permissions && typeof b.permissions === 'object' ? b.permissions : {};
  const user = {
    id: req.school.users.reduce((m, u) => Math.max(m, u.id), 0) + 1, username, name, role,
    passwordHash: hash(password), email: '', phone: '', cpf: '',
    permissions: Object.fromEntries(Object.keys(PERMS_PADRAO).map((k) => [k, p[k] === undefined ? true : !!p[k]])),
    active: true, mustChangePassword: true, pwChecked: true, createdBy: req.user.username,
  };
  req.school.users.push(user);
  await req.db.write();
  res.status(201).json({ user: { id: user.id, username, name, role, active: true, permissions: user.permissions } });
});

// PUT /api/schools/users/:userId/password { password } — o master libera uma senha provisória
router.put('/users/:userId/password', requireSchoolAdmin, async (req, res) => {
  const user = achaUsuario(req, res); if (!user) return;
  const password = (req.body || {}).password;
  if (!S.senhaForte(password)) return res.status(400).json({ error: 'A senha precisa ter pelo menos 8 caracteres, com letras e números' });
  if (S.ehSenhaPublica(password)) return res.status(400).json({ error: 'Esta senha é pública e não pode ser usada' });
  user.passwordHash = hash(password);
  user.mustChangePassword = true; // a pessoa cria a dela no próximo acesso
  await req.db.write();
  res.json({ ok: true });
});

// PUT /api/schools/users/:userId/active { active } — pausar ou reativar o acesso de um funcionário (nada é apagado)
router.put('/users/:userId/active', requireSchoolAdmin, async (req, res) => {
  const user = achaUsuario(req, res); if (!user) return;
  user.active = !!(req.body || {}).active;
  await req.db.write();
  res.json({ user: { id: user.id, active: user.active } });
});

// PUT /api/schools/users/:userId/role { role } — função do funcionário (coordenação, professor, secretaria)
router.put('/users/:userId/role', requireSchoolAdmin, async (req, res) => {
  const user = achaUsuario(req, res); if (!user) return;
  const role = (req.body || {}).role;
  if (!PAPEIS_EQUIPE.includes(role)) return res.status(400).json({ error: 'Dados inválidos' });
  user.role = role;
  await req.db.write();
  res.json({ user: { id: user.id, role } });
});

// ===================== CURSOS DA ESCOLA =====================
// GET /api/schools/courses — cursos contratados (e se estão ligados no ambiente da escola)
router.get('/courses', async (req, res) => {
  const lic = CAT.licencas(req.school), on = CAT.ligados(req.school);
  const courses = (req.db.data.catalog || []).filter((c) => lic.includes(c.id) && !c.archived)
    .map((c) => ({ ...CAT.publico(c, req.lang), enabled: on.includes(c.id) }));
  res.json({ courses, modules: CAT.modulosDaEscola(req.db, req.school) });
});

// PUT /api/schools/courses/:id { enabled } — o master liga/desliga um curso contratado no ambiente da escola
router.put('/courses/:id', requireSchoolAdmin, async (req, res) => {
  const id = req.params.id;
  if (!CAT.licencas(req.school).includes(id)) return res.status(403).json({ error: 'Este curso não foi contratado pela sua escola' });
  const on = new Set(CAT.ligados(req.school));
  if ((req.body || {}).enabled) on.add(id); else on.delete(id);
  req.school.enabledCourses = [...on];
  await req.db.write();
  res.json({ enabledCourses: req.school.enabledCourses, modules: CAT.modulosDaEscola(req.db, req.school) });
});

module.exports = router;
