// Cursos como produtos (dono libera por escola; escola liga/desliga) e equipe cuidada pelo master da escola.
'use strict';
const { prepara } = require('./ajuda');
prepara();
const { test, before } = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const { seedIfEmpty } = require('../db');
const { createApp } = require('../server');
let app, dono;
before(async () => {
  await seedIfEmpty(); app = createApp();
  dono = (await request(app).post('/api/owner/login').send({ username: 'owner.master', password: 'trocar-esta-senha-2026' })).body.token;
});
const D = (r) => r.set('Authorization', 'Bearer ' + dono);

test('dono cadastra escola só com 2 cursos, cria curso novo e dá nível master', async () => {
  const cat = (await D(request(app).get('/api/owner/catalog'))).body.courses;
  assert.equal(cat.length, 6); assert.ok(cat.every((c) => c.ready));
  const r = await D(request(app).post('/api/owner/schools')).send({ schoolName: 'Sunrise Academy', city: 'Orlando', state: 'FL', adminName: 'Maria Dona', adminUsername: 'maria.dona', adminPassword: 'Sunrise2027', licenses: ['ia-m1', 'ia-m3', 'nao-existe'] });
  assert.equal(r.status, 201); assert.deepEqual(r.body.school.licenses, ['ia-m1', 'ia-m3']);
  const id = r.body.school.id;
  // escola fica registrada na lista
  const lista = (await D(request(app).get('/api/owner/schools'))).body.schools;
  const s = lista.find((x) => x.id === id);
  assert.equal(s.totalCourses, 2); assert.deepEqual(s.masters, ['Maria Dona']);
  // curso novo (produto em preparação)
  const novo = await D(request(app).post('/api/owner/catalog')).send({ names: { 'pt-BR': 'Robótica Criativa', en: 'Creative Robotics', es: 'Robótica Creativa' }, icon: '🤖' });
  assert.equal(novo.status, 201); assert.equal(novo.body.course.ready, false);
  const en = (await D(request(app).get('/api/owner/catalog')).set('X-Lang', 'en')).body.courses.find((c) => c.id === novo.body.course.id);
  assert.equal(en.name, 'Creative Robotics');
  // segundo master criado pelo dono, e rebaixar o único master ativo é bloqueado
  const det = (await D(request(app).get('/api/owner/schools/' + id))).body.school;
  const m1 = det.users[0];
  const bloq = await D(request(app).put(`/api/owner/schools/${id}/users/${m1.id}/role`)).send({ role: 'professor' });
  assert.equal(bloq.status, 400);
  const m2 = await D(request(app).post(`/api/owner/schools/${id}/users`)).send({ name: 'João Sócio', username: 'joao.socio', password: 'Socio2027x', role: 'admin' });
  assert.equal(m2.status, 201);
  // licenças: tira m3, coloca m2 → m2 chega ligado
  const lic = await D(request(app).put(`/api/owner/schools/${id}/licenses`)).send({ licenses: ['ia-m1', 'ia-m2', novo.body.course.id] });
  assert.deepEqual(lic.body.enabledCourses, ['ia-m1', 'ia-m2', novo.body.course.id]);
});

test('master da escola: troca senha, cria funcionário, libera senha, pausa acesso, liga/desliga curso', async () => {
  let r = await request(app).post('/api/auth/login').send({ schoolSlug: 'sunrise-academy', username: 'maria.dona', password: 'Sunrise2027' });
  assert.equal(r.body.mustChangePassword, true);
  let tk = r.body.token;
  await request(app).put('/api/auth/change-password').set('Authorization', 'Bearer ' + tk).send({ currentPassword: 'Sunrise2027', newPassword: 'MariaNova2027' });
  r = await request(app).post('/api/auth/login').send({ schoolSlug: 'sunrise-academy', username: 'maria.dona', password: 'MariaNova2027' });
  tk = r.body.token; assert.deepEqual(r.body.school.modules, ['m1', 'm2']);
  const M = (q) => q.set('Authorization', 'Bearer ' + tk);
  // cursos da escola
  const cs = (await M(request(app).get('/api/schools/courses'))).body;
  assert.equal(cs.courses.length, 3); assert.deepEqual(cs.modules, ['m1', 'm2']);
  assert.equal((await M(request(app).put('/api/schools/courses/ia-m5')).send({ enabled: true })).status, 403);
  const off = await M(request(app).put('/api/schools/courses/ia-m1')).send({ enabled: false });
  assert.deepEqual(off.body.modules, ['m2']);
  // turma: só aceita nível ligado
  const turma = (await M(request(app).post('/api/classes')).send({ name: 'Turma 1' })).body.class;
  assert.equal((await M(request(app).post(`/api/classes/${turma.id}/students`)).send({ name: 'Leo', username: 'leo', password: 'leo12345', enrolledModule: 'm1' })).status, 400);
  const st = await M(request(app).post(`/api/classes/${turma.id}/students`)).send({ name: 'Leo', username: 'leo', password: 'leo12345' });
  assert.equal(st.body.student.enrolledModule, 'm2');
  // equipe
  const f = await M(request(app).post('/api/schools/users')).send({ name: 'Paula Prof', username: 'paula', password: 'Paula2027', role: 'professor', permissions: { relatorios: false } });
  assert.equal(f.status, 201); assert.equal(f.body.user.permissions.relatorios, false); assert.equal(f.body.user.permissions.treinamento, true);
  assert.equal((await M(request(app).post('/api/schools/users')).send({ name: 'X', username: 'tem espaço', password: 'Abc12345' })).status, 400);
  const uid = f.body.user.id;
  assert.equal((await M(request(app).put(`/api/schools/users/${uid}/password`)).send({ password: 'Nova2027ab' })).status, 200);
  let lp = await request(app).post('/api/auth/login').send({ schoolSlug: 'sunrise-academy', username: 'paula', password: 'Nova2027ab' });
  assert.equal(lp.body.mustChangePassword, true);
  await M(request(app).put(`/api/schools/users/${uid}/active`)).send({ active: false });
  lp = await request(app).post('/api/auth/login').set('X-Lang', 'es').send({ schoolSlug: 'sunrise-academy', username: 'paula', password: 'Nova2027ab' });
  assert.equal(lp.status, 403); assert.equal(lp.body.code, 'user_paused');
  // master não mexe em outro master
  const users = (await M(request(app).get('/api/schools/users'))).body.users;
  const socio = users.find((u) => u.username === 'joao.socio');
  assert.equal((await M(request(app).put(`/api/schools/users/${socio.id}/active`)).send({ active: false })).status, 403);
  // progresso do TLT
  const t = await M(request(app).put('/api/auth/tlt')).send({ trail: 'master', done: ['boas-vindas', 'cursos'], score: 80 });
  assert.ok(t.body.tlt.master.certAt);
});

test('outra escola não enxerga nada desta (isolamento)', async () => {
  const r = await request(app).post('/api/auth/login').send({ schoolSlug: 'colegio-atlas', username: 'admin', password: 'demo1234' });
  const users = (await request(app).get('/api/schools/users').set('Authorization', 'Bearer ' + r.body.token)).body.users;
  assert.ok(!users.some((u) => u.username === 'paula'));
  assert.equal((await request(app).get('/api/schools/courses').set('Authorization', 'Bearer ' + r.body.token)).body.courses.length, 6);
});

test('estudante: nível não liberado aparece como não liberado', async () => {
  const r = await request(app).post('/api/students/login').send({ schoolSlug: 'sunrise-academy', username: 'leo', password: 'leo12345' });
  const me = (await request(app).get('/api/students/me').set('Authorization', 'Bearer ' + r.body.token)).body;
  const st = Object.fromEntries(me.modules.map((m) => [m.id, m.status]));
  assert.equal(st.m1, 'nao_liberado'); assert.equal(st.m2, 'atual'); assert.equal(st.m3, 'nao_liberado');
});

test('foto do perfil: dono, escola e estudante; bloqueia arquivo que não é imagem', async () => {
  const foto = 'data:image/jpeg;base64,' + Buffer.from('teste').toString('base64');
  assert.equal((await D(request(app).put('/api/owner/avatar')).send({ avatar: foto })).status, 200);
  assert.equal((await D(request(app).get('/api/owner/me'))).body.user.avatar, foto);
  assert.equal((await D(request(app).put('/api/owner/avatar')).send({ avatar: 'data:text/html;base64,PHNjcmlwdD4=' })).status, 400);
  const m = (await request(app).post('/api/auth/login').send({ schoolSlug: 'sunrise-academy', username: 'maria.dona', password: 'MariaNova2027' })).body;
  assert.equal((await request(app).put('/api/auth/avatar').set('Authorization', 'Bearer ' + m.token).send({ avatar: foto })).status, 200);
  const m2 = (await request(app).post('/api/auth/login').send({ schoolSlug: 'sunrise-academy', username: 'maria.dona', password: 'MariaNova2027' })).body;
  assert.equal(m2.user.avatar, foto);
  const st = (await request(app).post('/api/students/login').send({ schoolSlug: 'sunrise-academy', username: 'leo', password: 'leo12345' })).body;
  assert.equal((await request(app).put('/api/students/avatar').set('Authorization', 'Bearer ' + st.token).send({ avatar: null })).status, 200);
});

test('capa do curso: padrão, personalizada por idioma e volta ao padrão', async () => {
  let c = (await D(request(app).get('/api/owner/catalog'))).body.courses.find((x) => x.id === 'ia-m1');
  assert.equal(c.cover, 'assets/capas/ia-m1.webp?v=1');
  const png = 'data:image/png;base64,' + Buffer.from('fakepng').toString('base64');
  assert.equal((await D(request(app).put('/api/owner/catalog/ia-m1')).send({ covers: { en: png } })).status, 200);
  c = (await D(request(app).get('/api/owner/catalog')).set('X-Lang', 'en')).body.courses.find((x) => x.id === 'ia-m1');
  assert.match(c.cover, /^\/api\/capas\/ia-m1\?lang=en&v=\d+$/);
  const img = await request(app).get(c.cover);
  assert.equal(img.status, 200); assert.equal(img.headers['content-type'], 'image/png');
  const pt = (await D(request(app).get('/api/owner/catalog'))).body.courses.find((x) => x.id === 'ia-m1');
  assert.match(pt.cover, /lang=en/); // sem capa em PT ainda: usa a que existe
  await D(request(app).put('/api/owner/catalog/ia-m1')).send({ covers: { en: null } });
  c = (await D(request(app).get('/api/owner/catalog'))).body.courses.find((x) => x.id === 'ia-m1');
  assert.equal(c.cover, 'assets/capas/ia-m1.webp?v=1');
  assert.equal((await D(request(app).put('/api/owner/catalog/ia-m1')).send({ covers: { es: 'data:text/html;base64,AAA=' } })).status, 400);
});

test('voz do dono no TLT: grava, lista, toca e apaga; só o dono grava', async () => {
  const audio = 'data:audio/webm;codecs=opus;base64,' + Buffer.from('OggS-fake-audio').toString('base64');
  assert.equal((await request(app).put('/api/owner/tlt-audio/equipe/boas-vindas/pt-BR').send({ audio })).status, 401);
  const r = await D(request(app).put('/api/owner/tlt-audio/equipe/boas-vindas/pt-BR')).send({ audio });
  assert.equal(r.status, 200);
  assert.equal((await request(app).get('/api/tlt-audio')).body.audios['equipe/boas-vindas/pt-BR'], 1);
  const play = await request(app).get('/api/tlt-audio/equipe/boas-vindas/pt-BR');
  assert.equal(play.status, 200); assert.match(play.headers['content-type'], /audio\/webm/);
  assert.equal((await D(request(app).put('/api/owner/tlt-audio/equipe/../pt-BR')).send({ audio })).status, 404);
  assert.equal((await D(request(app).put('/api/owner/tlt-audio/equipe/x1/pt-BR')).send({ audio: 'data:text/html;base64,AAA=' })).status, 400);
  await D(request(app).delete('/api/owner/tlt-audio/equipe/boas-vindas/pt-BR'));
  assert.equal((await request(app).get('/api/tlt-audio/equipe/boas-vindas/pt-BR')).status, 404);
});

test('vídeo da aula: link do YouTube por idioma, link inválido barrado', async () => {
  const r = await D(request(app).put('/api/owner/videos/m1-l1')).send({ lang: 'pt-BR', url: 'https://youtu.be/dQw4w9WgXcQ?t=30' });
  assert.equal(r.status, 200); assert.equal(r.body.video['pt-BR'].id, 'dQw4w9WgXcQ'); assert.equal(r.body.video['pt-BR'].inicio, 30);
  assert.equal((await request(app).get('/api/videos')).body.videos['m1-l1']['pt-BR'].tipo, 'youtube');
  assert.equal((await D(request(app).put('/api/owner/videos/m1-l1')).send({ lang: 'en', url: 'https://evil.com/x' })).status, 400);
  assert.equal((await request(app).put('/api/owner/videos/m1-l1').send({ lang: 'en', url: 'https://youtu.be/dQw4w9WgXcQ' })).status, 401);
  await D(request(app).put('/api/owner/videos/m1-l1')).send({ lang: 'pt-BR', url: '' });
  assert.equal((await request(app).get('/api/videos')).body.videos['m1-l1'], undefined);
});
