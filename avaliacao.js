// avaliacao.js — checkpoints de aula, provas de módulo, reforço guiado, boletim, medalhas e certificado.
//
// Regras pedagógicas:
// • O estudante escolhe o canal (visual, auditivo, cinestésico ou vídeo). Quando entende, faz o checkpoint da aula.
// • Checkpoint: 4 perguntas. Prova do módulo: 10 perguntas tiradas de todas as aulas do módulo.
// • Nota mínima 70%. Até 3 tentativas por ciclo, cada uma com perguntas diferentes da anterior; vale a MELHOR nota.
// • Toda correção mostra o que errou, a resposta certa, a explicação e o canal para rever.
// • Se não passar nas 3: reforço guiado (rever a aula) → libera mais 3 tentativas com perguntas novas; a escola é avisada.
// • A próxima aula só abre com o checkpoint anterior aprovado; o próximo módulo, com a prova do módulo aprovada.
// • Média final = média ponderada das melhores notas (checkpoints peso 1, provas peso 2). Certificado: provas aprovadas e média ≥ 70.
'use strict';
const crypto = require('crypto');
const { MODULES, moduleIndex, lessonKeys, rotuloNivel } = require('./course-catalog');

const MINIMA = 70, TENTATIVAS = 3, POR_CHECKPOINT = 4, POR_PROVA = 10, PESO_PROVA = 2;
const LANGS = { 'pt-BR': 0, en: 1, es: 2 };

// ---- banco de perguntas ----
const BANCO = {}; // id -> { id, aula, modulo, canal, q:[3], o:[[3]x3], e:[3] }
const POR_AULA = {}; // aula -> [ids]
for (const m of ['m1', 'm2', 'm3', 'm4', 'm5', 'm6']) {
  let lista = [];
  try { lista = require('./banco/' + m); } catch (_) { lista = []; }
  const cont = {};
  lista.forEach(([aula, canal, q, o, e]) => {
    cont[aula] = (cont[aula] || 0) + 1;
    const id = aula + '#' + cont[aula];
    BANCO[id] = { id, aula, modulo: aula.split('-')[0], canal, q, o, e };
    (POR_AULA[aula] = POR_AULA[aula] || []).push(id);
  });
}
const idsDoModulo = (m) => lessonKeys(m).flatMap((a) => POR_AULA[a] || []);

// ---- utilidades ----
const tx = (arr, lang) => (arr && (arr[LANGS[lang] ?? 0] || arr[0])) || '';
const hoje = () => new Date().toISOString().slice(0, 10);
function embaralha(a) { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = crypto.randomInt(i + 1); [b[i], b[j]] = [b[j], b[i]]; } return b; }
const chaveProva = (m) => 'prova-' + m;
function reg(st, chave) {
  st.cp = st.cp || {};
  return (st.cp[chave] = st.cp[chave] || { tentativas: [], melhor: null, aprovado: false, ciclo: 1, reforco: false });
}
function marcaDia(st) {
  st.dias = st.dias || [];
  const d = hoje();
  if (!st.dias.includes(d)) { st.dias.push(d); if (st.dias.length > 400) st.dias.splice(0, st.dias.length - 400); }
}
// aula aprovada: checkpoint aprovado, ou concluída na versão antiga da plataforma (sem nota)
const aulaOk = (st, aula) => !!((st.cp && st.cp[aula] && st.cp[aula].aprovado) || (st.progress && st.progress[aula]));

// ---- o que está liberado ----
function situacaoAula(st, aula, disp) {
  const [m] = aula.split('-l');
  if (!disp.includes(m)) return 'nao_liberado';
  const atual = st.enrolledModule || 'm1';
  const im = moduleIndex(m), ia = moduleIndex(atual);
  if (im < ia) return 'concluida';
  if (im > ia) return 'bloqueada';
  const chaves = lessonKeys(m), i = chaves.indexOf(aula);
  if (aulaOk(st, aula)) return 'concluida';
  return i === 0 || aulaOk(st, chaves[i - 1]) ? 'liberada' : 'bloqueada';
}
function provaLiberada(st, m, disp) {
  return disp.includes(m) && (st.enrolledModule || 'm1') === m && lessonKeys(m).every((a) => aulaOk(st, a));
}

// ---- montar uma tentativa ----
function escolher(ids, n, st, chave) {
  const r = reg(st, chave);
  const ultima = r.tentativas.length ? r.tentativas[r.tentativas.length - 1].qids : [];
  const vistos = {};
  r.tentativas.forEach((t) => t.qids.forEach((q) => { vistos[q] = (vistos[q] || 0) + 1; }));
  let cand = ids.filter((id) => !ultima.includes(id));
  if (cand.length < n) cand = ids.slice(); // banco pequeno: completa com o que houver
  cand = embaralha(cand).sort((a, b) => (vistos[a] || 0) - (vistos[b] || 0));
  return embaralha(cand.slice(0, n));
}
function podeTentar(st, chave) {
  const r = reg(st, chave);
  const doCiclo = r.tentativas.filter((t) => t.ciclo === r.ciclo).length;
  if (r.aprovado) return { ok: doCiclo < TENTATIVAS, extra: true, restam: TENTATIVAS - doCiclo, motivo: doCiclo < TENTATIVAS ? null : 'limite' }; // aprovado: pode melhorar a nota até completar as 3
  if (r.reforco) return { ok: false, motivo: 'reforco' };
  return { ok: doCiclo < TENTATIVAS, motivo: doCiclo >= TENTATIVAS ? 'reforco' : null, restam: TENTATIVAS - doCiclo };
}
function novaTentativa(st, chave, lang) {
  const prova = chave.startsWith('prova-');
  const ids = prova ? idsDoModulo(chave.slice(6)) : (POR_AULA[chave] || []);
  if (!ids.length) return null;
  const qids = escolher(ids, prova ? POR_PROVA : POR_CHECKPOINT, st, chave);
  const perms = qids.map((id) => embaralha([0, 1, 2]));
  st.pend = st.pend || {};
  st.pend[chave] = { qids, perms, em: Date.now() };
  return {
    chave, prova, minima: MINIMA, tentativa: reg(st, chave).tentativas.filter((t) => t.ciclo === reg(st, chave).ciclo).length + 1, maximo: TENTATIVAS,
    perguntas: qids.map((id, i) => ({ i, q: tx(BANCO[id].q, lang), opcoes: perms[i].map((p) => tx(BANCO[id].o[p], lang)) })),
  };
}
function corrigir(st, chave, respostas, lang, escola) {
  const pend = st.pend && st.pend[chave];
  if (!pend) return { erro: 'sem_tentativa' };
  if (!Array.isArray(respostas) || respostas.length !== pend.qids.length) return { erro: 'respostas' };
  const r = reg(st, chave);
  let certas = 0;
  const correcao = pend.qids.map((id, i) => {
    const b = BANCO[id], perm = pend.perms[i];
    const certa = perm.indexOf(0); // a opção 0 do banco é a certa
    const marcou = Number.isInteger(respostas[i]) ? respostas[i] : -1;
    const acertou = marcou === certa;
    if (acertou) certas++;
    return { q: tx(b.q, lang), opcoes: perm.map((p) => tx(b.o[p], lang)), marcou, certa, acertou, explicacao: tx(b.e, lang), canal: b.canal, aula: b.aula };
  });
  const nota = Math.round((certas / pend.qids.length) * 100);
  const aprovadoAgora = nota >= MINIMA;
  const erradas = correcao.map((c, i) => (c.acertou ? null : pend.qids[i])).filter(Boolean);
  r.tentativas.push({ nota, em: new Date().toISOString(), qids: pend.qids, erradas, ciclo: r.ciclo });
  if (r.tentativas.length > 30) r.tentativas.splice(0, r.tentativas.length - 30);
  r.melhor = Math.max(r.melhor || 0, nota);
  const jaEra = r.aprovado;
  if (aprovadoAgora) { r.aprovado = true; r.reforco = false; }
  delete st.pend[chave];
  marcaDia(st);
  let reforco = false;
  if (!r.aprovado && r.tentativas.filter((t) => t.ciclo === r.ciclo).length >= TENTATIVAS) {
    r.reforco = true; reforco = true;
    // avisa a escola: entra no mapa de dúvidas e na lista de quem precisa de apoio
    if (escola) {
      escola.alertas = escola.alertas || [];
      escola.alertas.push({ studentId: st.id, nome: st.name, chave, em: new Date().toISOString() });
      if (escola.alertas.length > 500) escola.alertas.splice(0, escola.alertas.length - 500);
    }
  }
  // o que rever: aulas e canais das perguntas que errou
  const rever = [...new Set(correcao.filter((c) => !c.acertou).map((c) => c.aula + '|' + c.canal))].map((s) => { const [aula, canal] = s.split('|'); return { aula, canal }; });
  return { nota, certas, total: pend.qids.length, aprovado: r.aprovado, aprovadoAgora, primeiraAprovacao: aprovadoAgora && !jaEra, melhor: r.melhor, reforco, correcao, rever, restam: Math.max(0, TENTATIVAS - r.tentativas.filter((t) => t.ciclo === r.ciclo).length) };
}
// reforço: depois de rever a aula (abrir um canal), libera um novo ciclo de 3 tentativas
function revisou(st, chave) {
  const r = reg(st, chave);
  if (r.reforco) { r.reforco = false; r.ciclo += 1; return true; }
  return false;
}

// ---- boletim, média, medalhas ----
function boletim(st, disp, lang) {
  const modulos = MODULES.filter((m) => disp.includes(m.id)).map((m) => {
    const aulas = lessonKeys(m.id).map((a) => {
      const r = (st.cp || {})[a];
      return { aula: a, situacao: situacaoAula(st, a, disp), melhor: r ? r.melhor : null, tentativas: r ? r.tentativas.length : 0, aprovado: aulaOk(st, a), reforco: !!(r && r.reforco), canais: (st.canais || {})[a] || [] };
    });
    const p = (st.cp || {})[chaveProva(m.id)];
    const legado = (st.assessments || {})[m.id];
    // nota do curso: melhores notas dos checkpoints (peso 1) + prova do módulo (peso 2)
    let sc = 0, pc = 0;
    aulas.forEach((a) => { if (a.melhor != null) { sc += a.melhor; pc += 1; } });
    const provaMelhor = p ? p.melhor : (legado && legado.score != null ? legado.score : null);
    if (provaMelhor != null) { sc += provaMelhor * PESO_PROVA; pc += PESO_PROVA; }
    const mediaCurso = pc ? Math.round(sc / pc) : null;
    const provaOk = !!((p && p.aprovado) || (legado && legado.passed));
    // regra nova (29/12/2026): o certificado do curso também exige o 🎯 Projeto do curso aprovado pelo professor
    const pj = (st.projetos || {})[m.id];
    const projetoOk = !!(pj && pj.status === 'aprovado');
    return {
      id: m.id, nome: rotuloNivel(m, lang), aulas,
      media: mediaCurso, conceito: conceitoDe(mediaCurso), elegivel: (provaOk && projetoOk && mediaCurso != null && mediaCurso >= MINIMA) || !!(st.certs || {})[m.id],
      projeto: { status: pj ? pj.status : null, aprovado: projetoOk }, notaOk: provaOk && mediaCurso != null && mediaCurso >= MINIMA,
      certificado: (st.certs || {})[m.id] || null,
      prova: { liberada: provaLiberada(st, m.id, disp), melhor: p ? p.melhor : (legado && legado.score != null ? legado.score : null), tentativas: p ? p.tentativas.length : 0, aprovado: !!((p && p.aprovado) || (legado && legado.passed)), reforco: !!(p && p.reforco) },
    };
  });
  let soma = 0, peso = 0;
  modulos.forEach((m) => {
    m.aulas.forEach((a) => { if (a.melhor != null) { soma += a.melhor; peso += 1; } });
    if (m.prova.melhor != null) { soma += m.prova.melhor * PESO_PROVA; peso += PESO_PROVA; }
  });
  const media = peso ? Math.round(soma / peso) : null;
  const provasOk = modulos.length > 0 && modulos.every((m) => m.prova.aprovado && (m.projeto.aprovado || !!m.certificado));
  const conceito = conceitoDe(media);
  return { minima: MINIMA, pesoProva: PESO_PROVA, modulos, media, conceito, elegivel: provasOk && media != null && media >= MINIMA, sequencia: sequencia(st), medalhas: medalhas(st, modulos), certificado: st.cert || null, certificados: Object.values(st.certs || {}) };
}
function conceitoDe(m) { return m == null ? null : m >= 90 ? 'A' : m >= 80 ? 'B' : m >= MINIMA ? 'C' : 'D'; }
function sequencia(st) {
  const dias = new Set(st.dias || []);
  let n = 0; const d = new Date();
  if (!dias.has(d.toISOString().slice(0, 10))) d.setUTCDate(d.getUTCDate() - 1); // ainda não estudou hoje: conta até ontem
  while (dias.has(d.toISOString().slice(0, 10))) { n++; d.setUTCDate(d.getUTCDate() - 1); }
  return n;
}
function medalhas(st, modulos) {
  const cp = st.cp || {};
  const todas = Object.values(cp);
  const canaisUsados = new Set(Object.values(st.canais || {}).flat());
  const deprimeira = Object.entries(cp).filter(([k, r]) => r.aprovado && r.tentativas.length && r.tentativas[0].nota >= MINIMA).length;
  const persistente = todas.some((r) => r.aprovado && r.ciclo > 1);
  const seq = sequencia(st);
  const m = [];
  if (['visual', 'audio', 'kin'].every((c) => canaisUsados.has(c))) m.push('tres-canais');
  if (canaisUsados.has('video')) m.push('cinefilo');
  if (todas.some((r) => r.melhor === 100)) m.push('nota-maxima');
  if (deprimeira >= 5) m.push('de-primeira');
  if (persistente) m.push('persistente');
  if (seq >= 3) m.push('sequencia-3');
  if (seq >= 7) m.push('sequencia-7');
  modulos.filter((x) => x.prova.aprovado).forEach((x) => m.push('modulo-' + x.id));
  return m;
}
const novoCodigo = () => crypto.randomBytes(5).toString('hex').toUpperCase().match(/.{1,5}/g).join('-');
// um certificado para cada curso concluído (curso = nível da trilha: IA Explorer, IA Builder...)
function emitirCertificadosCursos(st, escola, b) {
  st.certs = st.certs || {};
  const novos = [];
  b.modulos.forEach((m) => {
    if (m.elegivel && !st.certs[m.id]) {
      st.certs[m.id] = { codigo: novoCodigo(), curso: m.id, cursoNome: m.nome, em: new Date().toISOString(), media: m.media, conceito: m.conceito, escola: escola.name };
      m.certificado = st.certs[m.id]; novos.push(st.certs[m.id]);
    }
  });
  return novos;
}
function emitirCertificado(st, escola, b) {
  emitirCertificadosCursos(st, escola, b);
  if (st.cert || !b.elegivel) return st.cert || null;
  st.cert = { codigo: novoCodigo(), em: new Date().toISOString(), media: b.media, conceito: b.conceito, escola: escola.name };
  st.certificateIssuedAt = st.certificateIssuedAt || st.cert.em;
  return st.cert;
}

module.exports = { emitirCertificadosCursos, MINIMA, TENTATIVAS, BANCO, POR_AULA, situacaoAula, provaLiberada, novaTentativa, corrigir, revisou, podeTentar, boletim, emitirCertificado, marcaDia, chaveProva, aulaOk, reg };
