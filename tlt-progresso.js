// tlt-progresso.js — progresso do TLT Fácil (passos vistos, missões, quiz e certificado), por pessoa.
'use strict';
const TRILHAS = ['dono', 'master', 'equipe'];
function limpa(body, atual) {
  const b = body || {};
  if (!TRILHAS.includes(b.trail)) return null;
  const t = { ...(atual || {}) };
  const ant = t[b.trail] || {};
  const passos = Array.isArray(b.done) ? [...new Set(b.done.filter((x) => typeof x === 'string' && x.length <= 40))].slice(0, 80) : (ant.done || []);
  const reg = { done: passos, score: ant.score || 0, certAt: ant.certAt || null, updatedAt: new Date().toISOString() };
  if (Number.isInteger(b.score) && b.score >= 0 && b.score <= 100) {
    reg.score = Math.max(reg.score, b.score);
    if (b.score >= 70 && !reg.certAt) reg.certAt = new Date().toISOString();
  }
  t[b.trail] = reg;
  return t;
}
module.exports = { limpa, TRILHAS };
