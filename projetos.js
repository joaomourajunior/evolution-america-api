// projetos.js — Projeto do curso: a missão prática de cada curso, entregue pelo estudante e avaliada pelo professor.
// O estudante envia texto (e uma foto ou PDF opcional) depois de aprovar o checkpoint de todas as aulas do curso.
// O professor responde com ✅ Aprovado ou ↩ Pedir ajuste, um recado e um emoji. Tudo fica registrado.
// Projeto aprovado soma 40 pontos e é exigido para o certificado do curso (desde 29/12/2026; os certificados já emitidos continuam valendo).
'use strict';
const fs = require('fs');
const path = require('path');
const express = require('express');
const { requireSchoolAuth, requirePermission } = require('./auth-middleware');
const { requireStudentAuth } = require('./student-auth-middleware');
const { DATA_DIR } = require('./db');
const PF = require('./perfis');
const CAT = require('./catalogo');
const AV = require('./avaliacao');
const { txt } = require('./seguranca');

const MODS = ['m1', 'm2', 'm3', 'm4', 'm5', 'm6'];
const PASTA = path.join(DATA_DIR, 'projetos');
try { fs.mkdirSync(PASTA, { recursive: true }); } catch (_) {}
const TIPOS = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'application/pdf': 'pdf' };
const MAX = 4 * 1024 * 1024;
const EMOJIS = ['❤️', '👏', '🌟', '🚀', '💡', '🏆'];
const PAPEL = { admin: 'Direção', secretaria: 'Secretaria', coordenacao: 'Coordenação', professor: 'Professor(a)' };
const erro = (s, m) => { const e = new Error(m); e.status = s; return e; };

function guarda(st, m, n, dado) {
  if (!dado) return null;
  const x = /^data:([a-z/+.-]+);base64,([A-Za-z0-9+/=]+)$/.exec(String(dado.url || ''));
  if (!x || !TIPOS[x[1]]) throw erro(400, 'Envie imagem (JPG, PNG, WEBP) ou PDF');
  const buf = Buffer.from(x[2], 'base64');
  if (buf.length > MAX) throw erro(400, 'Arquivo muito grande. Use até 4 MB.');
  const arq = 'p' + st.id + '-' + m + '-' + n + '.' + TIPOS[x[1]];
  fs.writeFileSync(path.join(PASTA, arq), buf);
  return { arq, nome: txt(dado.nome, 120) || arq, tipo: x[1], tamanho: buf.length };
}
// o projeto abre quando o checkpoint de todas as aulas do curso foi aprovado (a mesma regra que libera a prova)
const { lessonKeys } = require('./course-catalog');
const liberado = (st, m, disp) => disp.includes(m) && (lessonKeys(m).every((a) => AV.aulaOk(st, a)) || !!(((st.cp || {})[AV.chaveProva(m)] || {}).aprovado) || !!((st.assessments || {})[m] || {}).passed);
const pub = (p, aluno) => p && ({
  status: p.status, enviadoEm: p.enviadoEm, avaliadoEm: p.avaliadoEm || null,
  envios: p.envios.map((e, i) => ({ n: i + 1, texto: e.texto, em: e.em, anexo: e.anexo ? { nome: e.anexo.nome, tipo: e.anexo.tipo } : null })),
  avaliacoes: p.avaliacoes.map((a) => ({ status: a.status, texto: a.texto, emoji: a.emoji, de: a.de, papel: a.papel, em: a.em })),
  novo: aluno ? !!p.novoParaAluno : undefined,
});
function envia(res, p, n) {
  const e = p && p.envios[Number(n) - 1];
  if (!e || !e.anexo) return res.status(404).json({ error: 'Arquivo não encontrado' });
  const f = path.join(PASTA, path.basename(e.anexo.arq));
  if (!fs.existsSync(f)) return res.status(404).json({ error: 'Arquivo não encontrado' });
  res.set('Content-Type', e.anexo.tipo);
  res.set('Content-Disposition', 'inline; filename="' + encodeURIComponent(e.anexo.nome) + '"');
  res.set('Cache-Control', 'private, max-age=3600');
  fs.createReadStream(f).pipe(res);
}
const aprovados = (st) => Object.values(st.projetos || {}).filter((p) => p.status === 'aprovado').length;

// ===================== ESTUDANTE (/api/students/projetos) =====================
const aluno = express.Router();
aluno.use(requireStudentAuth);
const disp = (req) => CAT.cursosDoAluno(req.db, req.school, req.klass, req.student);
aluno.get('/', async (req, res) => {
  const st = req.student, d = disp(req);
  const r = {};
  MODS.forEach((m) => { if (d.includes(m)) r[m] = { liberado: liberado(st, m, d), projeto: pub((st.projetos || {})[m], true) }; });
  res.json({ projetos: r });
});
aluno.get('/:m', async (req, res) => {
  const { m } = req.params; const d = disp(req);
  if (!MODS.includes(m) || !d.includes(m)) return res.status(404).json({ error: 'Curso não encontrado' });
  const p = (req.student.projetos || {})[m];
  const out = { liberado: liberado(req.student, m, d), projeto: pub(p, true) };
  if (p && p.novoParaAluno && !req.resp && !req.previa) { p.novoParaAluno = false; await req.db.write(); }
  res.json(out);
});
aluno.post('/:m', async (req, res) => {
  try {
    const { m } = req.params; const st = req.student; const d = disp(req);
    if (!MODS.includes(m) || !d.includes(m)) throw erro(404, 'Curso não encontrado');
    if (!liberado(st, m, d)) throw erro(403, 'O projeto abre depois do checkpoint de todas as aulas do curso.');
    const b = req.body || {};
    const texto = txt(b.texto, 4000);
    if (!texto || texto.length < 20) throw erro(400, 'Conte o seu projeto com pelo menos 20 letras.');
    st.projetos = st.projetos || {};
    const p = st.projetos[m] || (st.projetos[m] = { status: 'enviado', envios: [], avaliacoes: [] });
    if (p.status === 'aprovado') throw erro(409, 'Este projeto já foi aprovado.');
    if (p.status === 'enviado' && p.envios.length) throw erro(409, 'Seu projeto já está com o professor. Aguarde a avaliação.');
    if (p.envios.length >= 10) throw erro(429, 'Limite de envios deste projeto atingido. Fale com o professor.');
    const anexo = guarda(st, m, p.envios.length + 1, b.anexo);
    const agora = new Date().toISOString();
    p.envios.push({ texto, anexo, em: agora });
    p.status = 'enviado'; p.enviadoEm = agora; p.novoParaAluno = false;
    await req.db.write();
    res.status(201).json({ projeto: pub(p, true) });
  } catch (e) { res.status(e.status || 500).json({ error: e.status ? e.message : 'Erro ao enviar o projeto' }); }
});
aluno.get('/:m/anexo/:n', async (req, res) => envia(res, (req.student.projetos || {})[req.params.m], req.params.n));

// ===================== ESCOLA (/api/projetos) =====================
const escola = express.Router();
escola.use(requireSchoolAuth);
escola.use(requirePermission('turmas'));
function acha(req, sid) {
  for (const k of PF.turmasVisiveis(req.user, req.school)) { const s = k.students.find((x) => x.id === Number(sid)); if (s) return { s, k }; }
  return null;
}
// GET /api/projetos?turma=ID — lista de projetos (primeiro os que esperam avaliação)
escola.get('/', async (req, res) => {
  const turmas = PF.turmasVisiveis(req.user, req.school).filter((k) => !req.query.turma || k.id === Number(req.query.turma));
  const lista = [];
  turmas.forEach((k) => k.students.forEach((s) => Object.entries(s.projetos || {}).forEach(([m, p]) => {
    const u = p.envios[p.envios.length - 1];
    lista.push({ studentId: s.id, aluno: s.name, turmaId: k.id, turma: k.name, m, status: p.status, enviadoEm: p.enviadoEm, envios: p.envios.length, resumo: u ? u.texto.slice(0, 140) : '' });
  })));
  const ordem = { enviado: 0, ajuste: 1, aprovado: 2 };
  lista.sort((a, b) => ordem[a.status] - ordem[b.status] || String(b.enviadoEm).localeCompare(String(a.enviadoEm)));
  res.json({ projetos: lista, aguardando: lista.filter((x) => x.status === 'enviado').length, emojis: EMOJIS });
});
escola.get('/:sid/:m', async (req, res) => {
  const x = acha(req, req.params.sid); const p = x && (x.s.projetos || {})[req.params.m];
  if (!p) return res.status(404).json({ error: 'Projeto não encontrado' });
  res.json({ aluno: x.s.name, turma: x.k.name, m: req.params.m, projeto: pub(p, false) });
});
escola.get('/:sid/:m/anexo/:n', async (req, res) => { const x = acha(req, req.params.sid); envia(res, x && (x.s.projetos || {})[req.params.m], req.params.n); });
// POST /api/projetos/:sid/:m/avaliar { status: 'aprovado'|'ajuste', texto, emoji }
escola.post('/:sid/:m/avaliar', async (req, res) => {
  const x = acha(req, req.params.sid); const p = x && (x.s.projetos || {})[req.params.m];
  if (!p) return res.status(404).json({ error: 'Projeto não encontrado' });
  const b = req.body || {};
  if (!['aprovado', 'ajuste'].includes(b.status)) return res.status(400).json({ error: 'Escolha Aprovar ou Pedir ajuste' });
  if (p.status === 'aprovado') return res.status(409).json({ error: 'Este projeto já foi aprovado.' });
  const texto = txt(b.texto, 1000);
  if (b.status === 'ajuste' && !texto) return res.status(400).json({ error: 'Diga ao estudante o que ajustar.' });
  const emoji = EMOJIS.includes(b.emoji) ? b.emoji : (b.status === 'aprovado' ? '🏆' : '💡');
  const agora = new Date().toISOString();
  p.avaliacoes.push({ status: b.status, texto, emoji, de: req.user.name || req.user.username, papel: PAPEL[req.user.role] || '', por: req.user.id, em: agora });
  p.status = b.status; p.avaliadoEm = agora; p.novoParaAluno = true;
  // projeto aprovado completa o curso: se a prova e a média já estão ok, o certificado sai na hora
  let certificado = null;
  if (b.status === 'aprovado') {
    const bol = AV.boletim(x.s, CAT.cursosDoAluno(req.db, req.school, x.k, x.s), 'pt-BR');
    const novos = AV.emitirCertificadosCursos(x.s, req.school, bol); AV.emitirCertificado(x.s, req.school, bol);
    certificado = novos.find((c) => c.curso === req.params.m) || null;
  }
  await req.db.write();
  res.json({ projeto: pub(p, false), certificado });
});

module.exports = { aluno, escola, aprovados };
