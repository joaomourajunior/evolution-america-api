// seguranca.js — proteções da API: limite de tentativas de login, cabeçalhos,
// regras de senha e detecção de senhas públicas (as de demonstração que estão no GitHub).
'use strict';
const bcrypt = require('bcryptjs');

const PRODUCAO = process.env.NODE_ENV === 'production' || ['RAILWAY_ENVIRONMENT', 'RAILWAY_ENVIRONMENT_NAME', 'RAILWAY_PROJECT_ID', 'RAILWAY_SERVICE_ID', 'RAILWAY_DEPLOYMENT_ID'].some((v) => !!process.env[v]);

// Senhas que já foram publicadas no repositório: nunca valem em produção.
const SENHAS_PUBLICAS = ['trocar-esta-senha-2026', 'demo1234'];
const ehSenhaPublica = (senha) => SENHAS_PUBLICAS.includes(String(senha || ''));
const hashEhPublico = (hash) => !!hash && SENHAS_PUBLICAS.some((s) => { try { return bcrypt.compareSync(s, hash); } catch (_) { return false; } });

// Dono e equipe da escola: 8+ caracteres com letras e números. Estudante (criança): 6+.
const senhaForte = (s) => typeof s === 'string' && s.length >= 8 && s.length <= 200 && /[A-Za-z]/.test(s) && /\d/.test(s);

// texto limpo e com tamanho máximo
const txt = (v, max = 200) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

// ---- limite de tentativas de login (memória; zera ao reiniciar) ----
const JANELA = 15 * 60 * 1000, MAX_FALHAS = 8;
const falhas = new Map();
function chave(req, quem) { return (req.ip || '?') + '|' + String(quem || '').toLowerCase().slice(0, 80); }
function bloqueado(req, quem) {
  const k = chave(req, quem), f = falhas.get(k);
  if (!f) return false;
  if (Date.now() - f.inicio > JANELA) { falhas.delete(k); return false; }
  return f.n >= MAX_FALHAS;
}
function registraFalha(req, quem) {
  const k = chave(req, quem), f = falhas.get(k);
  if (!f || Date.now() - f.inicio > JANELA) falhas.set(k, { n: 1, inicio: Date.now() });
  else f.n++;
  if (falhas.size > 20000) falhas.clear(); // evita crescer sem limite
}
function limpaFalhas(req, quem) { falhas.delete(chave(req, quem)); }

// mesma demora com ou sem usuário existente (não revela quem existe)
const HASH_FALSO = bcrypt.hashSync('nao-existe-' + Date.now(), 10);
const confere = (senha, hash) => bcrypt.compareSync(String(senha || ''), hash || HASH_FALSO) && !!hash;

function cabecalhos(req, res, next) {
  res.set({ 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer', 'X-Frame-Options': 'DENY' });
  if (req.path.startsWith('/api')) res.set('Cache-Control', 'no-store');
  next();
}

// foto de perfil: imagem pequena (o site já reduz para 256 px antes de enviar)
function fotoOk(v) { return v === null || v === '' || (typeof v === 'string' && v.length <= 200000 && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(v)); }

module.exports = { fotoOk, PRODUCAO, SENHAS_PUBLICAS, ehSenhaPublica, hashEhPublico, senhaForte, txt, bloqueado, registraFalha, limpaFalhas, confere, cabecalhos };
