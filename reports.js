const express = require('express');
const { requireSchoolAuth, requirePermission } = require('./auth-middleware');
const { MODULES, rotuloNivel } = require('./course-catalog');

const router = express.Router();
router.use(requireSchoolAuth);
router.use(requirePermission('relatorios'));

const TOTAL_LESSONS = MODULES.reduce((a, m) => a + m.lessonCount, 0); // 24 (6 módulos x 4 aulas)

function moduleLabel(moduleId, lang) {
  const m = MODULES.find((mm) => mm.id === moduleId);
  return m ? rotuloNivel(m, lang) : moduleId;
}

// GET /api/reports/school
router.get('/school', async (req, res) => {
  const classes = require('./perfis').turmasVisiveis(req.user, req.school);
  let totalCompletions = 0;

  const classReports = classes.map((c) => {
    const students = c.students.map((s) => {
      const completed = Object.values(s.progress || {}).filter(Boolean).length;
      totalCompletions += completed;
      return {
        id: s.id,
        name: s.name,
        enrolledModule: s.enrolledModule || 'm1',
        enrolledModuleLabel: moduleLabel(s.enrolledModule || 'm1', req.lang),
        completed,
        totalLessons: TOTAL_LESSONS,
        pct: TOTAL_LESSONS ? Math.round((completed / TOTAL_LESSONS) * 100) : 0,
      };
    });
    const avgPct = students.length
      ? Math.round(students.reduce((a, s) => a + s.pct, 0) / students.length)
      : 0;
    return { classId: c.id, className: c.name, studentCount: c.students.length, avgPct, students };
  });

  res.json({
    totalClasses: classes.length,
    totalLessons: TOTAL_LESSONS,
    totalCompletions,
    classReports,
  });
});

// GET /api/reports/search?q=termo — busca estudante por nome, restrita à própria escola
router.get('/search', async (req, res) => {
  const q = (req.query.q || '').toLowerCase().trim();
  const results = [];
  require('./perfis').turmasVisiveis(req.user, req.school).forEach((klass) => {
    klass.students.forEach((s) => {
      if (!q || s.name.toLowerCase().includes(q) || s.username.toLowerCase().includes(q)) {
        const completed = Object.values(s.progress || {}).filter(Boolean).length;
        results.push({
          id: s.id, name: s.name, username: s.username,
          className: klass.name, classId: klass.id,
          enrolledModule: s.enrolledModule || 'm1',
          enrolledModuleLabel: moduleLabel(s.enrolledModule || 'm1', req.lang),
          completed, totalLessons: TOTAL_LESSONS,
          pct: TOTAL_LESSONS ? Math.round((completed / TOTAL_LESSONS) * 100) : 0,
          assessments: s.assessments || {},
        });
      }
    });
  });
  res.json({ results });
});

// GET /api/reports/duvidas — mapa de dúvidas da escola: o que a turma mais erra e quem está em reforço
router.get('/duvidas', async (req, res) => {
  const AV = require('./avaliacao');
  const lang = req.lang;
  const turmaId = Number(req.query.turma) || null;
  const erros = {}, porAula = {}; const reforco = [];
  require('./perfis').turmasVisiveis(req.user, req.school).filter((c) => !turmaId || c.id === turmaId).forEach((c) => c.students.forEach((st) => {
    Object.entries(st.cp || {}).forEach(([chave, r]) => {
      r.tentativas.forEach((t) => (t.erradas || []).forEach((q) => { erros[q] = (erros[q] || 0) + 1; const a = (AV.BANCO[q] || {}).aula; if (a) porAula[a] = (porAula[a] || 0) + 1; }));
      if (r.reforco) reforco.push({ estudante: st.name, turma: c.name, chave });
    });
  }));
  const LI = { 'pt-BR': 0, en: 1, es: 2 }[lang] || 0;
  const perguntas = Object.entries(erros).sort((a, b) => b[1] - a[1]).slice(0, 12).map(([q, n]) => { const b = AV.BANCO[q]; return b ? { aula: b.aula, canal: b.canal, pergunta: b.q[LI] || b.q[0], erros: n } : null; }).filter(Boolean);
  const aulas = Object.entries(porAula).sort((a, b) => b[1] - a[1]).map(([aula, n]) => ({ aula, erros: n }));
  res.json({ perguntas, aulas, reforco });
});

module.exports = router;
