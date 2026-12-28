// token.js — token assinado simples (HMAC-SHA256), 100% biblioteca nativa do Node.
// Formato: base64url(payloadJSON) + "." + base64url(hmac)
//
// Segredo: usa a variável TOKEN_SECRET do Railway. Se ela não existir (ou for o
// valor de exemplo que está no GitHub), gera um segredo aleatório e guarda em
// DATA_DIR/.token-secret — nunca usa um segredo conhecido publicamente.
'use strict';
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const EXEMPLO = 'evolution-america-dev-secret-troque-em-producao';

function carregaSegredo() {
  const env = process.env.TOKEN_SECRET;
  if (env && env !== EXEMPLO && env.length >= 16) return env;
  const dir = process.env.DATA_DIR || __dirname;
  const arq = path.join(dir, '.token-secret');
  try {
    const s = fs.readFileSync(arq, 'utf8').trim();
    if (s.length >= 32) return s;
  } catch (_) { /* ainda não existe */ }
  const novo = crypto.randomBytes(48).toString('hex');
  try { fs.mkdirSync(dir, { recursive: true }); fs.writeFileSync(arq, novo, { mode: 0o600 }); } catch (e) { console.error('[token] não consegui gravar o segredo:', e.message); }
  return novo;
}

let SECRET = null;
const segredo = () => SECRET || (SECRET = carregaSegredo());

function b64url(buf) {
  return Buffer.from(buf).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
function b64urlDecode(str) {
  str = str.replace(/-/g, '+').replace(/_/g, '/');
  while (str.length % 4) str += '=';
  return Buffer.from(str, 'base64').toString('utf8');
}

function sign(payload, ttlMs = 1000 * 60 * 60 * 24 * 7) {
  const body = { ...payload, exp: Date.now() + ttlMs };
  const payloadB64 = b64url(JSON.stringify(body));
  const sig = crypto.createHmac('sha256', segredo()).update(payloadB64).digest();
  return payloadB64 + '.' + b64url(sig);
}

function verify(token) {
  if (!token || typeof token !== 'string' || token.length > 4000 || !token.includes('.')) return null;
  const [payloadB64, sigB64] = token.split('.');
  if (!payloadB64 || !sigB64) return null;
  const esperado = Buffer.from(b64url(crypto.createHmac('sha256', segredo()).update(payloadB64).digest()));
  const recebido = Buffer.from(sigB64);
  if (esperado.length !== recebido.length || !crypto.timingSafeEqual(esperado, recebido)) return null;
  let payload;
  try { payload = JSON.parse(b64urlDecode(payloadB64)); } catch (e) { return null; }
  if (!payload || !payload.exp || payload.exp < Date.now()) return null;
  return payload;
}

// para os testes: troca de segredo (simula reinício com outra chave)
const _resetar = () => { SECRET = null; };

module.exports = { sign, verify, _resetar };
