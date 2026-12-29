// Regras pedagógicas: checkpoint por aula, 3 tentativas com perguntas diferentes, melhor nota, reforço, prova do módulo, média e certificado.
'use strict';
const { prepara } = require('./ajuda');
prepara();
const { test, before } = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const { seedIfEmpty } = require('../db');
const { createApp } = require('../server');
const AV = require('../avaliacao');
let app, tk;
const S = (r) => r.set('Authorization', 'Bearer ' + tk);
// responde certo (ou errado de propósito) usando o banco: a opção certa é a que tem o texto da opção 0
function respostas(t, acertar, lang = 'pt-BR') {
  const LI = { 'pt-BR': 0, en: 1, es: 2 }[lang];
  return t.perguntas.map((p, i) => {
    const b = Object.values(AV.BANCO).find((x) => x.q[LI] === p.q);
    const certa = p.opcoes.indexOf(b.o[0][LI]);
    return (typeof acertar === 'function' ? acertar(i) : acertar) ? certa : (certa + 1) % 3;
  });
}
let ADM;
before(async () => {
  await seedIfEmpty(); app = createApp();
  const adm = (await request(app).post('/api/auth/login').send({ schoolSlug: 'colegio-atlas', username: 'admin', password: 'demo1234' })).body.token;
  const A = (r) => r.set('Authorization', 'Bearer ' + adm); ADM = A;
  const turma = (await A(request(app).post('/api/classes')).send({ name: 'T' })).body.class;
  await A(request(app).post(`/api/classes/${turma.id}/students`)).send({ name: 'Bia', username: 'bia', password: 'bia12345' });
  tk = (await request(app).post('/api/students/login').send({ schoolSlug: 'colegio-atlas', username: 'bia', password: 'bia12345' })).body.token;
});

test('aula 2 só abre depois do checkpoint da aula 1', async () => {
  assert.equal((await S(request(app).get('/api/students/aula/m1-l2/checkpoint'))).status, 403);
  const t = (await S(request(app).get('/api/students/aula/m1-l1/checkpoint'))).body;
  assert.equal(t.perguntas.length, 4); assert.equal(t.minima, 70);
  assert.ok(t.perguntas.every((p) => p.opcoes.length === 3));
});

test('3 tentativas com perguntas diferentes da anterior, vale a melhor nota, correção comentada, reforço', async () => {
  const usados = [];
  let t = (await S(request(app).get('/api/students/aula/m1-l1/checkpoint'))).body; // reaproveita a pendente nova
  for (let n = 0; n < 3; n++) {
    if (n > 0) t = (await S(request(app).get('/api/students/aula/m1-l1/checkpoint'))).body;
    const qs = t.perguntas.map((p) => p.q);
    if (usados.length) assert.ok(qs.every((q) => !usados[usados.length - 1].includes(q)), 'perguntas diferentes da tentativa anterior');
    usados.push(qs);
    const r = (await S(request(app).post('/api/students/aula/m1-l1/checkpoint')).send({ respostas: respostas(t, (i) => n === 1 && i < 2) })).body;
    assert.equal(r.correcao.length, 4);
    assert.ok(r.correcao.some((c) => !c.acertou && c.explicacao && c.canal));
    if (n === 1) assert.equal(r.nota, 50);
    if (n === 2) { assert.equal(r.melhor, 50); assert.equal(r.reforco, true); assert.equal(r.aprovado, false); }
  }
  // sem rever, não tenta de novo
  const bloq = await S(request(app).get('/api/students/aula/m1-l1/checkpoint'));
  assert.equal(bloq.status, 403); assert.equal(bloq.body.code, 'reforco');
  // reviu a aula num canal → libera novo ciclo
  const c = (await S(request(app).post('/api/students/aula/m1-l1/canal')).send({ canal: 'audio' })).body;
  assert.equal(c.novasTentativas, true);
  t = (await S(request(app).get('/api/students/aula/m1-l1/checkpoint'))).body;
  const r = (await S(request(app).post('/api/students/aula/m1-l1/checkpoint')).send({ respostas: respostas(t, true) })).body;
  assert.equal(r.aprovado, true); assert.equal(r.melhor, 100);
  // escola avisada no mapa de dúvidas
  const adm = (await request(app).post('/api/auth/login').send({ schoolSlug: 'colegio-atlas', username: 'admin', password: 'demo1234' })).body.token;
  const mapa = (await request(app).get('/api/reports/duvidas').set('Authorization', 'Bearer ' + adm)).body;
  assert.ok(mapa.perguntas.length > 0); assert.equal(mapa.aulas[0].aula, 'm1-l1');
});

test('prova do módulo só depois de todas as aulas; aprovado avança de módulo; boletim e medalhas', async () => {
  assert.equal((await S(request(app).get('/api/students/prova/m1'))).status, 403);
  for (const a of ['m1-l2', 'm1-l3', 'm1-l4', 'm1-l5']) {
    const t = (await S(request(app).get(`/api/students/aula/${a}/checkpoint`)).set('X-Lang', 'en')).body;
    const r = (await S(request(app).post(`/api/students/aula/${a}/checkpoint`)).set('X-Lang', 'en').send({ respostas: respostas(t, true, 'en') })).body;
    assert.equal(r.aprovado, true);
  }
  const p = (await S(request(app).get('/api/students/prova/m1'))).body;
  assert.equal(p.perguntas.length, 10);
  const r = (await S(request(app).post('/api/students/prova/m1')).send({ respostas: respostas(p, (i) => i < 8) })).body;
  assert.equal(r.nota, 80); assert.equal(r.aprovado, true); assert.equal(r.avancou, 'm2');
  const b = (await S(request(app).get('/api/students/boletim'))).body.boletim;
  // média ponderada: checkpoints 100 x5 (peso 1) + prova 80 (peso 2) = 660/7 ≈ 94
  assert.equal(b.media, 94); assert.equal(b.conceito, 'A');
  assert.ok(b.medalhas.includes('nota-maxima')); assert.ok(b.medalhas.includes('modulo-m1')); assert.ok(b.medalhas.includes('persistente'));
  assert.equal(b.elegivel, false); // ainda faltam os outros módulos
});

test('certificado: com todos os módulos liberados aprovados, emite código conferível em público', async () => {
  // a escola deixa só o m1 ligado → a trilha da escola fica completa com a prova do m1
  const db = await require('../db').getDb();
  const sc = db.data.schools.find((s) => s.slug === 'colegio-atlas'); sc.enabledCourses = ['ia-m1']; await db.write();
  // regra: sem o projeto do curso aprovado pelo professor, ainda não sai certificado
  const b0 = (await S(request(app).get('/api/students/boletim'))).body.boletim;
  assert.equal(b0.elegivel, false); assert.equal(b0.modulos.find((m) => m.id === 'm1').notaOk, true); assert.equal(b0.certificado, null);
  assert.equal((await S(request(app).get('/api/students/certificado/m1'))).status, 400);
  assert.equal((await S(request(app).post('/api/students/projetos/m1')).send({ texto: 'Meu robô ajudante rega as plantas da escola.' })).status, 201);
  const st = sc.classes.flatMap((k) => k.students).find((x) => x.username === 'bia');
  const ap = (await ADM(request(app).post('/api/projetos/' + st.id + '/m1/avaliar')).send({ status: 'aprovado', texto: 'Muito bem!' })).body;
  assert.equal(ap.projeto.status, 'aprovado'); assert.equal(ap.certificado.curso, 'm1'); // o certificado sai na hora da aprovação
  const b = (await S(request(app).get('/api/students/boletim'))).body.boletim;
  assert.equal(b.elegivel, true); assert.match(b.certificado.codigo, /^[0-9A-F]{5}-[0-9A-F]{5}$/);
  const v = (await request(app).get('/api/certificados/' + b.certificado.codigo)).body;
  assert.equal(v.valido, true); assert.equal(v.nome, 'Bia'); assert.equal(v.conceito, 'A');
  assert.equal((await request(app).get('/api/certificados/AAAAA-BBBBB')).status, 404);
});

test('certificado por curso: IA Explorer concluído gera diploma próprio com código', async () => {
  const b = (await S(request(app).get('/api/students/boletim'))).body.boletim;
  const m1 = b.modulos.find((m) => m.id === 'm1');
  assert.equal(m1.elegivel, true); assert.equal(m1.media, 94); assert.match(m1.certificado.codigo, /^[0-9A-F]{5}-[0-9A-F]{5}$/);
  const v = (await request(app).get('/api/certificados/' + m1.certificado.codigo)).body;
  assert.match(v.curso, /IA Explorer/);
});

test('certificado completo do curso: registro, período, destaques e verificação pública', async () => {
  const r = await S(request(app).get('/api/students/certificado/m1'));
  assert.equal(r.status, 200, JSON.stringify(r.body));
  const c = r.body.certificado;
  assert.match(c.codigo, /^[0-9A-F]{5}-[0-9A-F]{5}$/); assert.match(c.registro.numero, /^\d{6}$/); assert.match(c.registro.livro, /^EA-\d{4}$/);
  assert.equal(c.media, 94); assert.equal(c.conceito, 'A'); assert.equal(c.aulas.length, 5); assert.ok(c.prova.melhor >= 70);
  assert.ok(c.aluno.matricula.startsWith('EA-')); assert.ok(c.inicio <= c.conclusao);
  assert.equal(c.destaques.avaliacoes, 6); assert.ok(Array.isArray(c.destaques.canais));
  // o número de registro não muda quando o certificado é aberto de novo
  const c2 = (await S(request(app).get('/api/students/certificado/m1'))).body.certificado;
  assert.deepEqual(c2.registro, c.registro);
  const v = (await request(app).get('/api/certificados/' + c.codigo)).body;
  assert.deepEqual(v.registro, c.registro);
  // curso ainda não concluído não gera certificado
  assert.equal((await S(request(app).get('/api/students/certificado/m2'))).status, 400);
});
