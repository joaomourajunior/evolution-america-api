// Ajuda dos testes: cada arquivo de teste roda em processo próprio, com dados numa pasta temporária.
'use strict';
const fs = require('fs'), os = require('os'), path = require('path');
function prepara(env = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'evo-'));
  process.env.DATA_DIR = dir;
  delete process.env.NODE_ENV; delete process.env.RAILWAY_ENVIRONMENT; delete process.env.RAILWAY_ENVIRONMENT_NAME;
  delete process.env.OWNER_PASSWORD; delete process.env.TOKEN_SECRET; delete process.env.SEED_DEMO;
  Object.assign(process.env, env);
  return dir;
}
module.exports = { prepara };
