// Fluxos principais (modo de desenvolvimento, com as escolas de demonstração).
'use strict';
const { prepara } = require('./ajuda');
const dir = prepara();
const { test, before } = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const { seedIfEmpty } = require('../db');
const { createApp } = require('../server');
let app;
before(async () => { await seedIfEmpty(); app = createApp(); });

const loginEscola = async (u = 'admin', p = 'demo1234') => (await request(app).post('/api/auth/login').send({ schoolSlug: 'colegio-atlas', username: u, password: p })).body;

test('saúde e lista de escolas', async () => {
  assert.equal((await request(app).get('/api/health')).body.status, 'ok');
  const r = await request(app).get('/api/auth/schools');
  assert.equal(r.body.schools.length, 2);
});

test('mensagens de erro nos 3 idiomas, com código', async () => {
  const pt = await request(app).post('/api/auth/login').send({ schoolSlug: 'colegio-atlas', username: 'x', password: 'y' });
  assert.equal(pt.status, 401); assert.equal(pt.body.error, 'Usuário ou senha inválidos'); assert.equal(pt.body.code, 'invalid_credentials');
  const en = await request(app).post('/api/auth/login').set('X-Lang', 'en').send({ schoolSlug: 'colegio-atlas', username: 'x', password: 'y' });
  assert.equal(en.body.error, 'Invalid username or password');
  const es = await request(app).post('/api/auth/login').set('X-Lang', 'es').send({ schoolSlug: 'colegio-atlas', username: 'x', password: 'y' });
  assert.equal(es.body.error, 'Usuario o contraseña no válidos');
  const nf = await request(app).get('/api/nada').set('X-Lang', 'en');
  assert.equal(nf.status, 404); assert.equal(nf.body.code, 'route_not_found');
  const bad = await request(app).post('/api/auth/login').set('Content-Type', 'application/json').send('{quebrado');
  assert.equal(bad.status, 400); assert.equal(bad.body.code, 'invalid_input');
});

test('escola: turma, estudante, aula em ordem, avaliação e avanço de módulo', async () => {
  const { token } = await loginEscola();
  const A = (r) => r.set('Authorization', 'Bearer ' + token);
  const turma = (await A(request(app).post('/api/classes')).send({ name: 'Turma A' })).body.class;
  assert.ok(turma.id);
  const st = await A(request(app).post(`/api/classes/${turma.id}/students`)).send({ name: 'Ana', username: 'ana', password: 'abc123' });
  assert.equal(st.status, 201);
  const pub = await A(request(app).post(`/api/classes/${turma.id}/students`)).send({ name: 'Bia', username: 'bia', password: 'demo1234' });
  assert.equal(pub.body.code, 'password_public');
  const dup = await A(request(app).post(`/api/classes/${turma.id}/students`)).send({ name: 'Ana 2', username: 'ana', password: 'abc123' });
  assert.equal(dup.status, 409);
  // estudante
  const sl = (await request(app).post('/api/students/login').send({ schoolSlug: 'colegio-atlas', username: 'ana', password: 'abc123' })).body;
  assert.ok(sl.token); assert.equal(sl.mustChangePassword, false);
  const S = (r) => r.set('Authorization', 'Bearer ' + sl.token);
  assert.equal((await S(request(app).post('/api/students/lessons/m1-l2/complete'))).status, 403); // não pula aula
  for (const k of ['m1-l1', 'm1-l2', 'm1-l3', 'm1-l4', 'm1-l5']) assert.equal((await S(request(app).post(`/api/students/lessons/${k}/complete`))).status, 200);
  const q = (await S(request(app).get('/api/students/assessment/m1')).set('X-Lang', 'en')).body;
  assert.equal(q.questions.length, 4); assert.equal(q.title, 'Assessment — AI Explorer'); assert.ok(!('correct' in q.questions[0]));
  const { QUIZZES } = require('../quiz-data');
  const r = (await S(request(app).post('/api/students/assessment/m1/submit')).send({ answers: QUIZZES.m1.questions.map((x) => x.correct) })).body;
  assert.equal(r.passed, true); assert.equal(r.nextModule, 'm2');
  // dúvida do estudante: resposta da EVO IA no idioma pedido
  const tk = await S(request(app).post('/api/students/tickets')).set('X-Lang', 'es').send({ subject: 'Ayuda', message: 'olvidé mi contraseña' });
  assert.equal(tk.status, 201); assert.match(tk.body.ticket.aiReply, /contraseña/); assert.match(tk.body.ticket.professorAckMessage, /Revisaré/);
  // o estudante troca a própria senha
  assert.equal((await S(request(app).put('/api/students/change-password')).send({ currentPassword: 'abc123', newPassword: 'nova456' })).status, 200);
  assert.equal((await request(app).post('/api/students/login').send({ schoolSlug: 'colegio-atlas', username: 'ana', password: 'nova456' })).status, 200);
});

test('isolamento: uma escola não vê a turma da outra', async () => {
  const a = await loginEscola();
  const t = (await request(app).post('/api/classes').set('Authorization', 'Bearer ' + a.token).send({ name: 'Secreta' })).body.class;
  const b = (await request(app).post('/api/auth/login').send({ schoolSlug: 'instituto-nova-era', username: 'professor.demo', password: 'demo1234' })).body;
  const r = await request(app).get(`/api/classes/${t.id}/students`).set('Authorization', 'Bearer ' + b.token);
  assert.equal(r.status, 404);
});

test('limite de tentativas no login', async () => {
  let ultimo;
  for (let i = 0; i < 9; i++) ultimo = await request(app).post('/api/auth/login').send({ schoolSlug: 'colegio-atlas', username: 'alvo', password: 'errada' + i });
  assert.equal(ultimo.status, 429); assert.equal(ultimo.body.code, 'too_many_attempts');
});

test('dono: cria escola com senha provisória; a direção troca no 1º acesso', async () => {
  const o = (await request(app).post('/api/owner/login').send({ username: 'owner.master', password: 'trocar-esta-senha-2026' })).body;
  assert.ok(o.token);
  const O = (r) => r.set('Authorization', 'Bearer ' + o.token);
  assert.equal((await O(request(app).post('/api/owner/schools')).send({ schoolName: 'Orlando Academy', city: 'Orlando', state: 'FL', adminName: 'Diretora', adminUsername: 'diretora', adminPassword: '123' })).body.code, 'password_weak');
  const c = await O(request(app).post('/api/owner/schools')).send({ schoolName: 'Orlando Academy', city: 'Orlando', state: 'FL', zip: '32801', lang: 'en', adminName: 'Diretora', adminUsername: 'diretora', adminPassword: 'Provisoria2027' });
  assert.equal(c.status, 201);
  const l = (await request(app).post('/api/auth/login').send({ schoolSlug: c.body.school.slug, username: 'diretora', password: 'Provisoria2027' })).body;
  assert.equal(l.mustChangePassword, true);
  assert.equal((await request(app).get('/api/classes').set('Authorization', 'Bearer ' + l.token)).body.code, 'must_change_password');
  assert.equal((await request(app).put('/api/auth/change-password').set('Authorization', 'Bearer ' + l.token).send({ currentPassword: 'Provisoria2027', newPassword: 'MinhaSenha2027' })).status, 200);
  assert.equal((await request(app).get('/api/classes').set('Authorization', 'Bearer ' + l.token)).status, 200);
  // dados da escola nos EUA
  const b = await request(app).put('/api/schools/branding').set('Authorization', 'Bearer ' + l.token).send({ taxId: '12-3456789', zip: '32801', phone: '(407) 555-0100', lang: 'es' });
  assert.equal(b.body.school.taxId, '12-3456789'); assert.equal(b.body.school.lang, 'es');
  // backup e status
  const bk = await O(request(app).get('/api/owner/backup'));
  assert.equal(bk.status, 200); assert.ok(JSON.parse(bk.text).schools.length >= 3);
  const st = (await O(request(app).get('/api/owner/status'))).body;
  assert.equal(st.persistent, true); assert.ok(st.backups >= 1);
  // escola suspensa: quem já está logado também perde o acesso
  const id = (await O(request(app).get('/api/owner/schools'))).body.schools.find((s) => s.name === 'Orlando Academy').id;
  await O(request(app).put(`/api/owner/schools/${id}/status`)).send({ active: false });
  assert.equal((await request(app).get('/api/classes').set('Authorization', 'Bearer ' + l.token)).body.code, 'school_suspended');
});

test('token adulterado não passa', async () => {
  const { token } = await loginEscola();
  const [p, s] = token.split('.');
  const falso = Buffer.from(JSON.stringify({ schoolId: 1, userId: 2, exp: Date.now() + 1e9 })).toString('base64url') + '.' + s;
  assert.equal((await request(app).get('/api/classes').set('Authorization', 'Bearer ' + falso)).status, 401);
  assert.ok(p);
});

test('perfil do estudante, pagamento, certificado e capa da trilha', async () => {
  const { token } = await loginEscola();
  const A = (r) => r.set('Authorization', 'Bearer ' + token);
  const turma = (await A(request(app).post('/api/classes')).send({ name: 'Turma C' })).body.class;
  const s = (await A(request(app).post(`/api/classes/${turma.id}/students`)).send({ name: 'Caio', username: 'caio', password: 'abc123', enrolledModule: 'm6' })).body.student;
  const p = (await A(request(app).get(`/api/classes/${turma.id}/students/${s.id}`))).body;
  assert.equal(p.student.assessments.length, 6); assert.equal(p.student.certificateEligible, false); assert.equal(p.className, 'Turma C');
  assert.equal((await A(request(app).put(`/api/classes/${turma.id}/students/${s.id}`)).send({ paymentStatus: 'atrasado' })).body.student.paymentStatus, 'atrasado');
  assert.equal((await A(request(app).put(`/api/classes/${turma.id}/students/${s.id}`)).send({ paymentStatus: 'xx' })).status, 400);
  assert.equal((await A(request(app).post(`/api/classes/${turma.id}/students/${s.id}/issue-certificate`))).body.code, 'not_eligible');
  // simula todas as avaliações aprovadas
  const { getDb } = require('../db'); const db = await getDb();
  const st = db.data.schools[0].classes.find((c) => c.id === turma.id).students[0];
  st.assessments = Object.fromEntries(['m1', 'm2', 'm3', 'm4', 'm5', 'm6'].map((m) => [m, { passed: true, score: 100 }]));
  const c = (await A(request(app).post(`/api/classes/${turma.id}/students/${s.id}/issue-certificate`))).body;
  assert.ok(c.student.certificateIssuedAt);
  const lista = (await A(request(app).get(`/api/classes/${turma.id}/students`))).body.students;
  assert.ok(lista[0].certificateIssuedAt); assert.equal(lista[0].paymentStatus, 'atrasado');
  const cv = await A(request(app).put('/api/schools/course-cover')).send({ title: 'Trilha de IA', desc: 'x', tag: 'IA', color: '#0f8a8c' });
  assert.equal(cv.body.courseCover.title, 'Trilha de IA');
  assert.equal((await A(request(app).get('/api/schools/me'))).body.school.courseCover.color, '#0f8a8c');
});
