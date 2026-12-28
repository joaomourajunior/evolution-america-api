/* Evolution America — vitrine dos cursos no estilo "streaming".
   Na escola, a página do caminho mostra um destaque grande e, para cada curso, uma fileira de capas:
   a capa do módulo (abre direto a aula certa) e as capas de cada aula, na ordem do passo a passo.
   Dentro da aula aparece a barra "passo a passo" do módulo, com a aula anterior e a próxima. */
'use strict';
(function () {
  const L = (window.EA && EA.lang) || 'pt-BR';
  const D = {
    tag: { 'pt-BR': 'Caminho completo · IA', en: 'Full path · AI', es: 'Camino completo · IA' },
    cert: { 'pt-BR': 'certificado a cada curso', en: 'certificate for each course', es: 'certificado por cada curso' },
    sequencia: { 'pt-BR': '🔒 Para o estudante, tudo abre em sequência: cada aula depois do checkpoint da anterior, e cada curso depois que o anterior é concluído com certificado. A equipe da escola vê tudo para preparar as aulas.', en: '🔒 For students, everything opens in order: each lesson after the previous checkpoint, and each course after the previous one is completed with a certificate. School staff see everything to prepare lessons.', es: '🔒 Para el estudiante, todo se abre en secuencia: cada clase después del checkpoint de la anterior, y cada curso después de concluir el anterior con certificado. El equipo de la escuela ve todo para preparar las clases.' },
    abreApos: { 'pt-BR': '🔒 abre após o curso {n}', en: '🔒 opens after course {n}', es: '🔒 se abre después del curso {n}' },
    abreCk: { 'pt-BR': '🔒 após checkpoint da aula {n}', en: '🔒 after lesson {n} checkpoint', es: '🔒 tras el checkpoint de la clase {n}' },
    certCurso: { 'pt-BR': '🎓 certificado ao concluir', en: '🎓 certificate on completion', es: '🎓 certificado al concluir' },
    formador: { 'pt-BR': '👩‍🏫 forma professores de IA', en: '👩‍🏫 trains AI teachers', es: '👩‍🏫 forma profesores de IA' },
    comecar: { 'pt-BR': '▶ Começar', en: '▶ Start', es: '▶ Empezar' },
    continuar: { 'pt-BR': '▶ Continuar', en: '▶ Continue', es: '▶ Continuar' },
    apostila: { 'pt-BR': '📘 Apostila (PDF)', en: '📘 Handbook (PDF)', es: '📘 Apostilla (PDF)' },
    cursos: { 'pt-BR': 'cursos', en: 'courses', es: 'cursos' },
    aulas: { 'pt-BR': 'aulas', en: 'lessons', es: 'clases' },
    canais: { 'pt-BR': '3 canais por aula', en: '3 channels per lesson', es: '3 canales por clase' },
    curso: { 'pt-BR': 'Curso', en: 'Course', es: 'Curso' },
    modulo: { 'pt-BR': 'Módulo', en: 'Module', es: 'Módulo' },
    aula: { 'pt-BR': 'Aula', en: 'Lesson', es: 'Clase' },
    abrir: { 'pt-BR': 'Abrir módulo', en: 'Open module', es: 'Abrir módulo' },
    bloq: { 'pt-BR': 'Não liberado na escola', en: 'Not enabled at the school', es: 'No habilitado en la escuela' },
    feita: { 'pt-BR': 'Concluída', en: 'Completed', es: 'Concluida' },
    passos: { 'pt-BR': 'Passo a passo do módulo', en: 'Module step by step', es: 'Paso a paso del módulo' },
    ant: { 'pt-BR': '← Aula anterior', en: '← Previous lesson', es: '← Clase anterior' },
    prox: { 'pt-BR': 'Próxima aula →', en: 'Next lesson →', es: 'Siguiente clase →' },
    vitrine: { 'pt-BR': '← Voltar às capas', en: '← Back to covers', es: '← Volver a las portadas' },
    breve: { 'pt-BR': 'Em breve', en: 'Coming soon', es: 'Pronto' },
  };
  const x = (k) => D[k][L] || D[k]['pt-BR'];
  const e = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const foto = (m) => 'assets/capas/foto-ia-' + m.id + '.webp?v=2';
  const liberado = (m) => (typeof moduloLiberado !== 'function') || !API_AVAILABLE || moduloLiberado(m.id);
  const proxima = (m) => { const i = m.lessons.findIndex((l) => l.ready && !l.completed); return i < 0 ? 0 : i; };

  // abre o módulo direto na aula do passo a passo (a primeira que ainda não foi concluída)
  window.vitrineAbre = function (idx, li) {
    const m = COURSE.modules[idx]; if (!m) return;
    if (!liberado(m)) { goToModule(idx); return; } // mostra o aviso de curso não liberado
    goToLesson(idx, li == null ? proxima(m) : li);
  };

  function destaque() {
    const mods = COURSE.modules.filter(liberado);
    const m = mods.find((mm) => mm.lessons.some((l) => l.completed && mm.lessons.some((o) => !o.completed))) || mods[0] || COURSE.modules[0];
    const idx = COURSE.modules.indexOf(m), comecou = m.lessons.some((l) => l.completed);
    const totalAulas = COURSE.modules.reduce((a, mm) => a + mm.lessons.length, 0);
    return `<div class="vt-hero" style="background-image:url('${foto(m)}')">
      <div class="vt-hero-tx">
        <div class="vt-tag">${e(x('tag'))}</div>
        <h1>${e(COURSE.title)}</h1>
        <p>${e(COURSE.desc)}</p>
        <div class="vt-chips"><span>📚 ${COURSE.modules.length} ${e(x('cursos'))}</span><span>🎬 ${totalAulas} ${e(x('aulas'))}</span><span>👁 🎧 ✋ ${e(x('canais'))}</span><span>🎓 ${e(x('cert'))}</span></div>
        <div class="vt-bts"><button type="button" class="vt-play" onclick="vitrineAbre(${idx})">${e(comecou ? x('continuar') : x('comecar'))} · ${e(m.levelLabel)}</button>
        <button type="button" class="vt-sec" onclick="gerarApostila()">${e(x('apostila'))}</button></div>
      </div></div><p class="vt-seq">${e(x('sequencia'))}</p>`;
  }

  function fileira(m, idx) {
    const ok = liberado(m), feitas = m.lessons.filter((l) => l.completed).length, pct = Math.round(feitas / Math.max(1, m.lessons.length) * 100);
    const capaMod = `<button type="button" class="vt-card vt-mod ${ok ? '' : 'bloq'}" onclick="vitrineAbre(${idx})" aria-label="${e(x('abrir'))}: ${e(m.title)}">
        <span class="vt-img" style="background-image:url('${foto(m)}')"></span>
        <span class="vt-ov"><small>${e(x('modulo'))} 1</small><b>${e(m.title)}</b><i>🎬 ${m.lessons.length} ${e(x('aulas'))}${feitas ? ' · ' + pct + '%' : ''} · ${e(idx === COURSE.modules.length - 1 ? x('formador') : x('certCurso'))}</i>${idx > 0 ? `<i class="vt-cad">${e(x('abreApos').replace('{n}', idx))}</i>` : ''}</span>
        <span class="vt-playic">${ok ? '▶' : '🔒'}</span>
        ${feitas ? `<span class="vt-barra"><span style="width:${pct}%"></span></span>` : ''}
      </button>`;
    const aulas = m.lessons.map((l, li) => `<button type="button" class="vt-card vt-aula ${ok ? '' : 'bloq'} ${l.completed ? 'feita' : ''}" onclick="vitrineAbre(${idx}, ${li})">
        <span class="vt-img" style="background-image:url('${foto(m)}');background-position:${[15, 40, 65, 90][li % 4]}% 50%"></span>
        <span class="vt-num">${li + 1}</span>
        <span class="vt-ov"><small>${e(x('aula'))} ${li + 1} · ⏱ ${e(l.duration || '')}</small><b>${e(l.title)}</b>${li > 0 && !l.completed ? `<i class="vt-cad">${e(x('abreCk').replace('{n}', li))}</i>` : ''}${l.completed ? `<i>✅ ${e(x('feita'))}</i>` : (!l.ready ? `<i>${e(x('breve'))}</i>` : '')}</span>
        <span class="vt-playic">${ok ? '▶' : '🔒'}</span>
      </button>`).join('');
    return `<section class="vt-fileira ${ok ? '' : 'bloq'}">
      <h3><span class="vt-n">${e(x('curso'))} ${idx + 1}</span> ${e(m.levelLabel)}${m.ageRange ? ` <small>· ${e(m.ageRange)}</small>` : ''}${ok ? '' : ` <span class="ea-badge cinza">🔒 ${e(x('bloq'))}</span>`}</h3>
      <div class="vt-trilho">${capaMod}${aulas}</div></section>`;
  }

  const _render = window.renderCourse;
  window.renderCourse = renderCourse = function () {
    _render();
    const v = document.getElementById('view-course'); if (!v) return;
    v.classList.add('vt-on');
    let box = document.getElementById('ea-vitrine');
    if (!box) { box = document.createElement('div'); box.id = 'ea-vitrine'; box.setAttribute('data-notr', ''); v.insertAdjacentElement('afterbegin', box); }
    box.innerHTML = destaque() + COURSE.modules.map(fileira).join('');
  };

  // dentro da aula: barra do passo a passo do módulo, com anterior e próxima
  const _aula = window.goToLesson;
  window.goToLesson = goToLesson = async function (mi, li) {
    const r = await _aula(mi, li);
    const m = COURSE.modules[mi], head = document.querySelector('#view-lesson .lesson-head');
    if (!m || !head) return r;
    let bar = document.getElementById('ea-passos');
    if (!bar) { bar = document.createElement('div'); bar.id = 'ea-passos'; bar.setAttribute('data-notr', ''); head.insertAdjacentElement('beforebegin', bar); }
    bar.innerHTML = `<div class="ps-top"><button type="button" class="btn-ghost mini" onclick="goToCourse()">${e(x('vitrine'))}</button><b>${e(x('passos'))} · ${e(m.levelLabel)}</b></div>
      <div class="ps-lista">${m.lessons.map((l, i) => `<button type="button" class="ps ${i === li ? 'on' : ''} ${l.completed ? 'feita' : ''}" onclick="vitrineAbre(${mi}, ${i})"><span>${l.completed ? '✓' : i + 1}</span><em>${e(l.title)}</em></button>`).join('<i class="ps-seta"></i>')}</div>
      <div class="ps-nav">${li > 0 ? `<button type="button" class="btn-ghost mini" onclick="vitrineAbre(${mi}, ${li - 1})">${e(x('ant'))}</button>` : '<span></span>'}${li < m.lessons.length - 1 ? `<button type="button" class="btn-primary mini" onclick="vitrineAbre(${mi}, ${li + 1})">${e(x('prox'))}</button>` : ''}</div>`;
    return r;
  };
})();
