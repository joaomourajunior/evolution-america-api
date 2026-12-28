// Comportamento em produção (Railway): nada de senha pública, nada de escola de demonstração.
'use strict';
const { prepara } = require('./ajuda');
const fs = require('fs'), path = require('path');
const dir = prepara({ RAILWAY_ENVIRONMENT: 'production' });
// banco antigo, como está hoje no Railway: dono com a senha publicada e uma escola com senha de demonstração
const bcrypt = require('bcryptjs');
fs.writeFileSync(path.join(dir, 'evolution-america.json'), JSON.stringify({
  schools: [{ id: 1, slug: 'escola-real', name: 'Escola Real', city: '', state: '', users: [{ id: 1, username: 'admin', name: 'Admin', role: 'admin', passwordHash: bcrypt.hashSync('demo1234', 4) }], classes: [{ id: 1, name: 'T1', students: [{ id: 1, name: 'Aluno', username: 'aluno', passwordHash: bcrypt.hashSync('segredo99', 4) }] }] }],
  owner: { username: 'owner.master', passwordHash: bcrypt.hashSync('trocar-esta-senha-2026', 4) },
  suggestions: [], ownerVisitLog: [], counters: { classId: 1, studentId: 1, ticketId: 0 },
}));
const { test, before } = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const { seedIfEmpty } = require('../db');
const { createApp } = require('../server');
let app, logs = '';
before(async () => { const orig = console.log; console.log = (...a) => { logs += a.join(' ') + '\n'; }; await seedIfEmpty(); console.log = orig; app = createApp(); });

test('a senha publicada do dono deixa de valer; a provisória sai só no log e exige troca', async () => {
  assert.equal((await request(app).post('/api/owner/login').send({ username: 'owner.master', password: 'trocar-esta-senha-2026' })).status, 401);
  const prov = (logs.match(/\[SENHA-DO-DONO\] usuario: owner\.master \| senha provisoria: ([a-z0-9]{4}-[a-z0-9]{4}-[a-z0-9]{4}7) \|/) || [])[1];
  assert.ok(prov, 'senha provisória no log');
  const o = (await request(app).post('/api/owner/login').send({ username: 'owner.master', password: prov })).body;
  assert.equal(o.mustChangePassword, true);
  assert.equal((await request(app).get('/api/owner/schools').set('Authorization', 'Bearer ' + o.token)).body.code, 'must_change_password');
  assert.equal((await request(app).put('/api/owner/change-password').set('Authorization', 'Bearer ' + o.token).send({ currentPassword: prov, newPassword: 'trocar-esta-senha-2026' })).body.code, 'password_public');
  assert.equal((await request(app).put('/api/owner/change-password').set('Authorization', 'Bearer ' + o.token).send({ currentPassword: prov, newPassword: 'DonoForte2027' })).status, 200);
  assert.equal((await request(app).get('/api/owner/schools').set('Authorization', 'Bearer ' + o.token)).status, 200);
});

test('nada foi apagado; escolas de demonstração não são criadas; senha de demonstração obriga troca', async () => {
  const r = await request(app).get('/api/auth/schools');
  assert.deepEqual(r.body.schools.map((s) => s.slug), ['escola-real']);
  const l = (await request(app).post('/api/auth/login').send({ schoolSlug: 'escola-real', username: 'admin', password: 'demo1234' })).body;
  assert.equal(l.mustChangePassword, true);
  assert.equal((await request(app).get('/api/classes').set('Authorization', 'Bearer ' + l.token)).status, 403);
  const a = (await request(app).post('/api/students/login').send({ schoolSlug: 'escola-real', username: 'aluno', password: 'segredo99' })).body;
  assert.equal(a.mustChangePassword, false);
});

test('segredo do token nunca é o de exemplo e fica guardado no volume', async () => {
  assert.ok(fs.existsSync(path.join(dir, '.token-secret')));
  assert.ok(fs.readFileSync(path.join(dir, '.token-secret'), 'utf8').length >= 64);
});
