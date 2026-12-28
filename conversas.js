// conversas.js — conversas no estilo do COP, cada um vendo só o que é dele.
// Tipos (chave):
//   aluno:<id>  escola ↔ estudante (conversa individual)
//   resp:<id>   escola ↔ responsável do estudante
//   turma:<id>  mural de avisos da turma (a equipe escreve; estudantes e responsáveis leem)
//   equipe      conversa interna da equipe da escola
//   evolution   escola ↔ Evolution America (suporte). É o ÚNICO canal que o Painel Evolution enxerga.
'use strict';
const express = require('express');
const { requireSchoolAuth, requirePermission } = require('./auth-middleware');
const { requireStudentAuth } = require('./student-auth-middleware');
const PF = require('./perfis');
const { txt } = require('./seguranca');

const MAX_MSGS = 600;
const lista = (db) => { if (!Array.isArray(db.data.conversas)) db.data.conversas = []; return db.data.conversas; };
const acha = (db, schoolId, chave) => lista(db).find((c) => c.schoolId === schoolId && c.chave === chave) || null;
function garante(db, schoolId, chave) {
  let c = acha(db, schoolId, chave);
  if (!c) { c = { id: lista(db).reduce((m, x) => Math.max(m, x.id), 0) + 1, schoolId, chave, msgs: [], lidas: {}, seq: 0 }; lista(db).push(c); }
  return c;
}
const ultima = (c) => (c && c.msgs.length ? c.msgs[c.msgs.length - 1] : null);
const naoLidas = (c, leitor) => (c ? c.msgs.filter((m) => m.id > (c.lidas[leitor] || 0) && m.autor.leitor !== leitor).length : 0);
function publicaMsg(m, leitor) { return { id: m.id, texto: m.texto, em: m.em, autor: { tipo: m.autor.tipo, nome: m.autor.nome, papel: m.autor.papel || null }, minha: m.autor.leitor === leitor }; }
function escreve(db, c, autor, texto) {
  const t = txt(texto, 2000);
  if (!t) { const e = new Error('Escreva a mensagem'); e.status = 400; throw e; }
  c.seq = (c.seq || 0) + 1;
  const m = { id: c.seq, texto: t, em: new Date().toISOString(), autor };
  c.msgs.push(m);
  if (c.msgs.length > MAX_MSGS) c.msgs.splice(0, c.msgs.length - MAX_MSGS);
  c.lidas[autor.leitor] = m.id;
  return m;
}
function leitura(c, leitor, depois) {
  const d = Number(depois) || 0;
  const msgs = c ? c.msgs.filter((m) => m.id > d).map((m) => publicaMsg(m, leitor)) : [];
  if (c && c.msgs.length) c.lidas[leitor] = c.msgs[c.msgs.length - 1].id;
  return msgs;
}
const PAPEL = { admin: 'Direção', secretaria: 'Secretaria', coordenacao: 'Coordenação', professor: 'Professor(a)' };
const todosAlunos = (school) => school.classes.flatMap((k) => k.students.map((s) => ({ s, k })));

// ===================== EQUIPE DA ESCOLA (/api/conversas) =====================
const equipe = express.Router();
equipe.use(requireSchoolAuth);
equipe.use(requirePermission('conversas'));
const leitorU = (req) => 'u:' + req.user.id;
const autorU = (req) => ({ tipo: 'equipe', id: req.user.id, nome: req.user.name || req.user.username, papel: PAPEL[req.user.role] || null, leitor: leitorU(req) });
const podeEvolution = (u) => u.role !== 'professor'; // professor conversa com alunos, turma e equipe
// o que este funcionário pode abrir
function permitido(req, chave) {
  const [tipo, id] = String(chave).split(':');
  const vis = PF.turmasVisiveis(req.user, req.school);
  if (tipo === 'equipe' && !id) return { titulo: 'Equipe da escola' };
  if (tipo === 'evolution' && !id) return podeEvolution(req.user) ? { titulo: 'Evolution America (suporte)' } : null;
  if (tipo === 'turma') { const k = vis.find((c) => c.id === Number(id)); return k ? { titulo: 'Avisos · ' + k.name, turma: k } : null; }
  if (tipo === 'aluno' || tipo === 'resp') {
    for (const k of vis) { const s = k.students.find((x) => x.id === Number(id)); if (s) { if (tipo === 'resp' && !s.resp) return null; return { titulo: tipo === 'aluno' ? s.name : (s.resp.nome + ' · ' + s.name), sub: k.name, aluno: s }; } }
  }
  return null;
}
equipe.get('/', async (req, res) => {
  const db = req.db, sc = req.school, leitor = leitorU(req);
  const minhas = lista(db).filter((c) => c.schoolId === sc.id && c.msgs.length).map((c) => ({ c, p: permitido(req, c.chave) })).filter((x) => x.p);
  const fixas = ['equipe'].concat(podeEvolution(req.user) ? ['evolution'] : []);
  fixas.forEach((k) => { if (!minhas.some((x) => x.c.chave === k)) minhas.push({ c: { chave: k, msgs: [], lidas: {} }, p: permitido(req, k) }); });
  const conversas = minhas.map(({ c, p }) => {
    const u = ultima(c);
    return { chave: c.chave, tipo: c.chave.split(':')[0], titulo: p.titulo, sub: p.sub || null, naoLidas: naoLidas(c, leitor), ultima: u ? { texto: u.texto.slice(0, 140), em: u.em, autor: u.autor.nome } : null };
  }).sort((a, b) => (b.ultima ? b.ultima.em : '') .localeCompare(a.ultima ? a.ultima.em : ''));
  res.json({ conversas, total: conversas.reduce((a, c) => a + c.naoLidas, 0) });
});
equipe.get('/contatos', async (req, res) => {
  const vis = PF.turmasVisiveis(req.user, req.school);
  res.json({
    turmas: vis.map((k) => ({ id: k.id, nome: k.name, alunos: k.students.length })),
    alunos: vis.flatMap((k) => k.students.map((s) => ({ id: s.id, nome: s.name, turma: k.name, resp: s.resp ? s.resp.nome : null }))).sort((a, b) => a.nome.localeCompare(b.nome)),
    evolution: podeEvolution(req.user),
  });
});
equipe.get('/nao-lidas', async (req, res) => {
  const leitor = leitorU(req);
  const total = lista(req.db).filter((c) => c.schoolId === req.school.id && c.msgs.length && permitido(req, c.chave)).reduce((a, c) => a + naoLidas(c, leitor), 0);
  res.json({ total });
});
equipe.get('/:chave', async (req, res) => {
  const p = permitido(req, req.params.chave);
  if (!p) return res.status(404).json({ error: 'Conversa não encontrada' });
  const c = acha(req.db, req.school.id, req.params.chave);
  const msgs = leitura(c, leitorU(req), req.query.depois);
  if (c && msgs.length) await req.db.write();
  res.json({ chave: req.params.chave, titulo: p.titulo, sub: p.sub || null, podeEscrever: true, msgs });
});
equipe.post('/:chave', async (req, res) => {
  const p = permitido(req, req.params.chave);
  if (!p) return res.status(404).json({ error: 'Conversa não encontrada' });
  try {
    const c = garante(req.db, req.school.id, req.params.chave);
    const m = escreve(req.db, c, autorU(req), (req.body || {}).texto);
    await req.db.write();
    res.status(201).json({ msg: publicaMsg(m, leitorU(req)) });
  } catch (e) { res.status(e.status || 500).json({ error: e.message }); }
});

// ===================== ESTUDANTE E RESPONSÁVEL (/api/students/conversas) =====================
const aluno = express.Router();
aluno.use(requireStudentAuth);
const leitorA = (req) => (req.resp ? 'r:' : 's:') + req.student.id;
const minhasChaves = (req) => [(req.resp ? 'resp:' : 'aluno:') + req.student.id, 'turma:' + req.klass.id];
function tituloA(req, chave) { return chave.startsWith('turma:') ? 'Avisos da turma · ' + req.klass.name : req.school.name; }
aluno.get('/', async (req, res) => {
  const leitor = leitorA(req);
  const conversas = minhasChaves(req).map((k) => {
    const c = acha(req.db, req.school.id, k), u = ultima(c);
    return { chave: k, tipo: k.split(':')[0], titulo: tituloA(req, k), naoLidas: naoLidas(c, leitor), podeEscrever: !k.startsWith('turma:'), ultima: u ? { texto: u.texto.slice(0, 140), em: u.em, autor: u.autor.nome } : null };
  });
  res.json({ conversas, total: conversas.reduce((a, c) => a + c.naoLidas, 0) });
});
aluno.get('/:chave', async (req, res) => {
  const k = req.params.chave;
  if (!minhasChaves(req).includes(k)) return res.status(404).json({ error: 'Conversa não encontrada' });
  const c = acha(req.db, req.school.id, k);
  const msgs = leitura(c, leitorA(req), req.query.depois);
  if (c && msgs.length) await req.db.write();
  res.json({ chave: k, titulo: tituloA(req, k), podeEscrever: !k.startsWith('turma:'), msgs });
});
aluno.post('/:chave', async (req, res) => {
  const k = req.params.chave;
  if (!minhasChaves(req).includes(k) || k.startsWith('turma:')) return res.status(403).json({ error: 'Os avisos da turma são só para leitura' });
  try {
    const c = garante(req.db, req.school.id, k);
    const autor = req.resp ? { tipo: 'resp', id: req.student.id, nome: req.student.resp.nome, papel: 'Responsável', leitor: leitorA(req) } : { tipo: 'aluno', id: req.student.id, nome: req.student.name, papel: 'Estudante', leitor: leitorA(req) };
    const m = escreve(req.db, c, autor, (req.body || {}).texto);
    await req.db.write();
    res.status(201).json({ msg: publicaMsg(m, leitorA(req)) });
  } catch (e) { res.status(e.status || 500).json({ error: e.message }); }
});

// ===================== PAINEL EVOLUTION (/api/owner/conversas) =====================
// recebe o requireOwner do owner.js para não duplicar a regra de acesso do dono
function painel(requireOwner) {
  const r = express.Router();
  r.use(requireOwner);
  r.get('/', async (req, res) => {
    const db = req.db;
    const conversas = db.data.schools.map((sc) => {
      const c = acha(db, sc.id, 'evolution'), u = ultima(c);
      return { schoolId: sc.id, escola: sc.name, cidade: [sc.city, sc.state].filter(Boolean).join('/'), naoLidas: naoLidas(c, 'evo'), ultima: u ? { texto: u.texto.slice(0, 140), em: u.em, autor: u.autor.nome } : null };
    }).sort((a, b) => (b.ultima ? b.ultima.em : '').localeCompare(a.ultima ? a.ultima.em : '') || a.escola.localeCompare(b.escola));
    res.json({ conversas, total: conversas.reduce((a, c) => a + c.naoLidas, 0) });
  });
  r.get('/:schoolId', async (req, res) => {
    const sc = req.db.data.schools.find((s) => s.id === Number(req.params.schoolId));
    if (!sc) return res.status(404).json({ error: 'Escola não encontrada' });
    const c = acha(req.db, sc.id, 'evolution');
    const msgs = leitura(c, 'evo', req.query.depois);
    if (c && msgs.length) await req.db.write();
    res.json({ schoolId: sc.id, titulo: sc.name, podeEscrever: true, msgs });
  });
  r.post('/:schoolId', async (req, res) => {
    const sc = req.db.data.schools.find((s) => s.id === Number(req.params.schoolId));
    if (!sc) return res.status(404).json({ error: 'Escola não encontrada' });
    try {
      const c = garante(req.db, sc.id, 'evolution');
      const m = escreve(req.db, c, { tipo: 'evolution', id: 0, nome: 'Evolution America', papel: 'Evolution', leitor: 'evo' }, (req.body || {}).texto);
      await req.db.write();
      res.status(201).json({ msg: publicaMsg(m, 'evo') });
    } catch (e) { res.status(e.status || 500).json({ error: e.message }); }
  });
  return r;
}

module.exports = { equipe, aluno, painel };
