const express = require('express');
const bcrypt = require('bcryptjs');
const { getDb, hash } = require('./db');
const token = require('./token');
const S = require('./seguranca');
const CAT = require('./catalogo');

const router = express.Router();

function findSchoolBySlug(db, slug) {
  return db.data.schools.find((s) => s.slug === slug);
}

// A direção (role "admin") sempre enxerga tudo — as permissões salvas só
// valem de fato para outros papéis (ex: "professor"), que a diretora
// restringe aos poucos pelo Painel da Escola.
function effectivePermissions(user) {
  const todas = { turmas: true, relatorios: true, evoia: true, tickets: true, treinamento: true };
  if (user.role === 'admin') return todas;
  return { ...todas, ...(user.permissions || {}) };
}

// GET /api/auth/schools — usado para popular os <select> de escola no login
router.get('/schools', async (req, res) => {
  const db = await getDb();
  const schools = db.data.schools.map((s) => ({ slug: s.slug, name: s.name, city: s.city, state: s.state }));
  res.json({ schools });
});

// POST /api/auth/login { schoolSlug, username, password }
router.post('/login', async (req, res) => {
  const { schoolSlug, username, password } = req.body || {};
  if (S.bloqueado(req, schoolSlug + '/' + username)) return res.status(429).json({ error: 'Muitas tentativas. Espere 15 minutos e tente de novo.' });
  const db = await getDb();
  const school = findSchoolBySlug(db, schoolSlug);
  // login sem diferença de maiúsculas/minúsculas (o celular costuma pôr a 1ª letra maiúscula)
  const nomeLogin = String(username || '').trim();
  const user = school && (school.users.find((u) => u.username === nomeLogin) || (() => { const xs = school.users.filter((u) => String(u.username).toLowerCase() === nomeLogin.toLowerCase()); return xs.length === 1 ? xs[0] : null; })());
  if (!S.confere(password, user && user.passwordHash)) {
    S.registraFalha(req, schoolSlug + '/' + username);
    return res.status(401).json({ error: 'Usuário ou senha inválidos' });
  }
  S.limpaFalhas(req, schoolSlug + '/' + username);
  if (school.active === false) {
    return res.status(403).json({ error: 'O acesso desta escola está suspenso. Fale com a Evolution América.' });
  }
  if (user.active === false) return res.status(403).json({ error: 'Seu acesso foi pausado pela escola. Fale com a direção.' });

  const t = token.sign({ schoolId: school.id, userId: user.id });
  res.json({
    token: t,
    mustChangePassword: !!user.mustChangePassword,
    user: { id: user.id, username: user.username, name: user.name, role: user.role, permissions: effectivePermissions(user), lang: user.lang || null, avatar: user.avatar || null },
    school: { id: school.id, slug: school.slug, name: school.name, logoDataUrl: school.logoDataUrl || null, modules: CAT.modulosDaEscola(db, school) },
  });
});

// GET /api/auth/me — usado para "lembrar login" com token salvo
router.get('/me', async (req, res) => {
  const auth = req.header('authorization') || '';
  const t = auth.startsWith('Bearer ') ? auth.slice(7) : null;
  const payload = token.verify(t);
  if (!payload) return res.status(401).json({ error: 'Sessão expirada' });

  const db = await getDb();
  const school = db.data.schools.find((s) => s.id === payload.schoolId);
  const user = school && school.users.find((u) => u.id === payload.userId);
  if (!school || !user) return res.status(401).json({ error: 'Sessão inválida' });

  if (school.active === false) return res.status(403).json({ error: 'O acesso desta escola está suspenso. Fale com a Evolution América.' });
  if (user.active === false) return res.status(403).json({ error: 'Seu acesso foi pausado pela escola. Fale com a direção.' });
  res.json({
    mustChangePassword: !!user.mustChangePassword,
    user: { id: user.id, username: user.username, name: user.name, role: user.role, permissions: effectivePermissions(user), lang: user.lang || null, avatar: user.avatar || null },
    school: { id: school.id, slug: school.slug, name: school.name, logoDataUrl: school.logoDataUrl || null, modules: CAT.modulosDaEscola(db, school) },
  });
});

// PUT /api/auth/lang { lang } — guarda o idioma preferido do usuário da escola
router.put('/lang', async (req, res) => {
  const auth = req.header('authorization') || '';
  const payload = token.verify(auth.startsWith('Bearer ') ? auth.slice(7) : null);
  if (!payload) return res.status(401).json({ error: 'Não autenticado' });
  const db = await getDb();
  const school = db.data.schools.find((s) => s.id === payload.schoolId);
  const user = school && school.users.find((u) => u.id === payload.userId);
  if (!user) return res.status(401).json({ error: 'Sessão inválida' });
  const { lang } = req.body || {};
  if (!['pt-BR', 'en', 'es'].includes(lang)) return res.status(400).json({ error: 'Dados inválidos' });
  user.lang = lang; await db.write();
  res.json({ ok: true });
});

// POST /api/auth/forgot-password { schoolSlug, email }
router.post('/forgot-password', async (req, res) => {
  // Mantido simples de propósito: nunca revela se o e-mail existe ou não.
  res.json({ ok: true });
});

// PUT /api/auth/change-password { currentPassword, newPassword }
// Autoatendimento: qualquer usuário logado troca A PRÓPRIA senha.
// Nunca aceita "username" aqui de propósito — trocar o login é ação exclusiva do dono.
router.put('/change-password', async (req, res) => {
  const auth = req.header('authorization') || '';
  const t = auth.startsWith('Bearer ') ? auth.slice(7) : null;
  const payload = token.verify(t);
  if (!payload) return res.status(401).json({ error: 'Não autenticado' });

  const db = await getDb();
  const school = db.data.schools.find((s) => s.id === payload.schoolId);
  const user = school && school.users.find((u) => u.id === payload.userId);
  if (!school || !user) return res.status(401).json({ error: 'Sessão inválida' });

  const { currentPassword, newPassword } = req.body || {};
  if (!S.senhaForte(newPassword)) return res.status(400).json({ error: 'A senha precisa ter pelo menos 8 caracteres, com letras e números' });
  if (S.ehSenhaPublica(newPassword)) return res.status(400).json({ error: 'Esta senha é pública e não pode ser usada' });
  if (S.bloqueado(req, 'troca/' + user.username)) return res.status(429).json({ error: 'Muitas tentativas. Espere 15 minutos e tente de novo.' });
  if (!bcrypt.compareSync(currentPassword || '', user.passwordHash)) {
    S.registraFalha(req, 'troca/' + user.username);
    return res.status(401).json({ error: 'Senha atual incorreta' });
  }
  if (currentPassword === newPassword) return res.status(400).json({ error: 'A nova senha precisa ser diferente da atual' });
  user.passwordHash = hash(newPassword);
  user.mustChangePassword = false;
  await db.write();
  res.json({ ok: true });
});

// PUT /api/auth/avatar { avatar } — foto do perfil de quem está logado na escola
router.put('/avatar', async (req, res) => {
  const auth = req.header('authorization') || '';
  const payload = token.verify(auth.startsWith('Bearer ') ? auth.slice(7) : null);
  if (!payload) return res.status(401).json({ error: 'Não autenticado' });
  const db = await getDb();
  const school = db.data.schools.find((s) => s.id === payload.schoolId);
  const user = school && school.users.find((u) => u.id === payload.userId);
  if (!user) return res.status(401).json({ error: 'Sessão inválida' });
  const v = (req.body || {}).avatar;
  if (!S.fotoOk(v)) return res.status(400).json({ error: 'Imagem muito grande. Use um arquivo menor (até ~500KB).' });
  user.avatar = v || null; await db.write();
  res.json({ avatar: user.avatar });
});

// GET/PUT /api/auth/tlt — progresso do TLT Fácil de quem está logado (master ou funcionário)
router.get('/tlt', async (req, res) => {
  const auth = req.header('authorization') || '';
  const payload = token.verify(auth.startsWith('Bearer ') ? auth.slice(7) : null);
  if (!payload) return res.status(401).json({ error: 'Não autenticado' });
  const db = await getDb();
  const school = db.data.schools.find((s) => s.id === payload.schoolId);
  const user = school && school.users.find((u) => u.id === payload.userId);
  if (!user) return res.status(401).json({ error: 'Sessão inválida' });
  res.json({ tlt: user.tlt || {} });
});
router.put('/tlt', async (req, res) => {
  const auth = req.header('authorization') || '';
  const payload = token.verify(auth.startsWith('Bearer ') ? auth.slice(7) : null);
  if (!payload) return res.status(401).json({ error: 'Não autenticado' });
  const db = await getDb();
  const school = db.data.schools.find((s) => s.id === payload.schoolId);
  const user = school && school.users.find((u) => u.id === payload.userId);
  if (!user) return res.status(401).json({ error: 'Sessão inválida' });
  if (user.role !== 'admin' && (user.permissions || {}).treinamento === false) return res.status(403).json({ error: 'Seu acesso a esta área foi restringido pela direção da escola' });
  const t = require('./tlt-progresso').limpa(req.body, user.tlt);
  if (!t) return res.status(400).json({ error: 'Dados inválidos' });
  user.tlt = t; await db.write();
  res.json({ tlt: t });
});

module.exports = router;
