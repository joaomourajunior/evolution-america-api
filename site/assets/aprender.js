/* Evolution America — jornada do estudante (pedagogia).
   • Escolha do canal (visual, auditivo, cinestésico, vídeo) → "Já entendi" → checkpoint da aula (4 perguntas).
   • Nota mínima 70%, 3 tentativas com perguntas diferentes, vale a melhor nota; correção comentada com o canal para rever.
   • Reforço guiado após 3 tentativas sem aprovação; prova do módulo (10 perguntas) libera o próximo módulo.
   • Boletim com média ponderada, conceito, medalhas, sequência de estudo e diploma com código de verificação. */
'use strict';
(function () {
  const L = (window.EA && EA.lang) || 'pt-BR';
  const K = L === 'en' ? 'e' : L === 'es' ? 's' : 'p';
  const x = (o, v) => { let s = (o && (o[K] || o.p)) || ''; if (v) Object.keys(v).forEach((k) => { s = s.split('{' + k + '}').join(v[k]); }); return s; };
  const e = (s) => escapeHtml(s == null ? '' : String(s));
  const U = {
    entendi: { p: '✅ Já entendi — fazer o checkpoint', e: '✅ I got it — take the checkpoint', s: '✅ Ya entendí — hacer el checkpoint' },
    escolhaCanal: { p: 'Escolha o canal que funciona melhor para você: pode ler, ouvir, praticar ou assistir. Quando sentir que entendeu, faça o checkpoint.', e: 'Pick the channel that works best for you: read, listen, practice or watch. When you feel you understand, take the checkpoint.', s: 'Elige el canal que mejor te funcione: leer, escuchar, practicar o ver. Cuando sientas que entendiste, haz el checkpoint.' },
    canais: { p: 'Canais que você já usou nesta aula', e: 'Channels you used in this lesson', s: 'Canales que ya usaste en esta clase' },
    checkpoint: { p: 'Checkpoint da aula', e: 'Lesson checkpoint', s: 'Checkpoint de la clase' },
    prova: { p: 'Prova do módulo', e: 'Module exam', s: 'Examen del módulo' },
    tentativa: { p: 'Tentativa {n} de {t}', e: 'Attempt {n} of {t}', s: 'Intento {n} de {t}' },
    minima: { p: 'Nota mínima: {n}%', e: 'Passing score: {n}%', s: 'Nota mínima: {n}%' },
    pergunta: { p: 'Pergunta {n} de {t}', e: 'Question {n} of {t}', s: 'Pregunta {n} de {t}' },
    anterior: { p: '← Anterior', e: '← Back', s: '← Anterior' },
    proxima: { p: 'Próxima →', e: 'Next →', s: 'Siguiente →' },
    corrigir: { p: 'Ver meu resultado', e: 'See my result', s: 'Ver mi resultado' },
    escolha: { p: 'Escolha uma resposta.', e: 'Choose an answer.', s: 'Elige una respuesta.' },
    aprovado: { p: 'Aprovado! 🎉', e: 'Passed! 🎉', s: '¡Aprobado! 🎉' },
    quase: { p: 'Quase lá! 💪', e: 'Almost there! 💪', s: '¡Casi! 💪' },
    acertou: { p: 'Você acertou {c} de {t}.', e: 'You got {c} of {t} right.', s: 'Acertaste {c} de {t}.' },
    melhor: { p: 'Sua melhor nota: {n}%', e: 'Your best score: {n}%', s: 'Tu mejor nota: {n}%' },
    restam: { p: 'Você ainda tem {n} tentativa(s), com perguntas novas.', e: 'You have {n} attempt(s) left, with new questions.', s: 'Te quedan {n} intento(s), con preguntas nuevas.' },
    reforco: { p: 'Hora do reforço guiado: reveja a aula no canal indicado. Ao abrir a aula de novo, você ganha mais 3 tentativas com perguntas novas. Sua escola foi avisada para te apoiar.', e: 'Time for guided review: go over the lesson in the suggested channel. When you open the lesson again, you get 3 more attempts with new questions. Your school has been told so they can support you.', s: 'Hora del refuerzo guiado: repasa la clase en el canal indicado. Al abrir la clase otra vez, ganas 3 intentos más con preguntas nuevas. Tu escuela fue avisada para apoyarte.' },
    oQueErrou: { p: 'O que você ainda não entendeu', e: 'What you haven’t understood yet', s: 'Lo que aún no entendiste' },
    tudoCerto: { p: 'Você acertou tudo. Excelente!', e: 'You got everything right. Excellent!', s: 'Acertaste todo. ¡Excelente!' },
    suaResp: { p: 'Sua resposta', e: 'Your answer', s: 'Tu respuesta' },
    certa: { p: 'Resposta certa', e: 'Right answer', s: 'Respuesta correcta' },
    semResp: { p: '(sem resposta)', e: '(no answer)', s: '(sin respuesta)' },
    rever: { p: 'Rever no canal', e: 'Review in channel', s: 'Repasar en el canal' },
    tentarDeNovo: { p: '🔁 Tentar de novo (perguntas novas)', e: '🔁 Try again (new questions)', s: '🔁 Intentar de nuevo (preguntas nuevas)' },
    revisarAula: { p: '📖 Rever a aula', e: '📖 Review the lesson', s: '📖 Repasar la clase' },
    continuar: { p: 'Continuar o caminho →', e: 'Continue the track →', s: 'Continuar la ruta →' },
    fechar: { p: 'Fechar', e: 'Close', s: 'Cerrar' },
    avancou: { p: 'Novo módulo liberado! 🚀', e: 'New module unlocked! 🚀', s: '¡Nuevo módulo desbloqueado! 🚀' },
    boletim: { p: 'Meu boletim', e: 'My report card', s: 'Mi boletín' },
    boletimSub: { p: 'Suas notas, tentativas, medalhas e o caminho até o diploma.', e: 'Your scores, attempts, badges and your path to the diploma.', s: 'Tus notas, intentos, medallas y el camino al diploma.' },
    media: { p: 'Média geral', e: 'Overall average', s: 'Promedio general' },
    conceito: { p: 'Conceito', e: 'Grade', s: 'Concepto' },
    sequencia: { p: 'dias seguidos estudando', e: 'days in a row studying', s: 'días seguidos estudiando' },
    comoCalcula: { p: 'A média usa a sua melhor nota em cada avaliação: checkpoints de aula valem peso 1 e provas de módulo, peso 2. Para o certificado: prova aprovada, média de pelo menos {m}% e o Projeto do curso aprovado pelo professor.', e: 'The average uses your best score on each assessment: lesson checkpoints weigh 1 and module exams weigh 2. For the certificate: exam passed, an average of at least {m}% and the Course project approved by your teacher.', s: 'El promedio usa tu mejor nota en cada evaluación: los checkpoints pesan 1 y los exámenes de módulo, 2. Para el certificado: examen aprobado, promedio de al menos {m}% y el Proyecto del curso aprobado por el profesor.' },
    aula: { p: 'Aula', e: 'Lesson', s: 'Clase' },
    tentativas: { p: 'tentativas', e: 'attempts', s: 'intentos' },
    bloqueada: { p: 'bloqueada', e: 'locked', s: 'bloqueada' },
    pendente: { p: 'pendente', e: 'pending', s: 'pendiente' },
    emReforco: { p: 'em reforço', e: 'in review', s: 'en refuerzo' },
    medalhas: { p: 'Medalhas', e: 'Badges', s: 'Medallas' },
    semMedalha: { p: 'Suas medalhas aparecem aqui conforme você avança.', e: 'Your badges show up here as you progress.', s: 'Tus medallas aparecen aquí a medida que avanzas.' },
    diploma: { p: 'Diploma', e: 'Diploma', s: 'Diploma' },
    baixarDiploma: { p: '🎓 Baixar certificado (PDF)', e: '🎓 Download certificate (PDF)', s: '🎓 Descargar certificado (PDF)' },
    codigo: { p: 'Código de verificação', e: 'Verification code', s: 'Código de verificación' },
    faltaDiploma: { p: 'Para liberar o diploma: aprove todas as provas de módulo e mantenha média de pelo menos {m}%.', e: 'To unlock the diploma: pass every module exam and keep an average of at least {m}%.', s: 'Para liberar el diploma: aprueba todos los exámenes de módulo y mantén un promedio de al menos {m}%.' },
    provaLiberada: { p: 'Prova liberada — 10 perguntas de todas as aulas', e: 'Exam unlocked — 10 questions from all lessons', s: 'Examen habilitado: 10 preguntas de todas las clases' },
    provaBloq: { p: 'Libera quando todas as aulas tiverem o checkpoint aprovado', e: 'Unlocks when every lesson has a passed checkpoint', s: 'Se habilita cuando todas las clases tengan el checkpoint aprobado' },
    fazerProva: { p: '🏁 Fazer a prova do módulo', e: '🏁 Take the module exam', s: '🏁 Hacer el examen del módulo' },
    verBoletim: { p: '📒 Ver meu boletim', e: '📒 See my report card', s: '📒 Ver mi boletín' },
    fase: { p: 'Curso atual', e: 'Current course', s: 'Curso actual' },
    modulo1: { p: 'Módulo 1', e: 'Module 1', s: 'Módulo 1' },
    cursoConcl: { p: 'Curso concluído', e: 'Course completed', s: 'Curso completado' },
    mediaCurso: { p: 'Média do curso', e: 'Course average', s: 'Promedio del curso' },
    faltaCurso: { p: 'Certificado do curso: aprove a prova do módulo com média de pelo menos {m}% e tenha o 🎯 Projeto do curso aprovado pelo professor.', e: 'Course certificate: pass the module exam with an average of at least {m}% and have the 🎯 Course project approved by your teacher.', s: 'Certificado del curso: aprueba el examen del módulo con promedio de al menos {m}% y ten el 🎯 Proyecto del curso aprobado por el profesor.' },
    faltaProjeto: { p: '🎯 Falta só o Projeto do curso aprovado pelo professor para sair o certificado.', e: '🎯 Only the Course project approved by your teacher is missing for the certificate.', s: '🎯 Solo falta el Proyecto del curso aprobado por el profesor para el certificado.' },
    aulasFase: { p: 'Escolha o canal em cada aula e faça o checkpoint para liberar a próxima.', e: 'Pick a channel in each lesson and take the checkpoint to unlock the next one.', s: 'Elige el canal en cada clase y haz el checkpoint para habilitar la siguiente.' },
    dipTitulo: { p: 'DIPLOMA', e: 'DIPLOMA', s: 'DIPLOMA' },
    dipTexto: { p: 'concluiu o caminho de Inteligência Artificial da Evolution America', e: 'has completed the Evolution America Artificial Intelligence track', s: 'completó la ruta de Inteligencia Artificial de Evolution America' },
    dipMedia: { p: 'Média final {m}% · Conceito {c}', e: 'Final average {m}% · Grade {c}', s: 'Promedio final {m}% · Concepto {c}' },
    dipVerif: { p: 'Confira em', e: 'Verify at', s: 'Verifica en' },
    verifTitulo: { p: 'Conferir certificado', e: 'Verify certificate', s: 'Verificar certificado' },
    verifOk: { p: 'Certificado verdadeiro', e: 'Genuine certificate', s: 'Certificado auténtico' },
    verifNao: { p: 'Não encontramos um certificado com este código.', e: 'We couldn’t find a certificate with this code.', s: 'No encontramos un certificado con este código.' },
  };
  const CANAL = { visual: { p: '👁 Visual', e: '👁 Visual', s: '👁 Visual' }, audio: { p: '🎧 Auditivo', e: '🎧 Auditory', s: '🎧 Auditivo' }, kin: { p: '✋ Cinestésico', e: '✋ Hands-on', s: '✋ Kinestésico' }, video: { p: '🎬 Vídeo', e: '🎬 Video', s: '🎬 Video' } };
  const MEDALHA = {
    'tres-canais': ['img:tres-canais', { p: 'Três canais', e: 'Three channels', s: 'Tres canales' }, { p: 'Usou visual, auditivo e cinestésico', e: 'Used visual, auditory and hands-on', s: 'Usó visual, auditivo y kinestésico' }],
    'cinefilo': ['img:cinefilo', { p: 'Cinéfilo', e: 'Movie buff', s: 'Cinéfilo' }, { p: 'Aprendeu também pelo vídeo', e: 'Also learned through video', s: 'También aprendió con video' }],
    'nota-maxima': ['💯', { p: 'Nota máxima', e: 'Perfect score', s: 'Nota máxima' }, { p: 'Tirou 100% numa avaliação', e: 'Scored 100% on an assessment', s: 'Sacó 100% en una evaluación' }],
    'de-primeira': ['⚡', { p: 'De primeira', e: 'First try', s: 'A la primera' }, { p: '5 avaliações aprovadas na 1ª tentativa', e: '5 assessments passed on the 1st try', s: '5 evaluaciones aprobadas al 1.er intento' }],
    'persistente': ['🧗', { p: 'Persistente', e: 'Persistent', s: 'Persistente' }, { p: 'Passou depois do reforço', e: 'Passed after review', s: 'Aprobó después del refuerzo' }],
    'sequencia-3': ['🔥', { p: '3 dias seguidos', e: '3-day streak', s: '3 días seguidos' }, { p: 'Estudou 3 dias seguidos', e: 'Studied 3 days in a row', s: 'Estudió 3 días seguidos' }],
    'sequencia-7': ['🏆', { p: '7 dias seguidos', e: '7-day streak', s: '7 días seguidos' }, { p: 'Estudou 7 dias seguidos', e: 'Studied 7 days in a row', s: 'Estudió 7 días seguidos' }],
  };
  const ICONE_MOD = { m1: '🌱', m2: '🔧', m3: '🎨', m4: '💼', m5: '🚀', m6: '👑' };
  // o ícone de cada curso é a mesma imagem do medalhão do Meu Caminho (broto, peças, paleta, maleta, foguete e coroa)
  const icMod = (id) => { const n = Number(String(id).replace(/\D/g, '')); return n >= 1 && n <= 6 ? `<span class="ap-ic-mod"><img src="assets/cursos-ic/m${n}-livre.webp?v=2" alt=""></span>` : (ICONE_MOD[id] || '🏅'); };
  const icMed = (ic) => String(ic).startsWith('img:') ? `<img class="ap-med-img" src="assets/medalhas/${ic.slice(4)}.webp?v=1" alt="">` : ic;
  // medalha do título com a fita nas cores do idioma: Brasil (verde e amarelo), Estados Unidos (vermelho, branco e azul), Espanha (vermelho e amarelo)
  function medalhaSVG() {
    const lg = (window.EA && EA.lang) || 'pt-BR';
    const fita = lg === 'en' ? ['#B22234', '#FFFFFF', '#3C3B6E'] : lg === 'es' ? ['#AA151B', '#F1BF00', '#AA151B'] : ['#009C3B', '#FFDF00', '#009C3B'];
    const faixa = (x, rot) => `<g transform="rotate(${rot} ${x + 7} 2)"><rect x="${x}" y="0" width="14" height="26" fill="${fita[0]}"/><rect x="${x + 4.5}" y="0" width="5" height="26" fill="${fita[1]}"/>${lg === 'en' ? `<rect x="${x}" y="0" width="14" height="7" fill="${fita[2]}"/>` : ''}</g>`;
    return `<svg class="ap-med-svg" viewBox="0 0 40 52" aria-hidden="true">${faixa(5, -14)}${faixa(21, 14)}<circle cx="20" cy="35" r="14" fill="url(#apOuro)" stroke="#9a7420" stroke-width="1.5"/><circle cx="20" cy="35" r="10" fill="none" stroke="#fff3c4" stroke-opacity=".55" stroke-width="1"/><path d="M20 27.5l2.3 4.7 5.2.8-3.8 3.6.9 5.1-4.6-2.4-4.6 2.4.9-5.1-3.8-3.6 5.2-.8z" fill="#fff6d0" fill-opacity=".9"/><defs><radialGradient id="apOuro" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#ffe9a3"/><stop offset=".55" stop-color="#e0b44a"/><stop offset="1" stop-color="#a8791d"/></radialGradient></defs></svg>`;
  }
  const titulo = (aula) => (typeof STUDENT_LESSON_TITLES !== 'undefined' && STUDENT_LESSON_TITLES[aula]) || aula;
  const moduloDoCurso = (id) => { const m = typeof COURSE !== 'undefined' && COURSE.modules.find((x) => x.id === id); return m ? m.title : ''; };
  let BOLETIM = null;

  async function carregaBoletim() {
    try { BOLETIM = (await apiFetch('/students/boletim')).boletim; } catch (_) { BOLETIM = null; }
    return BOLETIM;
  }

  /* ---------- caminho: aulas da fase atual com checkpoint ---------- */
  const _box = window.renderCurrentModuleBox;
  window.renderCurrentModuleBox = function (modules) {
    if (!BOLETIM) return _box(modules);
    const atual = modules.find((m) => m.status === 'atual');
    if (!atual) return _box(modules);
    const mod = BOLETIM.modulos.find((m) => m.id === atual.id);
    if (!mod) return _box(modules);
    const box = document.getElementById('student-current-module-box');
    box.setAttribute('data-notr', '');
    const chips = mod.aulas.map((a, i) => {
      const lib = a.situacao === 'liberada' || a.situacao === 'concluida';
      const ic = a.aprovado ? '✅' : a.reforco ? '🔁' : lib ? '▶️' : '🔒';
      return `<div class="lesson-chip ap-chip ${a.aprovado ? 'done' : ''} ${lib ? '' : 'locked'}" ${lib ? `onclick="openStudentLesson('${a.aula}')"` : ''}>
        <div class="chip-icon">${ic}</div>
        <div class="chip-title">${e(x(U.aula))} ${i + 1} · ${e(titulo(a.aula))}</div>
        <div class="ap-chip-meta">${a.melhor != null ? `<span class="ea-badge ${a.melhor >= BOLETIM.minima ? 'verde' : 'ouro'}">${a.melhor}%</span>` : ''}${a.reforco ? `<span class="ea-badge vermelho">${e(x(U.emReforco))}</span>` : ''}${a.canais.map((c) => `<span class="ap-canal" title="${e(x(CANAL[c]))}">${x(CANAL[c]).split(' ')[0]}</span>`).join('')}</div>
      </div>`;
    }).join('');
    const p = mod.prova;
    box.innerHTML = `
      <div class="page-head" style="margin-bottom:8px;"><div class="eyebrow">${e(x(U.fase))}</div><h1>${icMod(mod.id)}${e(mod.nome)}</h1><div class="ap-modtit">📘 ${e(x(U.modulo1))} · ${e(moduloDoCurso(mod.id))}</div><div class="desc">${e(x(U.aulasFase))}</div></div>
      <div class="lesson-chip-row ap-chips">${chips}</div>
      <div class="ap-prova ${p.liberada ? 'on' : ''} ${p.aprovado ? 'ok' : ''}">
        <div class="ic">${p.aprovado ? '🏅' : p.liberada ? '🏁' : '🔒'}</div>
        <div class="tx"><b>${e(x(U.prova))}</b><small>${e(p.liberada || p.aprovado ? x(U.provaLiberada) : x(U.provaBloq))}${p.melhor != null ? ' · ' + e(x(U.melhor, { n: p.melhor })) : ''}${p.reforco ? ' · ' + e(x(U.emReforco)) : ''}</small></div>
        ${p.liberada && !p.reforco ? `<button class="btn-primary" onclick="APRENDER.prova('${mod.id}')">${e(x(U.fazerProva))}</button>` : ''}
      </div>
      <div style="margin-top:14px;"><button class="btn-ghost" onclick="APRENDER.boletim()">${e(x(U.verBoletim))}</button></div>`;
  };
  const _perfil = window.loadStudentProfile;
  window.loadStudentProfile = async function () {
    await carregaBoletim();
    const r = await _perfil.apply(this, arguments);
    mostraSequencia();
    return r;
  };
  function mostraSequencia() {
    const el = document.getElementById('student-progress-summary');
    if (!el || !BOLETIM) return;
    el.querySelectorAll('.ap-extra').forEach((n) => n.remove());
    el.insertAdjacentHTML('beforeend', `<div class="ap-extra" data-notr><b>${BOLETIM.media != null ? BOLETIM.media + '%' : '—'}</b>${e(x(U.media))}</div><div class="ap-extra" data-notr><b>🔥 ${BOLETIM.sequencia}</b>${e(x(U.sequencia))}</div>`);
  }

  /* ---------- aula: canal escolhido + botão do checkpoint ---------- */
  function registraCanal(canal) {
    if (!STUDENT_LESSON_KEY) return;
    apiFetch('/students/aula/' + STUDENT_LESSON_KEY + '/canal', { method: 'POST', body: JSON.stringify({ canal }) })
      .then((d) => { if (d.novasTentativas) showToast('🔁 ' + x({ p: '3 novas tentativas liberadas, com perguntas novas.', e: '3 new attempts unlocked, with new questions.', s: '3 nuevos intentos habilitados, con preguntas nuevas.' })); })
      .catch(() => {});
  }
  function preparaAula() {
    const btn = document.getElementById('student-complete-lesson-btn');
    if (btn) { btn.textContent = x(U.entendi); btn.onclick = () => abrir(STUDENT_LESSON_KEY, false); btn.setAttribute('data-notr', ''); }
    let dica = document.getElementById('ap-dica-canal');
    if (!dica) {
      dica = document.createElement('p'); dica.id = 'ap-dica-canal'; dica.className = 'ap-dica'; dica.setAttribute('data-notr', '');
      const tabs = document.querySelector('#student-view-lesson .tabs'); tabs.parentNode.insertBefore(dica, tabs);
    }
    dica.textContent = '💡 ' + x(U.escolhaCanal);
  }
  const _abreAula = window.openStudentLesson;
  window.openStudentLesson = function (key, canal) {
    _abreAula(key);
    preparaAula();
    if (canal && canal !== 'visual') window.switchStudentTab(canal); else registraCanal('visual');
  };
  const _troca = window.switchStudentTab;
  window.switchStudentTab = function (ch) { _troca(ch); registraCanal(ch); };

  /* ---------- avaliação (checkpoint ou prova) ---------- */
  let AV = null; // { chave, prova, dados, resp:[], i }
  async function abrir(chave, prova) {
    try {
      const dados = await apiFetch(prova ? '/students/prova/' + chave : '/students/aula/' + chave + '/checkpoint');
      AV = { chave, prova, dados, resp: dados.perguntas.map(() => null), i: 0 };
      montaModal(); mostraPergunta();
    } catch (err) { showToast('⚠️ ' + (err.message || '')); }
  }
  function montaModal() {
    fecha();
    const f = document.createElement('div');
    f.className = 'modal-overlay active ea-janela ap-modal'; f.setAttribute('data-notr', ''); f.id = 'ap-modal';
    f.innerHTML = '<div class="modal-card ap-card" role="dialog" aria-modal="true"></div>';
    document.body.appendChild(f);
  }
  function fecha() { const m = document.getElementById('ap-modal'); if (m) m.remove(); }
  function cab() {
    const d = AV.dados;
    return `<div class="ap-cab"><span class="ap-tipo">${AV.prova ? '🏁 ' + e(x(U.prova)) : '🎯 ' + e(x(U.checkpoint))}</span><span>${e(x(U.tentativa, { n: d.tentativa, t: d.maximo }))} · ${e(x(U.minima, { n: d.minima }))}</span>
      <button class="modal-close" onclick="APRENDER.fechar()" aria-label="${e(x(U.fechar))}">✕</button></div>
      <h3 class="ap-titulo">${e(AV.prova ? (BOLETIM && (BOLETIM.modulos.find((m) => m.id === AV.chave) || {}).nome) || '' : titulo(AV.chave))}</h3>`;
  }
  function mostraPergunta() {
    const d = AV.dados, i = AV.i, p = d.perguntas[i], t = d.perguntas.length;
    const card = document.querySelector('#ap-modal .ap-card');
    card.innerHTML = cab() + `
      <div class="ap-barra"><i style="width:${(i / t) * 100}%"></i></div>
      <div class="ap-num">${e(x(U.pergunta, { n: i + 1, t }))}</div>
      <p class="ap-q">${e(p.q)}</p>
      <div class="ap-ops">${p.opcoes.map((o, k) => `<button type="button" class="ap-op ${AV.resp[i] === k ? 'on' : ''}" onclick="APRENDER.marca(${k})"><span class="l">${'ABC'[k]}</span><span>${e(o)}</span></button>`).join('')}</div>
      <div class="ap-erro" role="alert"></div>
      <div class="ap-nav">${i > 0 ? `<button class="btn-ghost" onclick="APRENDER.ir(-1)">${e(x(U.anterior))}</button>` : '<span></span>'}
        ${i < t - 1 ? `<button class="btn-primary" onclick="APRENDER.ir(1)">${e(x(U.proxima))}</button>` : `<button class="btn-primary" onclick="APRENDER.enviar()">${e(x(U.corrigir))}</button>`}</div>`;
  }
  function marca(k) { AV.resp[AV.i] = k; mostraPergunta(); if (AV.i < AV.dados.perguntas.length - 1) setTimeout(() => ir(1), 260); }
  function ir(d) {
    if (d > 0 && AV.resp[AV.i] == null) { document.querySelector('#ap-modal .ap-erro').textContent = x(U.escolha); return; }
    AV.i = Math.max(0, Math.min(AV.dados.perguntas.length - 1, AV.i + d)); mostraPergunta();
  }
  async function enviar() {
    if (AV.resp.some((r) => r == null)) { const k = AV.resp.findIndex((r) => r == null); AV.i = k; mostraPergunta(); document.querySelector('#ap-modal .ap-erro').textContent = x(U.escolha); return; }
    try {
      const r = await apiFetch(AV.prova ? '/students/prova/' + AV.chave : '/students/aula/' + AV.chave + '/checkpoint', { method: 'POST', body: JSON.stringify({ respostas: AV.resp }) });
      BOLETIM = r.boletim || BOLETIM;
      resultado(r);
      if (r.aprovadoAgora && typeof confetti === 'function') confetti();
      if (r.aprovadoAgora) festa();
      if (window.STUDENT_MODULES_CACHE && r.modules) { STUDENT_MODULES_CACHE = r.modules; }
    } catch (err) { showToast('⚠️ ' + (err.message || '')); }
  }
  function resultado(r) {
    const card = document.querySelector('#ap-modal .ap-card');
    const erradas = r.correcao.filter((c) => !c.acertou);
    card.innerHTML = cab() + `
      <div class="ap-res ${r.aprovadoAgora || r.aprovado ? 'ok' : ''}">
        <div class="ap-anel" style="--p:${r.nota}"><span>${r.nota}%</span></div>
        <div><h2>${e(r.nota >= (AV.dados.minima) ? x(U.aprovado) : x(U.quase))}</h2>
          <p>${e(x(U.acertou, { c: r.certas, t: r.total }))} ${e(x(U.melhor, { n: r.melhor }))}</p>
          ${r.avancou ? `<p class="ap-avanca">${e(x(U.avancou))}</p>` : ''}</div>
      </div>
      ${r.reforco ? `<div class="ap-reforco">🔁 ${e(x(U.reforco))}</div>` : (!r.aprovado && r.restam ? `<p class="ap-dica">${e(x(U.restam, { n: r.restam }))}</p>` : '')}
      <h4 class="ap-h4">${e(erradas.length ? x(U.oQueErrou) : x(U.tudoCerto))}</h4>
      <div class="ap-corr">${erradas.map((c) => `
        <div class="ap-item">
          <p class="q">${e(c.q)}</p>
          <p class="sua">✗ ${e(x(U.suaResp))}: ${e(c.marcou >= 0 ? c.opcoes[c.marcou] : x(U.semResp))}</p>
          <p class="cer">✓ ${e(x(U.certa))}: ${e(c.opcoes[c.certa])}</p>
          <p class="exp">💡 ${e(c.explicacao)}</p>
          <button class="btn-ghost mini" onclick="APRENDER.reverCanal('${c.aula}', '${c.canal}')">${e(x(U.rever))}: ${e(x(CANAL[c.canal]))} · ${e(titulo(c.aula))}</button>
        </div>`).join('')}</div>
      <div class="ap-nav">
        ${!r.aprovado && !r.reforco && r.restam ? `<button class="btn-ghost" onclick="APRENDER.denovo()">${e(x(U.tentarDeNovo))}</button>` : ''}
        ${!r.aprovado ? `<button class="btn-ghost" onclick="APRENDER.reverCanal('${erradas[0] ? erradas[0].aula : AV.chave}', '${erradas[0] ? erradas[0].canal : 'visual'}')">${e(x(U.revisarAula))}</button>` : ''}
        <button class="btn-primary" onclick="APRENDER.seguir()">${e(x(U.continuar))}</button>
      </div>`;
    card.scrollTop = 0;
  }
  function festa() {
    const c = document.createElement('div'); c.className = 'tlt-confete'; c.setAttribute('aria-hidden', 'true');
    for (let j = 0; j < 50; j++) { const i = document.createElement('i'); i.style.left = Math.random() * 100 + 'vw'; i.style.background = ['#d4af37', '#3fae7a', '#1c9599', '#5aa7e0'][j % 4]; i.style.animationDelay = Math.random() * 0.4 + 's'; i.style.animationDuration = 1.4 + Math.random() + 's'; c.appendChild(i); }
    document.body.appendChild(c); setTimeout(() => c.remove(), 3000);
  }
  async function seguir() { fecha(); await goToStudentDashboard(); }
  async function denovo() { const { chave, prova } = AV; fecha(); abrir(chave, prova); }
  function reverCanal(aula, canal) { fecha(); window.openStudentLesson(aula, canal); }

  /* ---------- boletim ---------- */
  async function verBoletim() {
    studentSetActiveNav('boletim');
    studentShowView('student-view-boletim');
    const v = document.getElementById('student-view-boletim');
    v.setAttribute('data-notr', '');
    v.innerHTML = '<div class="tlt-carregando">⏳</div>';
    const b = await carregaBoletim();
    if (!b) { v.innerHTML = ''; return; }
    const med = b.medalhas.filter((m) => !m.startsWith('modulo-')).map((m) => MEDALHA[m]).filter(Boolean);
    const mods = b.medalhas.filter((m) => m.startsWith('modulo-')).map((m) => m.slice(7));
    v.innerHTML = `
      <div class="page-head"><div class="eyebrow">📒 ${e(x(U.boletim))}</div><h1>${e(x(U.boletim))}</h1><div class="desc">${e(x(U.boletimSub))}</div></div>
      <div class="ap-topo">
        <div class="ap-anel grande" style="--p:${b.media || 0}"><span>${b.media != null ? b.media + '%' : '—'}</span></div>
        <div class="ap-kpis">
          <div><b>${e(b.conceito || '—')}</b>${e(x(U.conceito))}</div>
          <div><b>🔥 ${b.sequencia}</b>${e(x(U.sequencia))}</div>
          <div><b>${b.medalhas.length}</b>${e(x(U.medalhas))}</div>
        </div>
      </div>
      <p class="ap-dica">ℹ️ ${e(x(U.comoCalcula, { m: b.minima }))}</p>
      <h3 class="tlt-h3 ap-med-tit">${medalhaSVG()}${e(x(U.medalhas))}</h3>
      <div class="ap-medalhas">${med.length || mods.length ? med.map(([ic, n, d]) => `<div class="ap-med"><span>${icMed(ic)}</span><b>${e(x(n))}</b><small>${e(x(d))}</small></div>`).join('') + mods.map((m) => `<div class="ap-med"><span>${icMod(m)}</span><b>${e((b.modulos.find((z) => z.id === m) || {}).nome || m)}</b><small>${e(x(U.prova))} ✓</small></div>`).join('') : `<p class="ea-dica">${e(x(U.semMedalha))}</p>`}</div>
      ${b.modulos.map((m) => `
        <div class="ap-modulo">
          <div class="ap-curso-cab"><h3>${icMod(m.id)}${e(m.nome)} <small>· ${e(x(U.modulo1))}: ${e(moduloDoCurso(m.id))}</small></h3>
            <span class="ea-badge ${m.media == null ? 'cinza' : m.media >= b.minima ? 'verde' : 'ouro'}">${e(x(U.mediaCurso))}: ${m.media != null ? m.media + '% · ' + m.conceito : '—'}</span></div>
          ${m.certificado ? `<div class="ap-diploma ok mini"><div class="ic">🎓</div><div class="tx"><b>${e(x(U.cursoConcl))}</b><small>${e(x(U.codigo))}: <code>${e(m.certificado.codigo)}</code></small></div><button class="btn-gold mini" onclick="window.EA_CERT ? EA_CERT.aluno('${m.id}') : APRENDER.diploma('${m.id}')">${e(x(U.baixarDiploma))}</button></div>` : `<p class="ap-dica">${m.notaOk && !(m.projeto && m.projeto.aprovado) ? e(x(U.faltaProjeto)) : '🔒 ' + e(x(U.faltaCurso, { m: b.minima }))}</p>`}
          <table class="ap-tab"><tbody>
            ${m.aulas.map((a, i) => `<tr><td>${e(x(U.aula))} ${i + 1} · ${e(titulo(a.aula))}</td><td>${a.melhor != null ? `<b class="${a.melhor >= b.minima ? 'ok' : 'baixo'}">${a.melhor}%</b>` : `<span class="cinza">${e(a.situacao === 'bloqueada' ? x(U.bloqueada) : x(U.pendente))}</span>`}</td><td class="cinza">${a.tentativas} ${e(x(U.tentativas))}${a.reforco ? ' · 🔁' : ''}</td></tr>`).join('')}
            <tr class="prova"><td>🏁 ${e(x(U.prova))}</td><td>${m.prova.melhor != null ? `<b class="${m.prova.aprovado ? 'ok' : 'baixo'}">${m.prova.melhor}%</b>` : `<span class="cinza">${e(m.prova.liberada ? x(U.pendente) : x(U.bloqueada))}</span>`}</td><td class="cinza">${m.prova.tentativas} ${e(x(U.tentativas))}</td></tr>
          </tbody></table>
        </div>`).join('')}`;
  }

  /* ---------- diploma (PDF) com código ---------- */
  function diploma(cursoId) {
    const b0 = BOLETIM; if (!b0 || !window.jspdf) return;
    const m = b0.modulos.find((z) => z.id === cursoId) || {};
    const cert = m.certificado || b0.certificado; if (!cert) return;
    const b = { media: cert.media, conceito: cert.conceito, certificado: cert };
    const doc = new window.jspdf.jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
    const W = 297, H = 210, nome = (CURRENT_STUDENT && CURRENT_STUDENT.name) || '';
    doc.setFillColor(250, 248, 242); doc.rect(0, 0, W, H, 'F');
    doc.setDrawColor(18, 38, 45); doc.setLineWidth(2.2); doc.rect(9, 9, W - 18, H - 18);
    doc.setDrawColor(212, 175, 55); doc.setLineWidth(0.8); doc.rect(14, 14, W - 28, H - 28);
    doc.setTextColor(18, 38, 45); doc.setFont('times', 'bold'); doc.setFontSize(30); doc.text('EVOLUTION AMERICA', W / 2, 42, { align: 'center' });
    doc.setTextColor(168, 131, 42); doc.setFontSize(15); doc.setFont('helvetica', 'bold'); doc.text(x(U.dipTitulo), W / 2, 54, { align: 'center' });
    doc.setTextColor(18, 38, 45); doc.setFont('times', 'bolditalic'); doc.setFontSize(32); doc.text(nome, W / 2, 86, { align: 'center' });
    doc.setFont('helvetica', 'normal'); doc.setFontSize(13); doc.setTextColor(60, 80, 86);
    doc.text(x({ p: 'concluiu o curso', e: 'has completed the course', s: 'completó el curso' }) + ' ' + (m.nome || '') + ' — ' + x(U.modulo1) + ': ' + moduloDoCurso(cursoId), W / 2, 102, { align: 'center' });
    doc.setFont('helvetica', 'bold'); doc.setFontSize(14); doc.setTextColor(18, 38, 45);
    doc.text(x(U.dipMedia, { m: b.media, c: b.conceito }), W / 2, 118, { align: 'center' });
    doc.setFont('helvetica', 'normal'); doc.setFontSize(11); doc.setTextColor(60, 80, 86);
    doc.text(((CURRENT_SCHOOL && CURRENT_SCHOOL.name) || b.certificado.escola || '') + ' · ' + new Date(b.certificado.em).toLocaleDateString((window.EA && EA.locale) || 'pt-BR'), W / 2, 134, { align: 'center' });
    const link = location.origin + location.pathname + '?certificado=' + b.certificado.codigo;
    doc.setFontSize(10); doc.text(x(U.codigo) + ': ' + b.certificado.codigo, W / 2, 168, { align: 'center' });
    doc.setTextColor(28, 149, 153); doc.text(x(U.dipVerif) + ' ' + link, W / 2, 175, { align: 'center' });
    doc.setTextColor(140, 150, 150); doc.setFontSize(8.5); doc.text('Instituto Profissional do Futuro', W / 2, 188, { align: 'center' });
    doc.save('diploma-' + (m.nome || 'evolution-america').toLowerCase().replace(/[^a-z0-9]+/g, '-') + '.pdf');
  }

  /* ---------- conferência pública do certificado (?certificado=CODIGO) ---------- */
  async function conferir() {
    const cod = new URLSearchParams(location.search).get('certificado');
    if (!cod) return;
    let r = null;
    try { r = await (await fetch(API_BASE_URL + '/certificados/' + encodeURIComponent(cod))).json(); } catch (_) {}
    const f = document.createElement('div');
    f.className = 'modal-overlay active ea-janela'; f.setAttribute('data-notr', '');
    f.innerHTML = `<div class="modal-card" style="text-align:center;"><div class="modal-icon">${r && r.valido ? '🎓' : '⚠️'}</div><h2>${e(x(U.verifTitulo))}</h2>
      ${r && r.valido ? `<p class="lead"><b>✅ ${e(x(U.verifOk))}</b></p><p style="font-size:20px;font-weight:700;margin:8px 0;">${e(r.nome)}</p><p>${e(r.curso)}</p><p>${e(r.escola)} · ${e(new Date(r.emitido).toLocaleDateString((window.EA && EA.locale) || 'pt-BR'))}</p><p><b>${e(x(U.dipMedia, { m: r.media, c: r.conceito }))}</b></p><p class="ea-dica">${e(x(U.codigo))}: <code>${e(cod)}</code>${r.registro ? ` · ${e(x({ p: 'Registro', e: 'Record', s: 'Registro' }))} ${e(r.registro.numero)} · ${e(x({ p: 'Livro', e: 'Book', s: 'Libro' }))} ${e(r.registro.livro)} · ${e(x({ p: 'Folha', e: 'Page', s: 'Folio' }))} ${e(r.registro.folha)}` : ''}</p>` : `<p class="lead">${e(x(U.verifNao))}</p>`}
      <div class="ea-janela-bt" style="justify-content:center;"><button class="btn-primary" onclick="this.closest('.modal-overlay').remove()">${e(x(U.fechar))}</button></div></div>`;
    document.body.appendChild(f);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', conferir); else setTimeout(conferir, 600);

  window.goToBoletim = verBoletim;
  window.APRENDER = { abrir, prova: (m) => abrir(m, true), marca, ir, enviar, fechar: fecha, seguir, denovo, reverCanal, boletim: verBoletim, diploma };
})();

/* ===================== ESCOLA: boletim do estudante e mapa de dúvidas ===================== */
(function () {
  const L = (window.EA && EA.lang) || 'pt-BR';
  const K = L === 'en' ? 'e' : L === 'es' ? 's' : 'p';
  const x = (o, v) => { let s = (o && (o[K] || o.p)) || ''; if (v) Object.keys(v).forEach((k) => { s = s.split('{' + k + '}').join(v[k]); }); return s; };
  const e = (s) => escapeHtml(s == null ? '' : String(s));
  const U = {
    media: { p: 'Média', e: 'Average', s: 'Promedio' }, reforco: { p: '🔁 Em reforço', e: '🔁 In review', s: '🔁 En refuerzo' },
    boletim: { p: '📒 Boletim', e: '📒 Report card', s: '📒 Boletín' },
    cursoConcl: { p: 'Curso concluído', e: 'Course completed', s: 'Curso completado' },
    baixarDiploma: { p: '🎓 Baixar certificado (PDF)', e: '🎓 Download certificate (PDF)', s: '🎓 Descargar certificado (PDF)' },
    aula: { p: 'Aula', e: 'Lesson', s: 'Clase' }, prova: { p: 'Prova do módulo', e: 'Module exam', s: 'Examen del módulo' },
    tent: { p: 'tentativas', e: 'attempts', s: 'intentos' }, pend: { p: 'pendente', e: 'pending', s: 'pendiente' },
    conceito: { p: 'Conceito', e: 'Grade', s: 'Concepto' }, seq: { p: 'dias seguidos', e: 'days in a row', s: 'días seguidos' },
    codigo: { p: 'Código do diploma', e: 'Diploma code', s: 'Código del diploma' },
    mapa: { p: '🧭 Mapa de dúvidas', e: '🧭 Doubt map', s: '🧭 Mapa de dudas' },
    mapaTx: { p: 'O que a escola mais errou nos checkpoints e provas — use para reforçar em sala. Quem está em reforço aparece embaixo.', e: 'What the school got wrong most in checkpoints and exams — use it to reinforce in class. Students in review are listed below.', s: 'Lo que más falló la escuela en checkpoints y exámenes: úsalo para reforzar en clase. Quien está en refuerzo aparece abajo.' },
    semDados: { p: 'Ainda não há avaliações feitas.', e: 'No assessments taken yet.', s: 'Aún no hay evaluaciones hechas.' },
    erros: { p: 'erros', e: 'mistakes', s: 'errores' },
    emReforco: { p: 'Estudantes em reforço', e: 'Students in review', s: 'Estudiantes en refuerzo' },
    ninguem: { p: 'Ninguém em reforço agora. 👏', e: 'No one in review right now. 👏', s: 'Nadie en refuerzo ahora. 👏' },
    aulasMais: { p: 'Aulas com mais erros', e: 'Lessons with the most mistakes', s: 'Clases con más errores' },
    perguntas: { p: 'Perguntas mais erradas', e: 'Most-missed questions', s: 'Preguntas más falladas' },
  };
  const CANAL = { visual: '👁', audio: '🎧', kin: '✋' };
  const titulo = (a) => (typeof STUDENT_LESSON_TITLES !== 'undefined' && STUDENT_LESSON_TITLES[a]) || a;

  // lista de estudantes: média e reforço
  const _lista = window.renderStudentsList;
  window.renderStudentsList = function (students) {
    _lista(students);
    const linhas = document.querySelectorAll('#students-list .lesson-row');
    students.forEach((s, i) => {
      const meta = linhas[i] && linhas[i].querySelector('.meta'); if (!meta) return;
      meta.insertAdjacentHTML('beforeend', `<span data-notr class="ea-badge ${s.media == null ? 'cinza' : s.media >= 70 ? 'verde' : 'ouro'}">${e(x(U.media))}: ${s.media != null ? s.media + '%' : '—'}</span>${s.reforco ? `<span data-notr class="ea-badge vermelho">${e(x(U.reforco))}</span>` : ''}`);
    });
  };
  // perfil: boletim completo
  const _perfil = window.renderStudentProfile;
  window.renderStudentProfile = function (s, className) {
    _perfil(s, className);
    const b = s.boletim; if (!b) return;
    let box = document.getElementById('sp-boletim');
    if (!box) { box = document.createElement('div'); box.id = 'sp-boletim'; box.setAttribute('data-notr', ''); const ref = document.getElementById('sp-assessments'); ref.parentNode.insertBefore(box, ref); }
    box.innerHTML = `<h3 style="margin:18px 0 10px;">${e(x(U.boletim))}</h3>
      <div class="ap-kpis mini"><div><b>${b.media != null ? b.media + '%' : '—'}</b>${e(x(U.media))}</div><div><b>${e(b.conceito || '—')}</b>${e(x(U.conceito))}</div><div><b>🔥 ${b.sequencia}</b>${e(x(U.seq))}</div></div>
      ${b.certificado ? `<p class="ea-dica">🎓 ${e(x(U.codigo))}: <code>${e(b.certificado.codigo)}</code></p>` : ''}
      ${b.modulos.map((m) => `<table class="ap-tab"><caption>${e(m.nome)}</caption><tbody>
        ${m.aulas.map((a, i) => `<tr><td>${e(x(U.aula))} ${i + 1} · ${e(titulo(a.aula))} <span class="cinza">${a.canais.map((c) => CANAL[c] || '🎬').join(' ')}</span></td><td>${a.melhor != null ? `<b class="${a.melhor >= 70 ? 'ok' : 'baixo'}">${a.melhor}%</b>` : `<span class="cinza">${e(x(U.pend))}</span>`}</td><td class="cinza">${a.tentativas} ${e(x(U.tent))}${a.reforco ? ' · 🔁' : ''}</td></tr>`).join('')}
        <tr class="prova"><td>🏁 ${e(x(U.prova))}</td><td>${m.prova.melhor != null ? `<b class="${m.prova.aprovado ? 'ok' : 'baixo'}">${m.prova.melhor}%</b>` : `<span class="cinza">${e(x(U.pend))}</span>`}</td><td class="cinza">${m.prova.tentativas} ${e(x(U.tent))}</td></tr>
      </tbody></table>${m.elegivel && window.EA_CERT && typeof CURRENT_CLASS !== 'undefined' && CURRENT_CLASS ? `<div class="ap-diploma ok mini" style="margin:-4px 0 14px;"><div class="ic">🎓</div><div class="tx"><b>${e(x(U.cursoConcl))}</b>${m.certificado ? `<small>${e(x(U.codigo))}: <code>${e(m.certificado.codigo)}</code></small>` : ''}</div><button class="btn-gold mini" onclick="EA_CERT.escola(${Number(CURRENT_CLASS.id)}, ${Number(s.id)}, '${m.id}')">${e(x(U.baixarDiploma))}</button></div>` : ''}`).join('')}`;
  };
  // relatórios: mapa de dúvidas
  const _rel = window.goToRelatorios;
  window.goToRelatorios = async function () {
    await _rel.apply(this, arguments);
    const v = document.getElementById('view-relatorios'); if (!v || v.style.display === 'none') return;
    let box = document.getElementById('ap-mapa');
    if (!box) { box = document.createElement('div'); box.id = 'ap-mapa'; box.className = 'course-hero ap-mapa'; box.setAttribute('data-notr', ''); const ref = document.getElementById('report-classes'); ref.parentNode.insertBefore(box, ref); }
    box.innerHTML = '<div class="tlt-carregando">⏳</div>';
    try {
      const d = await apiFetch('/reports/duvidas');
      const max = Math.max(1, ...d.aulas.map((a) => a.erros));
      box.innerHTML = `<div class="info" style="width:100%;"><h3 style="margin-bottom:4px;">${e(x(U.mapa))}</h3><p class="ea-dica">${e(x(U.mapaTx))}</p>
        ${d.aulas.length ? `<h4 class="ap-h4">${e(x(U.aulasMais))}</h4><div class="ap-barras">${d.aulas.slice(0, 8).map((a) => `<div class="ap-bl"><span>${e(titulo(a.aula))}</span><div class="b"><i style="width:${(a.erros / max) * 100}%"></i></div><b>${a.erros}</b></div>`).join('')}</div>
          <h4 class="ap-h4">${e(x(U.perguntas))}</h4><ol class="ap-perg">${d.perguntas.map((p) => `<li>${e(p.pergunta)} <span class="cinza">· ${e(titulo(p.aula))} · ${CANAL[p.canal] || ''} · ${p.erros} ${e(x(U.erros))}</span></li>`).join('')}</ol>` : `<p class="ea-dica">${e(x(U.semDados))}</p>`}
        <h4 class="ap-h4">${e(x(U.emReforco))}</h4>${d.reforco.length ? `<ul class="ap-perg">${d.reforco.map((r) => `<li>🔁 <b>${e(r.estudante)}</b> <span class="cinza">· ${e(r.turma)} · ${e(r.chave.startsWith('prova-') ? x(U.prova) : titulo(r.chave))}</span></li>`).join('')}</ul>` : `<p class="ea-dica">${e(x(U.ninguem))}</p>`}</div>`;
    } catch (_) { box.remove(); }
  };
})();
