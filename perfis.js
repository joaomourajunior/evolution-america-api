// perfis.js — perfis prontos da equipe da escola (quem vê o quê).
// Direção (admin) vê tudo. Os outros começam com o perfil do papel; o master pode ajustar.
'use strict';
const CHAVES = ['turmas', 'relatorios', 'evoia', 'tickets', 'treinamento', 'secretaria', 'conversas'];
const PERFIS = {
  admin:       { turmas: true, relatorios: true, evoia: true, tickets: true, treinamento: true, secretaria: true, conversas: true },
  secretaria:  { turmas: true, relatorios: false, evoia: true, tickets: true, treinamento: true, secretaria: true, conversas: true },
  coordenacao: { turmas: true, relatorios: true, evoia: true, tickets: true, treinamento: true, secretaria: false, conversas: true },
  professor:   { turmas: true, relatorios: true, evoia: true, tickets: true, treinamento: true, secretaria: false, conversas: true },
};
function permissoes(user) {
  if (!user) return {};
  if (user.role === 'admin') return { ...PERFIS.admin };
  const base = PERFIS[user.role] || PERFIS.professor;
  const salvas = user.permissions || {};
  const out = {};
  CHAVES.forEach((k) => { out[k] = salvas[k] === undefined ? base[k] : !!salvas[k]; });
  return out;
}
const padraoDoPapel = (role) => ({ ...(PERFIS[role] || PERFIS.professor) });
// professor vê só as turmas em que foi colocado; turma sem professor definido fica visível para a equipe
function turmaVisivel(user, klass) {
  if (!user || user.role !== 'professor') return true;
  const ps = Array.isArray(klass.professores) ? klass.professores : [];
  return !ps.length || ps.includes(user.id);
}
const turmasVisiveis = (user, school) => school.classes.filter((c) => turmaVisivel(user, c));
module.exports = { CHAVES, PERFIS, permissoes, padraoDoPapel, turmaVisivel, turmasVisiveis };
