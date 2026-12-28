// certificado.js — dados completos do certificado de um curso (frente e verso), montados só com
// o que a plataforma registrou de verdade: notas, tentativas, canais, dias de estudo, datas, escola e turma.
'use strict';
const { MODULES, rotuloNivel, faixaEtaria, lessonKeys } = require('./course-catalog');
const AV = require('./avaliacao');
const CAT = require('./catalogo');

const datas = (st, m) => {
  const ts = [];
  lessonKeys(m).concat([AV.chaveProva(m)]).forEach((k) => { const r = (st.cp || {})[k]; if (r) r.tentativas.forEach((t) => ts.push(t.em)); });
  return ts.filter(Boolean).sort();
};
// número de registro: sequência única da plataforma, gravada na primeira vez que o certificado é montado
function registro(db, cert) {
  if (!cert.registro) {
    db.data.certSeq = (db.data.certSeq || 0) + 1;
    const n = db.data.certSeq, ano = new Date(cert.em).getUTCFullYear();
    cert.registro = { numero: String(n).padStart(6, '0'), livro: 'EA-' + ano, folha: String(Math.ceil(n / 50)).padStart(3, '0') };
    return true;
  }
  return false;
}
function montar(db, school, klass, st, m, lang) {
  const mod = MODULES.find((x) => x.id === m);
  if (!mod) return { erro: 404 };
  const disp = CAT.cursosDoAluno(db, school, klass, st);
  const b = AV.boletim(st, disp.includes(m) ? disp : disp.concat([m]), lang);
  const bm = b.modulos.find((x) => x.id === m);
  if (!bm || !bm.elegivel) return { erro: 400 };
  if (!(st.certs || {})[m]) AV.emitirCertificadosCursos(st, school, b);
  const cert = st.certs[m];
  const mudou = registro(db, cert);
  const ds = datas(st, m);
  const cat = (db.data.catalog || []).find((c) => (c.modules || []).includes(m));
  const tentativas = bm.aulas.reduce((a, x) => a + x.tentativas, 0) + bm.prova.tentativas;
  const primeira = (r) => !!(r && r.tentativas.length && r.tentativas[0].nota >= AV.MINIMA);
  const deprimeira = bm.aulas.filter((x) => primeira((st.cp || {})[x.aula])).length + (primeira((st.cp || {})[AV.chaveProva(m)]) ? 1 : 0);
  const canais = [...new Set(bm.aulas.flatMap((x) => x.canais))];
  const inicio = ds[0] || st.criadoEm || cert.em, fim = cert.em;
  const diasPeriodo = (st.dias || []).filter((d) => d >= String(inicio).slice(0, 10) && d <= String(fim).slice(0, 10)).length;
  const direcao = school.users.filter((u) => u.role === 'admin' && u.active !== false).map((u) => u.name || u.username);
  const profs = (klass.professores || []).map((id) => school.users.find((u) => u.id === id)).filter(Boolean).map((u) => u.name || u.username);
  return {
    mudou,
    dados: {
      codigo: cert.codigo, registro: cert.registro, emitidoEm: cert.em, inicio, conclusao: fim,
      aluno: { nome: st.name, matricula: 'EA-' + String(school.id).padStart(3, '0') + '-' + String(st.id).padStart(5, '0') },
      escola: { nome: school.name, cidade: school.city || '', estado: school.state || '', logo: school.logoDataUrl || null, parceiraDesde: school.createdAt || null, direcao },
      turma: { nome: klass.name, professores: profs },
      curso: { id: m, catalogoId: cat ? cat.id : null, nome: rotuloNivel(mod, lang), faixa: faixaEtaria(mod, lang), cargaHoraria: cat && cat.cargaHoraria ? cat.cargaHoraria : null },
      media: bm.media, conceito: bm.conceito, minima: AV.MINIMA, pesoProva: b.pesoProva,
      aulas: bm.aulas.map((x) => ({ aula: x.aula, melhor: x.melhor, tentativas: x.tentativas, canais: x.canais })),
      prova: { melhor: bm.prova.melhor, tentativas: bm.prova.tentativas },
      destaques: { tentativas, deprimeira, avaliacoes: bm.aulas.length + 1, canais, diasEstudo: diasPeriodo, medalhas: b.medalhas, notaMaxima: bm.aulas.some((x) => x.melhor === 100) || bm.prova.melhor === 100 },
    },
  };
}
module.exports = { montar };
