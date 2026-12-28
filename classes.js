const express = require('express');
const bcrypt = require('bcryptjs');
const { hash, nextId } = require('./db');
const { requireSchoolAuth, requirePermission } = require('./auth-middleware');
const { txt, ehSenhaPublica } = require('./seguranca');
const { MODULES, rotuloNivel } = require('./course-catalog');
const CAT = require('./catalogo');
const AV = require('./avaliacao');
const PF = require('./perfis');
const moduloOk = (m) => MODULES.some((x) => x.id === m);
const TOTAL_AULAS = MODULES.reduce((a, m) => a + m.lessonCount, 0);
const PAGAMENTO = ['em_dia', 'atrasado', 'isento'];
const rotulo = (id, lang) => { const m = MODULES.find((x) => x.id === id); return m ? rotuloNivel(m, lang) : id; };
// resumo do estudante para a escola: progresso, pagamento e certificado
function resumo(s, lang, disp) {
  // certificado e % contam só os níveis que a escola liberou
  const mods = disp && disp.length ? MODULES.filter((m) => disp.includes(m.id)) : MODULES;
  const total = mods.reduce((a, m) => a + m.lessonCount, 0);
  const feitas = Object.keys(s.progress || {}).filter((k) => s.progress[k] && mods.some((m) => k.startsWith(m.id + '-'))).length;
  const elegivel = mods.every((m) => s.assessments && s.assessments[m.id] && s.assessments[m.id].passed);
  return {
    id: s.id, name: s.name, username: s.username, enrolledModule: s.enrolledModule || 'm1',
    enrolledModuleLabel: rotulo(s.enrolledModule || 'm1', lang),
    overallPercent: total ? Math.round((feitas / total) * 100) : 0,
    completedLessons: feitas, totalLessons: total,
    paymentStatus: PAGAMENTO.includes(s.paymentStatus) ? s.paymentStatus : 'em_dia',
    certificateEligible: elegivel, certificateIssuedAt: s.certificateIssuedAt || null,
    media: AV.boletim(s, disp && disp.length ? disp : MODULES.map((m) => m.id), lang).media, reforco: Object.values(s.cp || {}).some((r) => r.reforco), certCodigo: (s.cert || {}).codigo || null,
  };
}

const router = express.Router();
router.use(requireSchoolAuth);
router.use(requirePermission('turmas'));
// professor enxerga só as turmas dele (as outras somem das rotas abaixo)
router.use((req, res, next) => {
  if (req.user.role === 'professor') {
    const vis = new Set(PF.turmasVisiveis(req.user, req.school).map((c) => c.id));
    const m = req.path.match(/^\/(\d+)(\/|$)/);
    if (m && !vis.has(Number(m[1]))) return res.status(404).json({ error: 'Turma não encontrada' });
    req.turmasVisiveis = req.school.classes.filter((c) => vis.has(c.id));
  } else req.turmasVisiveis = req.school.classes;
  next();
});

// GET /api/classes
router.get('/', async (req, res) => {
  const classes = req.turmasVisiveis.map((c) => ({ id: c.id, name: c.name, studentCount: c.students.length }));
  res.json({ classes });
});

// POST /api/classes { name }
router.post('/', async (req, res) => {
  const name = txt(req.body && req.body.name, 100);
  if (!name) return res.status(400).json({ error: 'Nome da turma é obrigatório' });
  const db = req.db;
  const newClass = { id: nextId(db, 'classId'), name, students: [] };
  req.school.classes.push(newClass);
  await db.write();
  res.status(201).json({ class: { id: newClass.id, name: newClass.name, studentCount: 0 } });
});

// DELETE /api/classes/:id
router.delete('/:id', async (req, res) => {
  const db = req.db;
  const id = Number(req.params.id);
  const before = req.school.classes.length;
  req.school.classes = req.school.classes.filter((c) => c.id !== id);
  await db.write();
  res.json({ ok: true, removed: before !== req.school.classes.length });
});

// GET /api/classes/:id/students
router.get('/:id/students', async (req, res) => {
  const id = Number(req.params.id);
  const klass = req.school.classes.find((c) => c.id === id);
  if (!klass) return res.status(404).json({ error: 'Turma não encontrada' });
  res.json({ students: klass.students.map((x) => resumo(x, req.lang, CAT.cursosDoAluno(req.db, req.school, klass, x))) });
});

// GET /api/classes/:id/students/:studentId — perfil completo (avaliações, pagamento, certificado)
router.get('/:id/students/:studentId', async (req, res) => {
  const klass = req.school.classes.find((c) => c.id === Number(req.params.id));
  if (!klass) return res.status(404).json({ error: 'Turma não encontrada' });
  const s = klass.students.find((x) => x.id === Number(req.params.studentId));
  if (!s) return res.status(404).json({ error: 'Estudante não encontrado' });
  const atual = MODULES.findIndex((m) => m.id === (s.enrolledModule || 'm1'));
  res.json({
    className: klass.name,
    student: {
      ...resumo(s, req.lang, CAT.cursosDoAluno(req.db, req.school, klass, s)),
      boletim: AV.boletim(s, CAT.cursosDoAluno(req.db, req.school, klass, s), req.lang),
      assessments: MODULES.map((m, i) => {
        const a = (s.assessments || {})[m.id];
        return { moduleId: m.id, levelLabel: rotuloNivel(m, req.lang), done: !!a, passed: !!(a && a.passed), score: a ? a.score : null, current: i === atual };
      }),
    },
  });
});

// GET /api/classes/:id/students/:studentId/certificado/:m — a escola baixa o certificado do curso do estudante
router.get('/:id/students/:studentId/certificado/:m', async (req, res) => {
  const klass = req.school.classes.find((c) => c.id === Number(req.params.id));
  const s = klass && klass.students.find((x) => x.id === Number(req.params.studentId));
  if (!s) return res.status(404).json({ error: 'Estudante não encontrado' });
  const r = require('./certificado').montar(req.db, req.school, klass, s, req.params.m, req.lang);
  if (r.erro) return res.status(r.erro).json({ error: r.erro === 404 ? 'Curso não encontrado' : 'O certificado sai quando o curso é concluído com média de pelo menos 70%.' });
  await req.db.write();
  res.json({ certificado: r.dados });
});

// POST /api/classes/:id/students/:studentId/issue-certificate — só depois de passar em todas as avaliações
router.post('/:id/students/:studentId/issue-certificate', async (req, res) => {
  const klass = req.school.classes.find((c) => c.id === Number(req.params.id));
  if (!klass) return res.status(404).json({ error: 'Turma não encontrada' });
  const s = klass.students.find((x) => x.id === Number(req.params.studentId));
  if (!s) return res.status(404).json({ error: 'Estudante não encontrado' });
  if (!resumo(s, req.lang, CAT.cursosDoAluno(req.db, req.school, klass, s)).certificateEligible) return res.status(400).json({ error: 'O estudante ainda não concluiu todas as avaliações' });
  if (!s.certificateIssuedAt) { s.certificateIssuedAt = new Date().toISOString(); await req.db.write(); }
  res.json({ student: { ...resumo(s, req.lang, CAT.cursosDoAluno(req.db, req.school, klass, s)), assessments: MODULES.map((m) => { const a = (s.assessments || {})[m.id]; return { moduleId: m.id, levelLabel: rotuloNivel(m, req.lang), done: !!a, passed: !!(a && a.passed), score: a ? a.score : null }; }) } });
});

// POST /api/classes/:id/students { name, username, password, enrolledModule }
router.post('/:id/students', async (req, res) => {
  const db = req.db;
  const id = Number(req.params.id);
  const klass = req.school.classes.find((c) => c.id === id);
  if (!klass) return res.status(404).json({ error: 'Turma não encontrada' });

  const b = req.body || {};
  const name = txt(b.name, 120), username = txt(b.username, 60), password = typeof b.password === 'string' ? b.password : '';
  const disponiveis = CAT.modulosDaEscola(db, req.school);
  if (!disponiveis.length) return res.status(400).json({ error: 'Sua escola ainda não tem nenhum curso liberado. Ligue um curso em Configurações → Cursos da escola.' });
  if (b.enrolledModule && moduloOk(b.enrolledModule) && !disponiveis.includes(b.enrolledModule)) return res.status(400).json({ error: 'Este curso não está liberado na sua escola' });
  const enrolledModule = disponiveis.includes(b.enrolledModule) ? b.enrolledModule : disponiveis[0];
  if (!name || !username || !password) {
    return res.status(400).json({ error: 'name, username e password são obrigatórios' });
  }
  if (password.length < 6 || password.length > 200) {
    return res.status(400).json({ error: 'A senha deve ter pelo menos 6 caracteres' });
  }
  if (ehSenhaPublica(password)) return res.status(400).json({ error: 'Esta senha é pública e não pode ser usada' });
  const allStudents = req.school.classes.flatMap((c) => c.students);
  if (allStudents.some((s) => s.username === username)) {
    return res.status(409).json({ error: 'Já existe um estudante com esse username nesta escola' });
  }

  const student = {
    id: nextId(db, 'studentId'), name, username, passwordHash: hash(password),
    enrolledModule, progress: {}, assessments: {}, pwChecked: true,
  };
  klass.students.push(student);
  await db.write();
  res.status(201).json({ student: { id: student.id, name: student.name, username: student.username, enrolledModule: student.enrolledModule } });
});

// PUT /api/classes/:id/students/:studentId { name?, username?, password?, enrolledModule? }
// Edita dados de um estudante já matriculado. Login pode ser editado por aqui
// (diferente do login de STAFF, que só o dono edita) — a escola é dona da própria
// matrícula de estudante.
router.put('/:id/students/:studentId', async (req, res) => {
  const db = req.db;
  const id = Number(req.params.id);
  const studentId = Number(req.params.studentId);
  const klass = req.school.classes.find((c) => c.id === id);
  if (!klass) return res.status(404).json({ error: 'Turma não encontrada' });
  const student = klass.students.find((s) => s.id === studentId);
  if (!student) return res.status(404).json({ error: 'Estudante não encontrado' });

  const { name, password, enrolledModule } = req.body || {};
  const username = txt((req.body || {}).username, 60);
  if (username && username !== student.username) {
    const allStudents = req.school.classes.flatMap((c) => c.students);
    if (allStudents.some((s) => s.id !== student.id && s.username === username)) {
      return res.status(409).json({ error: 'Já existe um estudante com esse username nesta escola' });
    }
    student.username = username;
  }
  if (typeof name === 'string' && name.trim()) student.name = txt(name, 120);
  if (password) {
    if (typeof password !== 'string' || password.length < 6 || password.length > 200) return res.status(400).json({ error: 'A nova senha deve ter pelo menos 6 caracteres' });
    if (ehSenhaPublica(password)) return res.status(400).json({ error: 'Esta senha é pública e não pode ser usada' });
    student.passwordHash = hash(password);
    student.mustChangePassword = false;
  }
  if (enrolledModule && moduloOk(enrolledModule) && enrolledModule !== student.enrolledModule) {
    if (!CAT.modulosDaEscola(db, req.school).includes(enrolledModule)) return res.status(400).json({ error: 'Este curso não está liberado na sua escola' });
    student.enrolledModule = enrolledModule;
  }
  if ((req.body || {}).paymentStatus !== undefined) {
    if (!PAGAMENTO.includes(req.body.paymentStatus)) return res.status(400).json({ error: 'Dados inválidos' });
    student.paymentStatus = req.body.paymentStatus;
  }

  await db.write();
  res.json({ student: resumo(student, req.lang, CAT.cursosDoAluno(req.db, req.school, klass, student)) });
});

// DELETE /api/classes/:id/students/:studentId
router.delete('/:id/students/:studentId', async (req, res) => {
  const db = req.db;
  const id = Number(req.params.id);
  const studentId = Number(req.params.studentId);
  const klass = req.school.classes.find((c) => c.id === id);
  if (!klass) return res.status(404).json({ error: 'Turma não encontrada' });
  const before = klass.students.length;
  klass.students = klass.students.filter((s) => s.id !== studentId);
  await db.write();
  res.json({ ok: true, removed: before !== klass.students.length });
});

module.exports = router;
