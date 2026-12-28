// Dono sem senha própria: cada reinício mostra uma provisória nova; a variável OWNER_PASSWORD resolve de vez.
'use strict';
const { prepara } = require('./ajuda');
const fs = require('fs'), path = require('path');
const dir = prepara({ RAILWAY_PROJECT_ID: 'x', OWNER_PASSWORD: 'MinhaSenhaForte2027' });
const bcrypt = require('bcryptjs');
fs.writeFileSync(path.join(dir, 'evolution-america.json'), JSON.stringify({
  schools: [], suggestions: [], ownerVisitLog: [], counters: { classId: 0, studentId: 0, ticketId: 0 },
  owner: { username: 'owner.master', passwordHash: bcrypt.hashSync('qualquer-provisoria-1', 4), mustChangePassword: true, pwChecked: true },
}));
const { test } = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');

test('OWNER_PASSWORD do Railway vira a senha do dono, sem pedir troca', async () => {
  let logs = ''; const orig = console.log; console.log = (...a) => { logs += a.join(' ') + '\n'; };
  const { seedIfEmpty } = require('../db'); await seedIfEmpty(); console.log = orig;
  assert.match(logs, /\[SENHA-DO-DONO\].*OWNER_PASSWORD/);
  const app = require('../server').createApp();
  const r = (await request(app).post('/api/owner/login').send({ username: 'owner.master', password: 'MinhaSenhaForte2027' })).body;
  assert.ok(r.token); assert.equal(r.mustChangePassword, false);
  assert.equal((await request(app).get('/api/owner/schools').set('Authorization', 'Bearer ' + r.token)).status, 200);
});
