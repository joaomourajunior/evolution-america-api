// conversas.js — central de conversas no padrão do EVO CRM, feita para a Evolution America.
// Tudo fica registrado: mensagens, respostas citadas, anexos e cada mudança de situação (pendência, resolvida, reaberta).
// Abas da equipe: Abertas · ⏳ Aguardando solução · Minhas · Resolvidas · 📢 Turmas.
// Tipos (chave):
//   aluno:<id>  escola ↔ estudante (Ambiente Virtual do Estudante)
//   resp:<id>   escola ↔ responsável do estudante
//   turma:<id>  mural de avisos da turma (a equipe escreve; estudantes e responsáveis leem)
//   equipe      conversa interna da equipe da escola
//   evolution   escola ↔ Evolution America (suporte). É o ÚNICO canal que o Painel Evolution enxerga.
'use strict';
const express = require('express');
const fs = require('fs');
const path = require('path');
const { requireSchoolAuth, requirePermission } = require('./auth-middleware');
const { requireStudentAuth } = require('./student-auth-middleware');
const PF = require('./perfis');
const { txt } = require('./seguranca');
const { DATA_DIR } = require('./db');

const MAX_MSGS = 800;
const SEM_RESPOSTA_MIN = 30; // cliente (estudante, família ou escola, no suporte) sem resposta há 30 min vira pendência sozinho
const PASTA = path.join(DATA_DIR, 'anexos');
try { fs.mkdirSync(PASTA, { recursive: true }); } catch (_) {}
const TIPOS_ANEXO = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'application/pdf': 'pdf' };
const MAX_ANEXO = 4 * 1024 * 1024;
const MOTIVOS = ['Aguardando documento', 'Aguardando retorno da coordenação', 'Aguardando o responsável', 'Aguardando pagamento', 'Aguardando a Evolution', 'Aguardando o professor'];

const lista = (db) => { if (!Array.isArray(db.data.conversas)) db.data.conversas = []; return db.data.conversas; };
const acha = (db, schoolId, chave) => lista(db).find((c) => c.schoolId === schoolId && c.chave === chave) || null;
function garante(db, schoolId, chave) {
  let c = acha(db, schoolId, chave);
  if (!c) { c = { id: lista(db).reduce((m, x) => Math.max(m, x.id), 0) + 1, schoolId, chave, msgs: [], lidas: {}, seq: 0, status: 'aberta', criadaEm: new Date().toISOString() }; lista(db).push(c); }
  if (!c.status) c.status = 'aberta';
  return c;
}
const reais = (c) => (c ? c.msgs.filter((m) => !m.sistema) : []);
const ultima = (c) => { const r = reais(c); return r.length ? r[r.length - 1] : null; };
const naoLidas = (c, leitor) => (c ? c.msgs.filter((m) => !m.sistema && m.id > (c.lidas[leitor] || 0) && m.autor.leitor !== leitor).length : 0);
function publicaMsg(m, leitor) {
  return {
    id: m.id, texto: m.texto, em: m.em, sistema: !!m.sistema,
    autor: { tipo: m.autor.tipo, nome: m.autor.nome, papel: m.autor.papel || null }, minha: m.autor.leitor === leitor,
    cita: m.cita || null, anexo: m.anexo ? { nome: m.anexo.nome, tipo: m.anexo.tipo, tamanho: m.anexo.tamanho } : null,
  };
}
function evento(c, texto, quem) {
  c.seq = (c.seq || 0) + 1;
  c.msgs.push({ id: c.seq, sistema: true, texto, em: new Date().toISOString(), autor: { tipo: 'sistema', nome: quem || 'Plataforma', leitor: 'sistema' } });
}
function guardaAnexo(c, msgId, dado) {
  if (!dado || typeof dado !== 'object') return null;
  const m = /^data:([a-z/+.-]+);base64,([A-Za-z0-9+/=]+)$/.exec(String(dado.url || ''));
  if (!m || !TIPOS_ANEXO[m[1]]) { const e = new Error('Envie imagem (JPG, PNG, WEBP) ou PDF'); e.status = 400; throw e; }
  const buf = Buffer.from(m[2], 'base64');
  if (buf.length > MAX_ANEXO) { const e = new Error('Arquivo muito grande. Use até 4 MB.'); e.status = 400; throw e; }
  const arq = c.id + '-' + msgId + '.' + TIPOS_ANEXO[m[1]];
  fs.writeFileSync(path.join(PASTA, arq), buf);
  return { arq, nome: txt(dado.nome, 120) || arq, tipo: m[1], tamanho: buf.length };
}
// escreve uma mensagem (com citação e anexo opcionais) e reabre a conversa quando quem escreve é o "cliente"
function escreve(c, autor, corpo, ehCliente) {
  const b = corpo || {};
  const t = txt(b.texto, 3000);
  if (!t && !b.anexo) { const e = new Error('Escreva a mensagem'); e.status = 400; throw e; }
  const id = (c.seq || 0) + 1;
  const anexo = b.anexo ? guardaAnexo(c, id, b.anexo) : null;
  let cita = null;
  if (b.cita) { const o = c.msgs.find((x) => x.id === Number(b.cita) && !x.sistema); if (o) cita = { id: o.id, autor: o.autor.nome, texto: (o.texto || (o.anexo ? '📎 ' + o.anexo.nome : '')).slice(0, 160) }; }
  if (ehCliente && c.status !== 'aberta') { const era = c.status; c.status = 'aberta'; c.pend = null; evento(c, era === 'resolvida' ? 'Reaberta: chegou mensagem nova' : 'Voltou para Abertas: chegou mensagem nova', 'Plataforma'); }
  c.seq = (c.seq || 0) + 1;
  const m = { id: c.seq, texto: t, em: new Date().toISOString(), autor, cita, anexo };
  c.msgs.push(m);
  if (c.msgs.length > MAX_MSGS) c.msgs.splice(0, c.msgs.length - MAX_MSGS);
  c.lidas[autor.leitor] = m.id;
  if (!ehCliente) { c.atendentes = c.atendentes || []; if (!c.atendentes.includes(autor.leitor)) c.atendentes.push(autor.leitor); }
  return m;
}
function leitura(c, leitor, depois, previa) {
  const d = Number(depois) || 0;
  const msgs = c ? c.msgs.filter((m) => m.id > d).map((m) => publicaMsg(m, leitor)) : [];
  if (c && c.msgs.length && !previa) c.lidas[leitor] = c.msgs[c.msgs.length - 1].id;
  return msgs;
}
// quanto tempo o "cliente" está esperando resposta (minutos), ou null
function esperando(c, ehClienteMsg) {
  const u = ultima(c);
  if (!u || !ehClienteMsg(u)) return null;
  return Math.floor((Date.now() - new Date(u.em).getTime()) / 60000);
}
function situacao(c, ehClienteMsg) {
  if (!c) return { status: 'aberta', aguardando: false };
  const esp = esperando(c, ehClienteMsg);
  const auto = c.status === 'aberta' && esp != null && esp >= SEM_RESPOSTA_MIN;
  return {
    status: c.status || 'aberta', pend: c.pend || null, resolvida: c.resolvidaInfo || null,
    esperaMin: esp, semResposta: auto, aguardando: c.status === 'pendente' || auto,
  };
}
function mudaStatus(c, corpo, quem) {
  const st = (corpo || {}).status;
  if (!['aberta', 'pendente', 'resolvida'].includes(st)) { const e = new Error('Dados inválidos'); e.status = 400; throw e; }
  if (st === 'pendente') {
    const motivo = txt((corpo || {}).motivo, 200);
    if (!motivo) { const e = new Error('Escreva o que está faltando'); e.status = 400; throw e; }
    c.status = 'pendente'; c.pend = { motivo, por: quem, em: new Date().toISOString() };
    evento(c, '⏳ Pendência: ' + motivo, quem);
  } else if (st === 'resolvida') {
    c.status = 'resolvida'; c.pend = null; c.resolvidaInfo = { por: quem, em: new Date().toISOString() };
    evento(c, '✓ Resolvida', quem);
  } else {
    c.status = 'aberta'; c.pend = null;
    evento(c, '↺ Reaberta', quem);
  }
}
function enviaAnexo(res, c, msgId) {
  const m = c && c.msgs.find((x) => x.id === Number(msgId) && x.anexo);
  if (!m) return res.status(404).json({ error: 'Arquivo não encontrado' });
  const f = path.join(PASTA, path.basename(m.anexo.arq));
  if (!fs.existsSync(f)) return res.status(404).json({ error: 'Arquivo não encontrado' });
  res.set('Content-Type', m.anexo.tipo);
  res.set('Content-Disposition', 'inline; filename="' + encodeURIComponent(m.anexo.nome) + '"');
  res.set('Cache-Control', 'private, max-age=3600');
  fs.createReadStream(f).pipe(res);
}
const PAPEL = { admin: 'Direção', secretaria: 'Secretaria', coordenacao: 'Coordenação', professor: 'Professor(a)' };

// ===================== EQUIPE DA ESCOLA (/api/conversas) =====================
const equipe = express.Router();
equipe.use(requireSchoolAuth);
equipe.use(requirePermission('conversas'));
const leitorU = (req) => 'u:' + req.user.id;
const nomeU = (req) => req.user.name || req.user.username;
const autorU = (req) => ({ tipo: 'equipe', id: req.user.id, nome: nomeU(req), papel: PAPEL[req.user.role] || null, leitor: leitorU(req) });
const podeEvolution = (u) => u.role !== 'professor'; // professor conversa com alunos, turma e equipe
// do lado da escola, "cliente" é o estudante e a família; no suporte, quem atende é a Evolution
const clienteEscola = (chave) => (m) => (chave.startsWith('aluno:') || chave.startsWith('resp:')) && (m.autor.tipo === 'aluno' || m.autor.tipo === 'resp');
function permitido(req, chave) {
  const [tipo, id] = String(chave).split(':');
  const vis = PF.turmasVisiveis(req.user, req.school);
  if (tipo === 'equipe' && !id) return { titulo: 'Equipe da escola' };
  if (tipo === 'evolution' && !id) return podeEvolution(req.user) ? { titulo: 'Evolution America (suporte)' } : null;
  if (tipo === 'turma') { const k = vis.find((c) => c.id === Number(id)); return k ? { titulo: 'Avisos · ' + k.name, turma: k } : null; }
  if (tipo === 'aluno' || tipo === 'resp') {
    for (const k of vis) { const s = k.students.find((x) => x.id === Number(id)); if (s) { if (tipo === 'resp' && !s.resp) return null; return { titulo: tipo === 'aluno' ? s.name : (s.resp.nome + ' · ' + s.name), sub: (tipo === 'aluno' ? 'Estudante · ' : 'Responsável · ') + k.name, aluno: s }; } }
  }
  return null;
}
function resumo(req, c, p) {
  const leitor = leitorU(req), u = ultima(c), sit = situacao(c, clienteEscola(c.chave));
  const tipo = c.chave.split(':')[0];
  return {
    chave: c.chave, tipo, titulo: p.titulo, sub: p.sub || null, naoLidas: naoLidas(c, leitor),
    ultima: u ? { texto: (u.texto || (u.anexo ? '📎 ' + u.anexo.nome : '')).slice(0, 140), em: u.em, autor: u.autor.nome } : null,
    ...sit, minha: (c.atendentes || []).includes(leitor), atendimento: tipo === 'aluno' || tipo === 'resp',
  };
}
equipe.get('/', async (req, res) => {
  const db = req.db, sc = req.school;
  const minhas = lista(db).filter((c) => c.schoolId === sc.id && reais(c).length).map((c) => ({ c, p: permitido(req, c.chave) })).filter((x) => x.p);
  const fixas = ['equipe'].concat(podeEvolution(req.user) ? ['evolution'] : []);
  fixas.forEach((k) => { if (!minhas.some((x) => x.c.chave === k)) minhas.push({ c: { chave: k, msgs: [], lidas: {}, status: 'aberta' }, p: permitido(req, k) }); });
  const conversas = minhas.map(({ c, p }) => resumo(req, c, p)).sort((a, b) => (b.ultima ? b.ultima.em : '').localeCompare(a.ultima ? a.ultima.em : ''));
  const contas = {
    abertas: conversas.filter((c) => c.tipo !== 'turma' && c.status === 'aberta').length,
    aguardando: conversas.filter((c) => c.aguardando).length,
    minhas: conversas.filter((c) => c.minha && c.status !== 'resolvida').length,
    resolvidas: conversas.filter((c) => c.status === 'resolvida').length,
    turmas: conversas.filter((c) => c.tipo === 'turma').length,
  };
  res.json({ conversas, contas, motivos: MOTIVOS, total: conversas.reduce((a, c) => a + c.naoLidas, 0) });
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
  const total = lista(req.db).filter((c) => c.schoolId === req.school.id && reais(c).length && permitido(req, c.chave)).reduce((a, c) => a + naoLidas(c, leitor), 0);
  res.json({ total });
});
equipe.get('/:chave/anexo/:msg', async (req, res) => {
  if (!permitido(req, req.params.chave)) return res.status(404).json({ error: 'Conversa não encontrada' });
  enviaAnexo(res, acha(req.db, req.school.id, req.params.chave), req.params.msg);
});
equipe.get('/:chave', async (req, res) => {
  const p = permitido(req, req.params.chave);
  if (!p) return res.status(404).json({ error: 'Conversa não encontrada' });
  const c = acha(req.db, req.school.id, req.params.chave);
  const msgs = leitura(c, leitorU(req), req.query.depois, req.previa);
  if (c && msgs.length && !req.previa) await req.db.write();
  res.json({ chave: req.params.chave, titulo: p.titulo, sub: p.sub || null, podeEscrever: true, msgs, ...situacao(c, clienteEscola(req.params.chave)), motivos: MOTIVOS, atendimento: /^(aluno|resp):/.test(req.params.chave) });
});
equipe.post('/:chave/status', async (req, res) => {
  const p = permitido(req, req.params.chave);
  if (!p) return res.status(404).json({ error: 'Conversa não encontrada' });
  try { const c = garante(req.db, req.school.id, req.params.chave); mudaStatus(c, req.body, nomeU(req)); await req.db.write(); res.json({ ok: true, status: c.status }); }
  catch (e) { res.status(e.status || 500).json({ error: e.message }); }
});
equipe.post('/:chave', async (req, res) => {
  const p = permitido(req, req.params.chave);
  if (!p) return res.status(404).json({ error: 'Conversa não encontrada' });
  try {
    const c = garante(req.db, req.school.id, req.params.chave);
    // no suporte, a escola é a "cliente" da Evolution: mensagem nova reabre o atendimento lá no Painel
    const m = escreve(c, autorU(req), req.body, req.params.chave === 'evolution');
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
    return { chave: k, tipo: k.split(':')[0], titulo: tituloA(req, k), naoLidas: naoLidas(c, leitor), podeEscrever: !k.startsWith('turma:'), status: c ? c.status : 'aberta', ultima: u ? { texto: (u.texto || (u.anexo ? '📎 ' + u.anexo.nome : '')).slice(0, 140), em: u.em, autor: u.autor.nome } : null };
  });
  res.json({ conversas, total: conversas.reduce((a, c) => a + c.naoLidas, 0) });
});
aluno.get('/:chave/anexo/:msg', async (req, res) => {
  if (!minhasChaves(req).includes(req.params.chave)) return res.status(404).json({ error: 'Conversa não encontrada' });
  enviaAnexo(res, acha(req.db, req.school.id, req.params.chave), req.params.msg);
});
aluno.get('/:chave', async (req, res) => {
  const k = req.params.chave;
  if (!minhasChaves(req).includes(k)) return res.status(404).json({ error: 'Conversa não encontrada' });
  const c = acha(req.db, req.school.id, k);
  // o estudante e a família não veem os registros internos de pendência da escola
  const msgs = leitura(c, leitorA(req), req.query.depois, req.previa).filter((m) => !m.sistema);
  if (c && msgs.length && !req.previa) await req.db.write();
  res.json({ chave: k, titulo: tituloA(req, k), podeEscrever: !k.startsWith('turma:'), msgs });
});
aluno.post('/:chave', async (req, res) => {
  const k = req.params.chave;
  if (!minhasChaves(req).includes(k) || k.startsWith('turma:')) return res.status(403).json({ error: 'Os avisos da turma são só para leitura' });
  try {
    const c = garante(req.db, req.school.id, k);
    const autor = req.resp ? { tipo: 'resp', id: req.student.id, nome: req.student.resp.nome, papel: 'Responsável', leitor: leitorA(req) } : { tipo: 'aluno', id: req.student.id, nome: req.student.name, papel: 'Estudante', leitor: leitorA(req) };
    const m = escreve(c, autor, req.body, true);
    await req.db.write();
    res.status(201).json({ msg: publicaMsg(m, leitorA(req)) });
  } catch (e) { res.status(e.status || 500).json({ error: e.message }); }
});

// ===================== PAINEL EVOLUTION (/api/owner/conversas) =====================
function painel(requireOwner) {
  const r = express.Router();
  r.use(requireOwner);
  const clienteEvo = (m) => m.autor.tipo === 'equipe';
  r.get('/', async (req, res) => {
    const db = req.db;
    const conversas = db.data.schools.map((sc) => {
      const c = acha(db, sc.id, 'evolution'), u = ultima(c);
      return { schoolId: sc.id, escola: sc.name, cidade: [sc.city, sc.state].filter(Boolean).join('/'), naoLidas: naoLidas(c, 'evo'), ultima: u ? { texto: (u.texto || (u.anexo ? '📎 ' + u.anexo.nome : '')).slice(0, 140), em: u.em, autor: u.autor.nome } : null, ...situacao(c, clienteEvo), minha: !!(c && (c.atendentes || []).includes('evo')), tipo: 'evolution', atendimento: true };
    }).sort((a, b) => (b.ultima ? b.ultima.em : '').localeCompare(a.ultima ? a.ultima.em : '') || a.escola.localeCompare(b.escola));
    const com = conversas.filter((c) => c.ultima);
    const contas = { abertas: com.filter((c) => c.status === 'aberta').length, aguardando: com.filter((c) => c.aguardando).length, minhas: com.filter((c) => c.minha && c.status !== 'resolvida').length, resolvidas: com.filter((c) => c.status === 'resolvida').length };
    res.json({ conversas, contas, motivos: MOTIVOS, total: conversas.reduce((a, c) => a + c.naoLidas, 0) });
  });
  const escola = (req, res) => { const sc = req.db.data.schools.find((s) => s.id === Number(req.params.schoolId)); if (!sc) res.status(404).json({ error: 'Escola não encontrada' }); return sc; };
  r.get('/:schoolId/anexo/:msg', async (req, res) => { const sc = escola(req, res); if (sc) enviaAnexo(res, acha(req.db, sc.id, 'evolution'), req.params.msg); });
  r.get('/:schoolId', async (req, res) => {
    const sc = escola(req, res); if (!sc) return;
    const c = acha(req.db, sc.id, 'evolution');
    const msgs = leitura(c, 'evo', req.query.depois);
    if (c && msgs.length) await req.db.write();
    res.json({ schoolId: sc.id, titulo: sc.name, sub: [sc.city, sc.state].filter(Boolean).join('/'), podeEscrever: true, msgs, ...situacao(c, clienteEvo), motivos: MOTIVOS, atendimento: true });
  });
  r.post('/:schoolId/status', async (req, res) => {
    const sc = escola(req, res); if (!sc) return;
    try { const c = garante(req.db, sc.id, 'evolution'); mudaStatus(c, req.body, 'Evolution America'); await req.db.write(); res.json({ ok: true, status: c.status }); }
    catch (e) { res.status(e.status || 500).json({ error: e.message }); }
  });
  r.post('/:schoolId', async (req, res) => {
    const sc = escola(req, res); if (!sc) return;
    try {
      const c = garante(req.db, sc.id, 'evolution');
      const m = escreve(c, { tipo: 'evolution', id: 0, nome: 'Evolution America', papel: 'Evolution', leitor: 'evo' }, req.body, false);
      await req.db.write();
      res.status(201).json({ msg: publicaMsg(m, 'evo') });
    } catch (e) { res.status(e.status || 500).json({ error: e.message }); }
  });
  return r;
}

module.exports = { equipe, aluno, painel, MOTIVOS };
