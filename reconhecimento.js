// reconhecimento.js — elogios e incentivo: o professor comenta o engajamento do estudante com um emoji
// (❤️ 👏 🌟 🚀 💡 🏆). Cada elogio e cada conquista na plataforma somam pontos de reconhecimento,
// que levam a selos simbólicos (Bronze, Prata, Ouro, Diamante), ao ranking da turma e à Estrela da Semana.
'use strict';
const express = require('express');
const { requireSchoolAuth, requirePermission } = require('./auth-middleware');
const { requireStudentAuth } = require('./student-auth-middleware');
const PF = require('./perfis');
const { txt } = require('./seguranca');

const EMOJIS = { '❤️': 10, '👏': 10, '🌟': 15, '🚀': 15, '💡': 10, '🏆': 20 };
const PAPEL = { admin: 'Direção', secretaria: 'Secretaria', coordenacao: 'Coordenação', professor: 'Professor(a)' };
const SELOS = [
  { id: 'bronze', min: 50, ic: '🥉' }, { id: 'prata', min: 150, ic: '🥈' }, { id: 'ouro', min: 300, ic: '🥇' }, { id: 'diamante', min: 600, ic: '💎' },
];
// pontos que a própria plataforma dá pelo esforço (registrado de verdade)
function pontosPlataforma(st) {
  let p = 0;
  Object.entries(st.cp || {}).forEach(([k, r]) => { if (r.aprovado) p += /^m[1-6]-l\d$/.test(k) ? 10 : 30; }); // checkpoint 10, prova do módulo 30
  p += Object.keys(st.certs || {}).length * 50;
  p += Math.min(60, (st.dias || []).length * 2);
  p += Object.values(st.projetos || {}).filter((x) => x.status === 'aprovado').length * 40; // projeto do curso aprovado
  return p;
}
const pontosElogios = (st) => (st.elogios || []).reduce((a, x) => a + (EMOJIS[x.emoji] || 10), 0);
function pontos(st) { const pe = pontosElogios(st), pp = pontosPlataforma(st); return { total: pe + pp, elogios: pe, plataforma: pp }; }
function selo(total) {
  let atual = null, prox = SELOS[0];
  SELOS.forEach((s, i) => { if (total >= s.min) { atual = s; prox = SELOS[i + 1] || null; } });
  return { atual, prox, falta: prox ? prox.min - total : 0 };
}
const curto = (nome) => { const p = String(nome || '').trim().split(/\s+/); return p.length > 1 ? p[0] + ' ' + p[p.length - 1][0] + '.' : p[0]; };
const semana = () => Date.now() - 7 * 864e5;
function rankingTurma(klass) {
  return klass.students.map((s) => ({ id: s.id, nome: curto(s.name), pontos: pontos(s).total, coracoes: (s.elogios || []).filter((x) => new Date(x.em).getTime() >= semana()).length }))
    .sort((a, b) => b.pontos - a.pontos || a.nome.localeCompare(b.nome));
}
function estrelaDaSemana(klass) {
  const r = rankingTurma(klass).filter((x) => x.coracoes > 0).sort((a, b) => b.coracoes - a.coracoes || b.pontos - a.pontos);
  return r[0] || null;
}
const pub = (x) => ({ id: x.id, texto: x.texto, emoji: x.emoji, de: x.de, papel: x.papel, em: x.em, agradecido: !!x.agradecido });

// ===================== ESCOLA (/api/reconhecimento) =====================
const escola = express.Router();
escola.use(requireSchoolAuth);
escola.use(requirePermission('turmas'));
function acha(req, sid) {
  for (const k of PF.turmasVisiveis(req.user, req.school)) { const s = k.students.find((x) => x.id === Number(sid)); if (s) return { s, k }; }
  return null;
}
escola.get('/turma/:id', async (req, res) => {
  const k = PF.turmasVisiveis(req.user, req.school).find((c) => c.id === Number(req.params.id));
  if (!k) return res.status(404).json({ error: 'Turma não encontrada' });
  res.json({ ranking: rankingTurma(k).map((r) => ({ ...r, nome: k.students.find((s) => s.id === r.id).name })), estrela: estrelaDaSemana(k), emojis: Object.keys(EMOJIS) });
});
escola.get('/aluno/:sid', async (req, res) => {
  const x = acha(req, req.params.sid); if (!x) return res.status(404).json({ error: 'Estudante não encontrado' });
  const pt = pontos(x.s);
  res.json({ elogios: (x.s.elogios || []).slice().reverse().map(pub), pontos: pt, selo: selo(pt.total), emojis: Object.keys(EMOJIS) });
});
escola.post('/aluno/:sid', async (req, res) => {
  const x = acha(req, req.params.sid); if (!x) return res.status(404).json({ error: 'Estudante não encontrado' });
  const b = req.body || {};
  if (!EMOJIS[b.emoji]) return res.status(400).json({ error: 'Escolha um emoji' });
  const texto = txt(b.texto, 400);
  x.s.elogios = x.s.elogios || [];
  // evita excesso: no máximo 5 elogios do mesmo funcionário para o mesmo estudante por dia
  const hoje = new Date().toISOString().slice(0, 10);
  if (x.s.elogios.filter((e) => e.deId === req.user.id && String(e.em).slice(0, 10) === hoje).length >= 5) return res.status(429).json({ error: 'Você já enviou 5 elogios para este estudante hoje. Volte amanhã!' });
  const el = { id: x.s.elogios.reduce((m, e) => Math.max(m, e.id), 0) + 1, emoji: b.emoji, texto, de: req.user.name || req.user.username, deId: req.user.id, papel: PAPEL[req.user.role] || null, em: new Date().toISOString() };
  x.s.elogios.push(el);
  if (x.s.elogios.length > 300) x.s.elogios.splice(0, x.s.elogios.length - 300);
  await req.db.write();
  const pt = pontos(x.s);
  res.status(201).json({ elogio: pub(el), pontos: pt, selo: selo(pt.total) });
});
escola.delete('/aluno/:sid/:eid', async (req, res) => {
  const x = acha(req, req.params.sid); if (!x) return res.status(404).json({ error: 'Estudante não encontrado' });
  const el = (x.s.elogios || []).find((e) => e.id === Number(req.params.eid));
  if (!el) return res.status(404).json({ error: 'Comentário não encontrado' });
  if (el.deId !== req.user.id && req.user.role !== 'admin') return res.status(403).json({ error: 'Só quem escreveu (ou a direção) pode apagar' });
  x.s.elogios = x.s.elogios.filter((e) => e.id !== el.id);
  await req.db.write();
  res.json({ ok: true });
});

// ===================== ESTUDANTE E RESPONSÁVEL (/api/students/reconhecimento) =====================
const aluno = express.Router();
aluno.use(requireStudentAuth);
aluno.get('/', async (req, res) => {
  const st = req.student, pt = pontos(st), rk = rankingTurma(req.klass);
  const pos = rk.findIndex((r) => r.id === st.id) + 1;
  res.json({
    elogios: (st.elogios || []).slice().reverse().slice(0, 30).map(pub), novos: (st.elogios || []).filter((e) => !e.visto).length,
    pontos: pt, selo: selo(pt.total), selos: SELOS,
    ranking: rk.slice(0, 5).map((r) => ({ nome: r.nome, pontos: r.pontos, eu: r.id === st.id })), posicao: pos, totalTurma: rk.length,
    estrela: (() => { const e = estrelaDaSemana(req.klass); return e ? { nome: e.nome, coracoes: e.coracoes, eu: e.id === st.id } : null; })(),
  });
  if (!req.resp && (st.elogios || []).some((e) => !e.visto)) { st.elogios.forEach((e) => { e.visto = true; }); await req.db.write(); }
});
aluno.post('/:eid/agradecer', async (req, res) => {
  if (req.resp) return res.status(403).json({ error: 'Só o estudante pode agradecer' });
  const el = (req.student.elogios || []).find((e) => e.id === Number(req.params.eid));
  if (!el) return res.status(404).json({ error: 'Comentário não encontrado' });
  el.agradecido = true; await req.db.write();
  res.json({ ok: true });
});

module.exports = { escola, aluno, pontos, selo, EMOJIS };
