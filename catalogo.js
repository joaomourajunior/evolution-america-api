// catalogo.js — cursos como produtos.
// O Painel Evolution (dono) mantém o catálogo e decide quais cursos cada escola contratou (licenses).
// A escola, dentro do que contratou, liga ou desliga cada curso no próprio ambiente (enabledCourses).
// Um módulo da trilha só aparece para turmas e estudantes se estiver contratado E ligado.
'use strict';
const { MODULES } = require('./course-catalog');

const DESC = {
  m1: ['Primeiro contato com a Inteligência Artificial, com jogos e exemplos do dia a dia.', 'A first contact with Artificial Intelligence, through games and everyday examples.', 'Primer contacto con la Inteligencia Artificial, con juegos y ejemplos cotidianos.'],
  m2: ['Construir com IA: lógica, dados e os primeiros projetos práticos.', 'Building with AI: logic, data and the first hands-on projects.', 'Construir con IA: lógica, datos y los primeros proyectos prácticos.'],
  m3: ['Criar com IA: textos, imagens, apresentações e projetos autorais.', 'Creating with AI: text, images, presentations and original projects.', 'Crear con IA: textos, imágenes, presentaciones y proyectos propios.'],
  m4: ['IA para o trabalho: produtividade, ética e preparação profissional.', 'AI for work: productivity, ethics and career readiness.', 'IA para el trabajo: productividad, ética y preparación profesional.'],
  m5: ['Especialização: automações, agentes e soluções reais com IA.', 'Specialization: automations, agents and real-world AI solutions.', 'Especialización: automatizaciones, agentes y soluciones reales con IA.'],
  m6: ['Formação de formadores: ensinar IA e conduzir turmas com segurança.', 'Train-the-trainer: teaching AI and leading classes with confidence.', 'Formación de formadores: enseñar IA y conducir grupos con seguridad.'],
};
const IDADE = {
  m1: ['7 a 10 anos', 'ages 7-10', '7 a 10 años'], m2: ['11 a 14 anos', 'ages 11-14', '11 a 14 años'], m3: ['15 a 16 anos', 'ages 15-16', '15 a 16 años'],
  m4: ['17 anos ou mais', 'ages 17+', '17 años o más'], m5: ['Especialização', 'Specialization', 'Especialización'], m6: ['Formação de formadores', 'Train-the-trainer', 'Formación de formadores'],
};

// cursos que já têm conteúdo completo na plataforma (um por nível da trilha de IA)
const BASE = MODULES.map((m) => ({
  id: 'ia-' + m.id,
  builtin: true,
  ready: true,
  modules: [m.id],
  icon: { m1: '🌱', m2: '🔧', m3: '🎨', m4: '💼', m5: '🚀', m6: '👑' }[m.id],
  name: { 'pt-BR': m.levelLabel, en: m.levelLabel.replace(/^IA /, 'AI '), es: m.levelLabel },
  audience: { 'pt-BR': IDADE[m.id][0], en: IDADE[m.id][1], es: IDADE[m.id][2] },
  desc: { 'pt-BR': DESC[m.id][0], en: DESC[m.id][1], es: DESC[m.id][2] },
  archived: false,
}));
const IDS_BASE = BASE.map((c) => c.id);

// garante o catálogo no banco (sem apagar cursos criados pelo dono)
function garantirCatalogo(db) {
  let mudou = false;
  if (!Array.isArray(db.data.catalog)) { db.data.catalog = []; mudou = true; }
  BASE.forEach((b) => {
    if (!db.data.catalog.some((c) => c.id === b.id)) { db.data.catalog.push(structuredClone(b)); mudou = true; }
  });
  return mudou;
}

const nome = (c, lang) => (c.name && (c.name[lang] || c.name['pt-BR'] || c.name.en)) || c.id;
const campo = (c, k, lang) => (c[k] && (c[k][lang] || c[k]['pt-BR'] || c[k].en)) || '';

// capa do curso (formato cartaz 3:4): capa enviada pelo dono no idioma pedido > em português > capa padrão do site
function capaUrl(c, lang) {
  const cv = c.covers || {};
  const l = cv[lang] ? lang : (cv['pt-BR'] ? 'pt-BR' : (cv.en ? 'en' : (cv.es ? 'es' : null)));
  if (l) return '/api/capas/' + encodeURIComponent(c.id) + '?lang=' + l + '&v=' + (c.coverV || 1);
  return c.builtin ? 'assets/capas/' + c.id + '.webp?v=1' : null;
}

function publico(c, lang) {
  return {
    cover: capaUrl(c, lang), customCovers: Object.keys(c.covers || {}),
    id: c.id, icon: c.icon || '📘', builtin: !!c.builtin, ready: !!c.ready, archived: !!c.archived,
    modules: c.modules || [], name: nome(c, lang), audience: campo(c, 'audience', lang), desc: campo(c, 'desc', lang),
    names: c.name || {}, descs: c.desc || {}, audiences: c.audience || {}, cargaHoraria: c.cargaHoraria || null,
  };
}

function licencas(school) { return Array.isArray(school.licenses) ? school.licenses : IDS_BASE.slice(); }
function ligados(school) {
  const lic = licencas(school);
  return Array.isArray(school.enabledCourses) ? school.enabledCourses.filter((id) => lic.includes(id)) : lic.slice();
}

// módulos da trilha que turmas e estudantes desta escola podem usar
function modulosDaEscola(db, school) {
  const on = ligados(school);
  const set = new Set();
  (db.data.catalog || BASE).forEach((c) => { if (c.ready && !c.archived && on.includes(c.id)) (c.modules || []).forEach((m) => set.add(m)); });
  return MODULES.map((m) => m.id).filter((id) => set.has(id)); // na ordem oficial
}

// cursos que a turma recebe: os da escola, filtrados pela turma (sem filtro = todos da escola)
function cursosDaTurma(db, school, klass) {
  const esc = modulosDaEscola(db, school);
  return klass && Array.isArray(klass.modules) ? esc.filter((m) => klass.modules.includes(m)) : esc;
}
// cursos que o estudante vê: os da turma + liberados só para ele − pausados só para ele (sempre dentro do que a escola tem)
function cursosDoAluno(db, school, klass, st) {
  const esc = modulosDaEscola(db, school), base = cursosDaTurma(db, school, klass), ind = (st && st.cursos) || {};
  return esc.filter((m) => ind[m] === true || (base.includes(m) && ind[m] !== false));
}
module.exports = { cursosDaTurma, cursosDoAluno, BASE, IDS_BASE, garantirCatalogo, publico, licencas, ligados, modulosDaEscola, nome };
