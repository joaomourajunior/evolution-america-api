const express = require('express');
const bcrypt = require('bcryptjs');
const tokenLib = require('./token');
const { requireStudentAuth } = require('./student-auth-middleware');
const { getDb, hash } = require('./db');
const S = require('./seguranca');
const { MODULES, moduleIndex, lessonKeys, nextModuleId, rotuloNivel, faixaEtaria } = require('./course-catalog');
const { quizPara } = require('./quiz-data');
const CAT = require('./catalogo');
const AV = require('./avaliacao');

const router = express.Router();

// POST /api/students/login { schoolSlug, username, password }
router.post('/login', async (req, res) => {
  const { schoolSlug, username, password } = req.body || {};
  const quem = 'aluno/' + schoolSlug + '/' + username;
  if (S.bloqueado(req, quem)) return res.status(429).json({ error: 'Muitas tentativas. Espere 15 minutos e tente de novo.' });
  const db = await getDb();
  const school = db.data.schools.find((s) => s.slug === schoolSlug);
  let found = null;
  const nomeLogin = String(username || '').trim(), todos = school ? school.classes.flatMap((c) => c.students) : [];
  found = todos.find((s) => s.username === nomeLogin) || (() => { const xs = todos.filter((s) => String(s.username).toLowerCase() === nomeLogin.toLowerCase()); return xs.length === 1 ? xs[0] : null; })();
  // responsável (pai/mãe): entra com o login próprio e vê só o boletim, os avisos e as conversas do estudante
  let resp = false;
  if (!found) { const r = todos.find((s) => s.resp && s.resp.username && String(s.resp.username).toLowerCase() === nomeLogin.toLowerCase()); if (r) { found = r; resp = true; } }
  if (!S.confere(password, found && (resp ? found.resp.passwordHash : found.passwordHash))) {
    S.registraFalha(req, quem);
    return res.status(401).json({ error: 'Usuário ou senha inválidos' });
  }
  S.limpaFalhas(req, quem);
  if (school.active === false) return res.status(403).json({ error: 'O acesso desta escola está suspenso.' });

  const t = tokenLib.sign(resp ? { student: true, resp: true, schoolId: school.id, studentId: found.id } : { student: true, schoolId: school.id, studentId: found.id });
  res.json({
    token: t,
    mustChangePassword: !!(resp ? found.resp.mustChangePassword : found.mustChangePassword),
    responsavel: resp ? { nome: found.resp.nome, usuario: found.resp.username } : null,
    student: { id: found.id, name: found.name, username: found.username, enrolledModule: found.enrolledModule, lang: found.lang || null },
    school: { id: school.id, name: school.name, logoDataUrl: school.logoDataUrl || null, phone: school.phone || '' },
  });
});

function computeModuleStatus(student, lang, disponiveis) {
  const currentIdx = moduleIndex(student.enrolledModule || 'm1');
  const disp = disponiveis || MODULES.map((m) => m.id);
  return MODULES.map((m, idx) => {
    const keys = lessonKeys(m.id);
    const completedCount = keys.filter((k) => student.progress && student.progress[k]).length;
    const assessment = (student.assessments || {})[m.id];
    let status;
    if (idx < currentIdx) status = 'concluido';
    else if (idx === currentIdx) status = 'atual';
    else status = 'bloqueado';
    // curso não contratado/desligado pela escola: não aparece como próximo passo
    if (!disp.includes(m.id) && !((student.assessments || {})[m.id] || {}).passed) status = idx === currentIdx ? 'pausado' : 'nao_liberado';
    return {
      id: m.id, level: m.level, levelLabel: rotuloNivel(m, lang), ageRange: faixaEtaria(m, lang),
      status,
      totalLessons: keys.length,
      completedLessons: completedCount,
      lessonsDone: keys.map((k) => !!(student.progress && student.progress[k])),
      assessment: assessment ? { passed: !!assessment.passed, score: assessment.score } : null,
    };
  });
}

// GET /api/students/me — perfil + trilha com bloqueio calculado
router.get('/me', requireStudentAuth, async (req, res) => {
  const modules = computeModuleStatus(req.student, req.lang, CAT.cursosDoAluno(req.db, req.school, req.klass, req.student));
  const totalLessons = MODULES.reduce((a, m) => a + m.lessonCount, 0);
  const totalDone = Object.values(req.student.progress || {}).filter(Boolean).length;
  res.json({
    mustChangePassword: !!(req.resp ? req.student.resp.mustChangePassword : req.student.mustChangePassword),
    responsavel: req.resp ? { nome: req.student.resp.nome, usuario: req.student.resp.username } : null,
    student: {
      id: req.student.id, name: req.student.name, username: req.student.username,
      enrolledModule: req.student.enrolledModule, lang: req.student.lang || null, avatar: req.student.avatar || null,
      overallPercent: totalLessons ? Math.round((totalDone / totalLessons) * 100) : 0,
    },
    school: { id: req.school.id, name: req.school.name, logoDataUrl: req.school.logoDataUrl || null, phone: req.school.phone || '' },
    modules,
  });
});

// POST /api/students/lessons/:lessonKey/complete
// Só marca como concluída se for exatamente a próxima aula pendente do módulo atual
// (não deixa "pular" aula, nem mexer em módulo ainda bloqueado).
router.post('/lessons/:lessonKey/complete', requireStudentAuth, async (req, res) => {
  const { lessonKey } = req.params;
  const [moduleId] = lessonKey.split('-l');
  const currentModule = req.student.enrolledModule || 'm1';

  if (moduleId !== currentModule) {
    return res.status(403).json({ error: 'Essa aula não pertence ao seu módulo atual.' });
  }
  if (!CAT.cursosDoAluno(req.db, req.school, req.klass, req.student).includes(currentModule)) return res.status(403).json({ error: 'Este curso está pausado pela sua escola.' });
  const keys = lessonKeys(currentModule);
  if (!keys.includes(lessonKey)) {
    return res.status(404).json({ error: 'Aula não encontrada' });
  }
  const idxInModule = keys.indexOf(lessonKey);
  const priorKeys = keys.slice(0, idxInModule);
  const progress = req.student.progress || {};
  const missingPrior = priorKeys.find((k) => !progress[k]);
  if (missingPrior) {
    return res.status(403).json({ error: 'Termine as aulas anteriores deste módulo antes de avançar.' });
  }

  const db = req.db;
  req.student.progress = { ...progress, [lessonKey]: true };
  await db.write();
  res.json({ ok: true, modules: computeModuleStatus(req.student, req.lang, CAT.cursosDoAluno(req.db, req.school, req.klass, req.student)) });
});

// GET /api/students/assessment/:moduleId — perguntas (sem a resposta certa)
router.get('/assessment/:moduleId', requireStudentAuth, async (req, res) => {
  const { moduleId } = req.params;
  if (moduleId !== (req.student.enrolledModule || 'm1')) {
    return res.status(403).json({ error: 'Esta avaliação não é do seu módulo atual.' });
  }
  if (!CAT.cursosDoAluno(req.db, req.school, req.klass, req.student).includes(moduleId)) return res.status(403).json({ error: 'Este curso está pausado pela sua escola.' });
  const keys = lessonKeys(moduleId);
  const progress = req.student.progress || {};
  const allDone = keys.every((k) => progress[k]);
  if (!allDone) {
    return res.status(403).json({ error: 'Termine todas as aulas do módulo antes de fazer a avaliação.' });
  }
  const quiz = quizPara(moduleId, req.lang);
  if (!quiz) return res.status(404).json({ error: 'Avaliação não encontrada para este módulo' });
  res.json({
    title: quiz.title,
    passingScore: quiz.passingScore,
    questions: quiz.questions.map((q, i) => ({ index: i, q: q.q, options: q.options })),
  });
});

// POST /api/students/assessment/:moduleId/submit { answers: [idx, idx, ...] }
router.post('/assessment/:moduleId/submit', requireStudentAuth, async (req, res) => {
  const { moduleId } = req.params;
  if (moduleId !== (req.student.enrolledModule || 'm1')) {
    return res.status(403).json({ error: 'Esta avaliação não é do seu módulo atual.' });
  }
  const quiz = quizPara(moduleId, req.lang);
  if (!quiz) return res.status(404).json({ error: 'Avaliação não encontrada' });

  const { answers } = req.body || {};
  if (!Array.isArray(answers) || answers.length !== quiz.questions.length) {
    return res.status(400).json({ error: 'Respostas inválidas' });
  }
  let correctCount = 0;
  quiz.questions.forEach((q, i) => { if (answers[i] === q.correct) correctCount++; });
  const score = Math.round((correctCount / quiz.questions.length) * 100);
  const passed = score >= quiz.passingScore;

  const db = req.db;
  req.student.assessments = req.student.assessments || {};
  req.student.assessments[moduleId] = { passed, score, attemptedAt: new Date().toISOString() };

  let advanced = false;
  if (passed) {
    // próximo nível que a escola liberou (pula níveis não contratados ou desligados)
    const disp = CAT.cursosDoAluno(req.db, req.school, req.klass, req.student);
    const next = MODULES.slice(moduleIndex(moduleId) + 1).map((m) => m.id).find((id) => disp.includes(id));
    if (next) {
      req.student.enrolledModule = next;
      advanced = true;
    }
  }
  await db.write();

  res.json({
    passed, score, correctCount, total: quiz.questions.length,
    advanced, nextModule: advanced ? req.student.enrolledModule : null,
    modules: computeModuleStatus(req.student, req.lang, CAT.cursosDoAluno(req.db, req.school, req.klass, req.student)),
  });
});

// PUT /api/students/avatar { avatar } — foto do perfil do estudante
router.put('/avatar', requireStudentAuth, async (req, res) => {
  const v = (req.body || {}).avatar;
  if (!S.fotoOk(v)) return res.status(400).json({ error: 'Imagem muito grande. Use um arquivo menor (até ~500KB).' });
  req.student.avatar = v || null; await req.db.write();
  res.json({ avatar: req.student.avatar });
});

// PUT /api/students/change-password { currentPassword, newPassword } — o estudante troca a própria senha
router.put('/change-password', requireStudentAuth, async (req, res) => {
  const { currentPassword, newPassword } = req.body || {};
  if (typeof newPassword !== 'string' || newPassword.length < 6 || newPassword.length > 200) return res.status(400).json({ error: 'A nova senha deve ter pelo menos 6 caracteres' });
  if (S.ehSenhaPublica(newPassword)) return res.status(400).json({ error: 'Esta senha é pública e não pode ser usada' });
  const quem = (req.resp ? 'resp-troca/' : 'aluno-troca/') + req.student.id;
  if (S.bloqueado(req, quem)) return res.status(429).json({ error: 'Muitas tentativas. Espere 15 minutos e tente de novo.' });
  const alvo = req.resp ? req.student.resp : req.student; // o responsável troca a senha dele, não a do estudante
  if (!bcrypt.compareSync(currentPassword || '', alvo.passwordHash)) { S.registraFalha(req, quem); return res.status(401).json({ error: 'Senha atual incorreta' }); }
  if (currentPassword === newPassword) return res.status(400).json({ error: 'A nova senha precisa ser diferente da atual' });
  alvo.passwordHash = hash(newPassword);
  alvo.mustChangePassword = false;
  await req.db.write();
  res.json({ ok: true });
});

// PUT /api/students/lang { lang } — idioma preferido do estudante
router.put('/lang', requireStudentAuth, async (req, res) => {
  const { lang } = req.body || {};
  if (!['pt-BR', 'en', 'es'].includes(lang)) return res.status(400).json({ error: 'Dados inválidos' });
  if (req.resp) req.student.resp.lang = lang; else req.student.lang = lang; await req.db.write();
  res.json({ ok: true });
});

// ===================== CHECKPOINTS, PROVAS E BOLETIM =====================
const AULA_OK = /^m[1-6]-l[1-9]$/;
const disp = (req) => CAT.cursosDoAluno(req.db, req.school, req.klass, req.student);

// POST /api/students/aula/:aula/canal { canal } — registra o canal usado; depois de um reforço, libera novas tentativas
router.post('/aula/:aula/canal', requireStudentAuth, async (req, res) => {
  const { aula } = req.params, canal = (req.body || {}).canal;
  if (!AULA_OK.test(aula) || !['visual', 'audio', 'kin', 'video'].includes(canal)) return res.status(400).json({ error: 'Dados inválidos' });
  const st = req.student;
  st.canais = st.canais || {};
  const lista = st.canais[aula] = st.canais[aula] || [];
  if (!lista.includes(canal)) lista.push(canal);
  AV.marcaDia(st);
  const liberou = AV.revisou(st, aula) | AV.revisou(st, AV.chaveProva(aula.split('-')[0]));
  await req.db.write();
  res.json({ ok: true, novasTentativas: !!liberou });
});

function iniciar(req, res, chave, liberado) {
  if (!liberado) return res.status(403).json({ error: 'Termine a etapa anterior para liberar esta avaliação.' });
  const pode = AV.podeTentar(req.student, chave);
  if (!pode.ok) return res.status(403).json({ error: pode.motivo === 'reforco' ? 'Reveja a aula em qualquer canal para liberar 3 novas tentativas.' : 'Você já usou as 3 tentativas deste ciclo.', code: pode.motivo === 'reforco' ? 'reforco' : 'limite' });
  const t = AV.novaTentativa(req.student, chave, req.lang);
  if (!t) return res.status(404).json({ error: 'Avaliação não encontrada' });
  return t;
}
// GET /api/students/aula/:aula/checkpoint — perguntas (sem a resposta certa)
router.get('/aula/:aula/checkpoint', requireStudentAuth, async (req, res) => {
  const { aula } = req.params;
  if (!AULA_OK.test(aula)) return res.status(404).json({ error: 'Aula não encontrada' });
  const sit = AV.situacaoAula(req.student, aula, disp(req));
  const t = iniciar(req, res, aula, sit === 'liberada' || sit === 'concluida'); if (!t || !t.chave) return;
  await req.db.write(); res.json(t);
});
// POST /api/students/aula/:aula/checkpoint { respostas: [idx...] }
router.post('/aula/:aula/checkpoint', requireStudentAuth, async (req, res) => {
  const { aula } = req.params;
  if (!AULA_OK.test(aula)) return res.status(404).json({ error: 'Aula não encontrada' });
  const r = AV.corrigir(req.student, aula, (req.body || {}).respostas, req.lang, req.school);
  if (r.erro) return res.status(400).json({ error: 'Respostas inválidas' });
  if (r.aprovado) req.student.progress = { ...(req.student.progress || {}), [aula]: true };
  await req.db.write();
  res.json({ ...r, boletim: AV.boletim(req.student, disp(req), req.lang), modules: computeModuleStatus(req.student, req.lang, disp(req)) });
});
// GET /api/students/prova/:m — prova do módulo (10 perguntas de todas as aulas)
router.get('/prova/:m', requireStudentAuth, async (req, res) => {
  const { m } = req.params;
  if (!MODULES.some((x) => x.id === m)) return res.status(404).json({ error: 'Avaliação não encontrada' });
  const t = iniciar(req, res, AV.chaveProva(m), AV.provaLiberada(req.student, m, disp(req)) || !!(((req.student.cp || {})[AV.chaveProva(m)] || {}).aprovado)); if (!t || !t.chave) return;
  await req.db.write(); res.json(t);
});
// POST /api/students/prova/:m { respostas }
router.post('/prova/:m', requireStudentAuth, async (req, res) => {
  const { m } = req.params;
  if (!MODULES.some((x) => x.id === m)) return res.status(404).json({ error: 'Avaliação não encontrada' });
  const st = req.student;
  const r = AV.corrigir(st, AV.chaveProva(m), (req.body || {}).respostas, req.lang, req.school);
  if (r.erro) return res.status(400).json({ error: 'Respostas inválidas' });
  let avancou = null;
  if (r.aprovado) {
    st.assessments = st.assessments || {};
    st.assessments[m] = { passed: true, score: r.melhor, attemptedAt: new Date().toISOString() };
    if ((st.enrolledModule || 'm1') === m) {
      const d = disp(req);
      const prox = MODULES.slice(moduleIndex(m) + 1).map((x) => x.id).find((id) => d.includes(id));
      if (prox) { st.enrolledModule = prox; avancou = prox; }
    }
  }
  const b = AV.boletim(st, disp(req), req.lang);
  const cert = AV.emitirCertificado(st, req.school, b);
  await req.db.write();
  res.json({ ...r, avancou, boletim: { ...b, certificado: cert || b.certificado }, modules: computeModuleStatus(st, req.lang, disp(req)) });
});
// GET /api/students/certificado/:m — dados completos do certificado do curso (o PDF é montado no aparelho)
router.get('/certificado/:m', requireStudentAuth, async (req, res) => {
  const r = require('./certificado').montar(req.db, req.school, req.klass, req.student, req.params.m, req.lang);
  if (r.erro) return res.status(r.erro).json({ error: r.erro === 404 ? 'Curso não encontrado' : 'O certificado sai quando o curso é concluído com média de pelo menos 70% e o projeto do curso aprovado pelo professor.' });
  await req.db.write();
  res.json({ certificado: r.dados });
});

// GET /api/students/boletim — notas, média, conceito, medalhas, sequência e certificado
router.get('/boletim', requireStudentAuth, async (req, res) => {
  const b = AV.boletim(req.student, disp(req), req.lang);
  const antes = JSON.stringify(req.student.certs || {}) + (req.student.cert ? 1 : 0);
  AV.emitirCertificado(req.student, req.school, b);
  if (antes !== JSON.stringify(req.student.certs || {}) + (req.student.cert ? 1 : 0)) { await req.db.write(); b.certificado = req.student.cert || null; b.certificados = Object.values(req.student.certs || {}); }
  res.json({ boletim: b, aluno: { nome: req.student.name }, escola: { nome: req.school.name } });
});

module.exports = router;
