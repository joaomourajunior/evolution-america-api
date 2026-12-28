// secretaria.js — Secretaria da escola: matrículas, responsáveis, cursos por turma e por estudante,
// link de inscrição (com aprovação) e professores de cada turma.
// Tudo fica dentro da própria escola (req.school): nenhuma rota enxerga outra escola.
'use strict';
const express = require('express');
const crypto = require('crypto');
const { hash, nextId } = require('./db');
const { requireSchoolAuth, requirePermission } = require('./auth-middleware');
const S = require('./seguranca');
const { txt } = S;
const CAT = require('./catalogo');
const { MODULES, rotuloNivel } = require('./course-catalog');

const router = express.Router();
router.use(requireSchoolAuth);
router.use(requirePermission('secretaria'));

// ---------- ajudas ----------
const sorteio = (n) => crypto.randomInt(n);
function senhaProvisoria() {
  const pal = ['Sol', 'Mar', 'Rio', 'Luz', 'Lua', 'Ceu', 'Ola', 'Vale', 'Pico', 'Ilha'], l = 'abcdefghjkmnpqrstuvwxyz';
  return pal[sorteio(pal.length)] + String(1000 + sorteio(9000)) + l[sorteio(l.length)] + l[sorteio(l.length)];
}
const semAcento = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
function loginsUsados(school) {
  const usados = new Set();
  school.classes.forEach((c) => c.students.forEach((s) => { usados.add(String(s.username).toLowerCase()); if (s.resp && s.resp.username) usados.add(String(s.resp.username).toLowerCase()); }));
  return usados;
}
function novoLogin(school, nome, sufixo) {
  const partes = semAcento(nome).replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter(Boolean);
  let base = partes.length > 1 ? partes[0] + '.' + partes[partes.length - 1] : (partes[0] || 'estudante');
  base = (base + (sufixo || '')).slice(0, 36);
  const usados = loginsUsados(school);
  if (!usados.has(base)) return base;
  for (let i = 2; i < 999; i++) if (!usados.has(base + i)) return base + i;
  return base + sorteio(100000);
}
const todosAlunos = (school) => school.classes.flatMap((c) => c.students.map((s) => ({ s, c })));
const achaAluno = (school, id) => todosAlunos(school).find((x) => x.s.id === Number(id)) || null;
const telefoneOk = (t) => txt(t, 30).replace(/[^\d+()\s-]/g, '');
const emailOk = (e) => { const v = txt(e, 120); return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? v : ''; };
function dadosResp(b) {
  const r = b && typeof b === 'object' ? b : {};
  const nome = txt(r.nome, 120);
  return nome ? { nome, telefone: telefoneOk(r.telefone), email: emailOk(r.email) } : null;
}
function cursosValidos(db, school, lista) {
  const esc = CAT.modulosDaEscola(db, school);
  return Array.isArray(lista) ? lista.filter((m) => esc.includes(m)) : null;
}
// grava no estudante só o que difere da turma (liberado ou pausado para ele)
function aplicaCursos(db, school, klass, st, escolhidos) {
  if (!Array.isArray(escolhidos)) return;
  const esc = CAT.modulosDaEscola(db, school), daTurma = CAT.cursosDaTurma(db, school, klass), ind = {};
  esc.forEach((m) => {
    const quer = escolhidos.includes(m), tem = daTurma.includes(m);
    if (quer && !tem) ind[m] = true;
    if (!quer && tem) ind[m] = false;
  });
  st.cursos = ind;
}
function nomeCurso(m, lang) { const x = MODULES.find((y) => y.id === m); return x ? rotuloNivel(x, lang) : m; }
function alunoPublico(db, school, s, c, lang) {
  return {
    id: s.id, nome: s.name, usuario: s.username, turmaId: c.id, turma: c.name,
    cursos: CAT.cursosDoAluno(db, school, c, s), cursosTurma: CAT.cursosDaTurma(db, school, c), individual: s.cursos || {},
    resp: s.resp ? { nome: s.resp.nome, telefone: s.resp.telefone || '', email: s.resp.email || '', usuario: s.resp.username || null } : null,
    precisaTrocarSenha: !!s.mustChangePassword, criadoEm: s.criadoEm || null,
  };
}
function criaAluno(db, school, klass, { nome, resp, cursos, acessoResp, lang }) {
  const disponiveis = CAT.modulosDaEscola(db, school);
  if (!disponiveis.length) { const e = new Error('Sua escola ainda não tem nenhum curso liberado. Ligue um curso em Configurações → Cursos da escola.'); e.status = 400; throw e; }
  const senha = senhaProvisoria();
  const st = {
    id: nextId(db, 'studentId'), name: nome, username: novoLogin(school, nome), passwordHash: hash(senha),
    enrolledModule: null, progress: {}, assessments: {}, pwChecked: true, mustChangePassword: true,
    criadoEm: new Date().toISOString(), lang: ['pt-BR', 'en', 'es'].includes(lang) ? lang : undefined,
  };
  klass.students.push(st);
  aplicaCursos(db, school, klass, st, cursos);
  const meus = CAT.cursosDoAluno(db, school, klass, st);
  st.enrolledModule = meus[0] || disponiveis[0];
  let credResp = null;
  if (resp) {
    st.resp = { ...resp };
    if (acessoResp) { const sr = senhaProvisoria(); st.resp.username = novoLogin(school, resp.nome, '.resp'); st.resp.passwordHash = hash(sr); st.resp.mustChangePassword = true; credResp = { usuario: st.resp.username, senha: sr }; }
  }
  return { st, senha, credResp };
}

// ---------- GET /api/secretaria — tudo que a secretaria precisa numa tela ----------
router.get('/', async (req, res) => {
  const db = req.db, sc = req.school, lang = req.lang;
  const esc = CAT.modulosDaEscola(db, sc);
  const ins = sc.inscricao || {};
  res.json({
    escola: { nome: sc.name, slug: sc.slug },
    cursos: esc.map((m) => ({ id: m, nome: nomeCurso(m, lang) })),
    professores: sc.users.filter((u) => u.role === 'professor' && u.active !== false).map((u) => ({ id: u.id, nome: u.name || u.username })),
    turmas: sc.classes.map((c) => ({ id: c.id, nome: c.name, alunos: c.students.length, cursos: CAT.cursosDaTurma(db, sc, c), professores: Array.isArray(c.professores) ? c.professores : [] })),
    estudantes: todosAlunos(sc).map(({ s, c }) => alunoPublico(db, sc, s, c, lang)).sort((a, b) => a.nome.localeCompare(b.nome)),
    inscricao: { ativo: !!ins.ativo, codigo: ins.codigo || null, turmaId: ins.turmaId || null },
    pendentes: (sc.inscricoes || []).filter((i) => i.status === 'pendente').length,
  });
});

// ---------- POST /api/secretaria/matriculas ----------
router.post('/matriculas', async (req, res) => {
  const b = req.body || {}, db = req.db, sc = req.school;
  const nome = txt(b.nome, 120);
  if (!nome) return res.status(400).json({ error: 'Informe o nome do estudante' });
  const klass = sc.classes.find((c) => c.id === Number(b.turmaId));
  if (!klass) return res.status(400).json({ error: 'Escolha a turma' });
  if (todosAlunos(sc).length >= 5000) return res.status(400).json({ error: 'Limite de estudantes da escola atingido' });
  // sem cadastro duplicado: mesmo nome já matriculado na escola
  const igual = todosAlunos(sc).find(({ s }) => semAcento(s.name).replace(/\s+/g, ' ').trim() === semAcento(nome).replace(/\s+/g, ' ').trim());
  if (igual) return res.status(409).json({ error: `Já existe um estudante com este nome (usuário ${igual.s.username}, turma ${igual.c.name}). Se for outra pessoa, acrescente o sobrenome completo.` });
  try {
    const { st, senha, credResp } = criaAluno(db, sc, klass, { nome, resp: dadosResp(b.resp), cursos: cursosValidos(db, sc, b.cursos), acessoResp: !!b.acessoResp, lang: b.lang });
    await db.write();
    res.status(201).json({ estudante: alunoPublico(db, sc, st, klass, req.lang), acesso: { usuario: st.username, senha }, acessoResp: credResp, escola: { nome: sc.name } });
  } catch (e) { res.status(e.status || 500).json({ error: e.message }); }
});

// ---------- estudante: cursos, turma, nova senha, responsável ----------
router.put('/estudantes/:id/cursos', async (req, res) => {
  const x = achaAluno(req.school, req.params.id); if (!x) return res.status(404).json({ error: 'Estudante não encontrado' });
  const lista = cursosValidos(req.db, req.school, (req.body || {}).cursos);
  if (!lista) return res.status(400).json({ error: 'Dados inválidos' });
  aplicaCursos(req.db, req.school, x.c, x.s, lista);
  const meus = CAT.cursosDoAluno(req.db, req.school, x.c, x.s);
  if (meus.length && !meus.includes(x.s.enrolledModule) && !((x.s.assessments || {})[x.s.enrolledModule] || {}).passed) x.s.enrolledModule = meus[0];
  await req.db.write();
  res.json({ estudante: alunoPublico(req.db, req.school, x.s, x.c, req.lang) });
});
router.put('/estudantes/:id/turma', async (req, res) => {
  const x = achaAluno(req.school, req.params.id); if (!x) return res.status(404).json({ error: 'Estudante não encontrado' });
  const nova = req.school.classes.find((c) => c.id === Number((req.body || {}).turmaId));
  if (!nova) return res.status(400).json({ error: 'Escolha a turma' });
  if (nova.id !== x.c.id) { x.c.students = x.c.students.filter((s) => s.id !== x.s.id); nova.students.push(x.s); }
  await req.db.write();
  res.json({ estudante: alunoPublico(req.db, req.school, x.s, nova, req.lang) });
});
router.post('/estudantes/:id/nova-senha', async (req, res) => {
  const x = achaAluno(req.school, req.params.id); if (!x) return res.status(404).json({ error: 'Estudante não encontrado' });
  const quem = (req.body || {}).quem === 'resp' ? 'resp' : 'aluno';
  const senha = senhaProvisoria();
  if (quem === 'resp') {
    if (!x.s.resp) return res.status(400).json({ error: 'Cadastre o responsável primeiro' });
    if (!x.s.resp.username) x.s.resp.username = novoLogin(req.school, x.s.resp.nome, '.resp');
    x.s.resp.passwordHash = hash(senha); x.s.resp.mustChangePassword = true;
    await req.db.write();
    return res.json({ acesso: { usuario: x.s.resp.username, senha, nome: x.s.resp.nome } });
  }
  x.s.passwordHash = hash(senha); x.s.mustChangePassword = true;
  await req.db.write();
  res.json({ acesso: { usuario: x.s.username, senha, nome: x.s.name } });
});
// PUT /api/secretaria/estudantes/:id { nome?, usuario? } — corrige nome e login do estudante
router.put('/estudantes/:id', async (req, res) => {
  const x = achaAluno(req.school, req.params.id); if (!x) return res.status(404).json({ error: 'Estudante não encontrado' });
  const b = req.body || {};
  if (b.nome !== undefined) { const n = txt(b.nome, 120); if (!n) return res.status(400).json({ error: 'Informe o nome do estudante' }); x.s.name = n; }
  if (b.usuario !== undefined) {
    const u = txt(b.usuario, 40).toLowerCase();
    if (!/^[a-z0-9._-]{3,40}$/.test(u)) return res.status(400).json({ error: 'O usuário deve ter de 3 a 40 caracteres: letras, números, ponto, hífen ou sublinhado (sem espaços)' });
    const usados = loginsUsados(req.school); usados.delete(String(x.s.username).toLowerCase());
    if (usados.has(u)) return res.status(409).json({ error: 'Já existe outro login igual nesta escola' });
    x.s.username = u;
  }
  await req.db.write();
  res.json({ estudante: alunoPublico(req.db, req.school, x.s, x.c, req.lang) });
});
// DELETE /api/secretaria/estudantes/:id — cancela a matrícula (apaga também as conversas dele e do responsável)
router.delete('/estudantes/:id', async (req, res) => {
  const x = achaAluno(req.school, req.params.id); if (!x) return res.status(404).json({ error: 'Estudante não encontrado' });
  x.c.students = x.c.students.filter((s) => s.id !== x.s.id);
  if (Array.isArray(req.db.data.conversas)) req.db.data.conversas = req.db.data.conversas.filter((c) => !(c.schoolId === req.school.id && (c.chave === 'aluno:' + x.s.id || c.chave === 'resp:' + x.s.id)));
  await req.db.write();
  res.json({ ok: true });
});
// DELETE /api/secretaria/turmas/:id — só turma vazia
router.delete('/turmas/:id', async (req, res) => {
  const k = req.school.classes.find((c) => c.id === Number(req.params.id));
  if (!k) return res.status(404).json({ error: 'Turma não encontrada' });
  if (k.students.length) return res.status(400).json({ error: 'A turma ainda tem estudantes. Mude-os de turma antes de excluir.' });
  req.school.classes = req.school.classes.filter((c) => c.id !== k.id);
  if (Array.isArray(req.db.data.conversas)) req.db.data.conversas = req.db.data.conversas.filter((c) => !(c.schoolId === req.school.id && c.chave === 'turma:' + k.id));
  await req.db.write();
  res.json({ ok: true });
});
router.put('/estudantes/:id/responsavel', async (req, res) => {
  const x = achaAluno(req.school, req.params.id); if (!x) return res.status(404).json({ error: 'Estudante não encontrado' });
  const r = dadosResp(req.body || {});
  if (!r) return res.status(400).json({ error: 'Informe o nome do responsável' });
  x.s.resp = { ...(x.s.resp || {}), ...r };
  await req.db.write();
  res.json({ estudante: alunoPublico(req.db, req.school, x.s, x.c, req.lang) });
});

// ---------- turma: cursos e professores ----------
router.put('/turmas/:id', async (req, res) => {
  const klass = req.school.classes.find((c) => c.id === Number(req.params.id));
  if (!klass) return res.status(404).json({ error: 'Turma não encontrada' });
  const b = req.body || {};
  if (b.cursos !== undefined) { const l = cursosValidos(req.db, req.school, b.cursos); if (!l) return res.status(400).json({ error: 'Dados inválidos' }); klass.modules = l; }
  if (b.professores !== undefined) {
    if (!Array.isArray(b.professores)) return res.status(400).json({ error: 'Dados inválidos' });
    const ids = new Set(req.school.users.filter((u) => u.role === 'professor').map((u) => u.id));
    klass.professores = b.professores.map(Number).filter((i) => ids.has(i));
  }
  if (b.nome !== undefined) { const n = txt(b.nome, 100); if (n) klass.name = n; }
  await req.db.write();
  res.json({ turma: { id: klass.id, nome: klass.name, cursos: CAT.cursosDaTurma(req.db, req.school, klass), professores: klass.professores || [] } });
});
router.post('/turmas', async (req, res) => {
  const nome = txt((req.body || {}).nome, 100);
  if (!nome) return res.status(400).json({ error: 'Nome da turma é obrigatório' });
  const klass = { id: nextId(req.db, 'classId'), name: nome, students: [] };
  req.school.classes.push(klass);
  await req.db.write();
  res.status(201).json({ turma: { id: klass.id, nome: klass.name } });
});

// ---------- link de inscrição ----------
const novoCodigo = () => crypto.randomBytes(8).toString('base64url').replace(/[^a-zA-Z0-9]/g, '').slice(0, 10);
router.put('/inscricao', async (req, res) => {
  const b = req.body || {}, sc = req.school;
  sc.inscricao = sc.inscricao || {};
  if (b.ativo !== undefined) sc.inscricao.ativo = !!b.ativo;
  if (b.turmaId !== undefined) sc.inscricao.turmaId = sc.classes.some((c) => c.id === Number(b.turmaId)) ? Number(b.turmaId) : null;
  if (!sc.inscricao.codigo || b.novoCodigo) sc.inscricao.codigo = novoCodigo();
  await req.db.write();
  res.json({ inscricao: { ativo: !!sc.inscricao.ativo, codigo: sc.inscricao.codigo, turmaId: sc.inscricao.turmaId || null } });
});
router.get('/inscricoes', async (req, res) => {
  const l = (req.school.inscricoes || []).slice().reverse().slice(0, 300);
  res.json({ inscricoes: l });
});
router.post('/inscricoes/:id/aprovar', async (req, res) => {
  const sc = req.school, db = req.db;
  const ins = (sc.inscricoes || []).find((i) => i.id === Number(req.params.id) && i.status === 'pendente');
  if (!ins) return res.status(404).json({ error: 'Inscrição não encontrada' });
  const klass = sc.classes.find((c) => c.id === Number((req.body || {}).turmaId || ins.turmaId));
  if (!klass) return res.status(400).json({ error: 'Escolha a turma' });
  const igual = todosAlunos(sc).find(({ s }) => semAcento(s.name).replace(/\s+/g, ' ').trim() === semAcento(ins.nome).replace(/\s+/g, ' ').trim());
  if (igual) return res.status(409).json({ error: `Este estudante já está matriculado (usuário ${igual.s.username}, turma ${igual.c.name}). Recuse este pedido para não duplicar.` });
  try {
    const { st, senha, credResp } = criaAluno(db, sc, klass, { nome: ins.nome, resp: ins.resp, cursos: cursosValidos(db, sc, (req.body || {}).cursos), acessoResp: !!(req.body || {}).acessoResp, lang: ins.lang });
    ins.status = 'aprovada'; ins.decididoEm = new Date().toISOString(); ins.decididoPor = req.user.username; ins.estudanteId = st.id;
    await db.write();
    res.json({ estudante: alunoPublico(db, sc, st, klass, req.lang), acesso: { usuario: st.username, senha }, acessoResp: credResp, contato: ins.resp || null, escola: { nome: sc.name } });
  } catch (e) { res.status(e.status || 500).json({ error: e.message }); }
});
router.post('/inscricoes/:id/recusar', async (req, res) => {
  const ins = (req.school.inscricoes || []).find((i) => i.id === Number(req.params.id) && i.status === 'pendente');
  if (!ins) return res.status(404).json({ error: 'Inscrição não encontrada' });
  ins.status = 'recusada'; ins.decididoEm = new Date().toISOString(); ins.decididoPor = req.user.username;
  await req.db.write();
  res.json({ ok: true });
});

// ---------- rotas públicas do link de inscrição (/api/inscricao/:codigo) ----------
const publico = express.Router();
const TENTATIVAS = new Map(); // limite simples por IP: 8 pedidos por hora
function excesso(req) {
  const ip = req.ip || 'x', agora = Date.now(), l = (TENTATIVAS.get(ip) || []).filter((t) => agora - t < 3600000);
  l.push(agora); TENTATIVAS.set(ip, l);
  if (TENTATIVAS.size > 5000) TENTATIVAS.clear();
  return l.length > 8;
}
async function escolaDoCodigo(codigo) {
  const db = await require('./db').getDb();
  const c = String(codigo || '');
  const sc = c.length >= 8 ? db.data.schools.find((s) => s.inscricao && s.inscricao.ativo && s.inscricao.codigo === c && s.active !== false) : null;
  return { db, sc };
}
publico.get('/:codigo', async (req, res) => {
  const { sc } = await escolaDoCodigo(req.params.codigo);
  if (!sc) return res.status(404).json({ error: 'Link de inscrição inválido ou desativado' });
  res.json({ escola: { nome: sc.name, cidade: sc.city || '', estado: sc.state || '', logo: sc.logoDataUrl || null }, turmas: sc.classes.map((c) => ({ id: c.id, nome: c.name })), turmaId: sc.inscricao.turmaId || null });
});
publico.post('/:codigo', async (req, res) => {
  if (excesso(req)) return res.status(429).json({ error: 'Muitos pedidos. Tente de novo mais tarde.' });
  const { db, sc } = await escolaDoCodigo(req.params.codigo);
  if (!sc) return res.status(404).json({ error: 'Link de inscrição inválido ou desativado' });
  const b = req.body || {};
  const nome = txt(b.nome, 120), resp = dadosResp(b.resp);
  if (!nome) return res.status(400).json({ error: 'Informe o nome do estudante' });
  if (!resp || (!resp.telefone && !resp.email)) return res.status(400).json({ error: 'Informe o responsável e um telefone ou e-mail para contato' });
  if (!b.aceite) return res.status(400).json({ error: 'É preciso concordar com o uso dos dados para a matrícula' });
  sc.inscricoes = sc.inscricoes || [];
  if (sc.inscricoes.filter((i) => i.status === 'pendente').length >= 500) return res.status(400).json({ error: 'A escola está com muitos pedidos pendentes. Tente mais tarde.' });
  const turmaId = sc.classes.some((c) => c.id === Number(b.turmaId)) ? Number(b.turmaId) : (sc.inscricao.turmaId || null);
  sc.inscricoes.push({
    id: sc.inscricoes.reduce((m, i) => Math.max(m, i.id), 0) + 1, nome, idade: Math.max(0, Math.min(120, parseInt(b.idade, 10) || 0)) || null,
    resp, turmaId, obs: txt(b.obs, 500), lang: ['pt-BR', 'en', 'es'].includes(b.lang) ? b.lang : null,
    status: 'pendente', criadoEm: new Date().toISOString(),
  });
  if (sc.inscricoes.length > 2000) sc.inscricoes.splice(0, sc.inscricoes.length - 2000);
  await db.write();
  res.status(201).json({ ok: true });
});

module.exports = { router, publico, senhaProvisoria, achaAluno };
