/* Evolution America — níveis de aprendizagem em cada aula: 🟢 Fácil · 🟡 Intermediário · 🔴 Difícil.
   • O nível muda o texto (explicação fácil com palavras do dia a dia, ou aprofundamento com desafio) e o vídeo.
   • Cada curso começa no nível que combina com a idade (IA Explorer e IA Builder começam no Fácil);
     o estudante troca quando quiser e a escolha fica salva neste aparelho, por curso.
   • Vídeos por nível: o Painel escolhe um vídeo Fácil, Intermediário e Difícil para cada aula e idioma.
     Nos cursos infantis nunca aparece vídeo de outro nível no lugar do Fácil. */
'use strict';
(function () {
  const L = (window.EA && EA.lang) || 'pt-BR';
  const I = { 'pt-BR': 0, en: 1, es: 2 }[L] || 0;
  const D = {
    nivel: ['Nível', 'Level', 'Nivel'],
    facil: ['🟢 Fácil', '🟢 Easy', '🟢 Fácil'], intermediario: ['🟡 Intermediário', '🟡 Intermediate', '🟡 Intermedio'], dificil: ['🔴 Difícil', '🔴 Advanced', '🔴 Difícil'],
    dicaF: ['Para quem está começando: palavras simples e exemplos do dia a dia.', 'For beginners: simple words and everyday examples.', 'Para quien empieza: palabras simples y ejemplos cotidianos.'],
    dicaI: ['Para quem já conhece um pouco: a aula completa.', 'For those who know a little: the full lesson.', 'Para quien ya conoce un poco: la clase completa.'],
    dicaD: ['Para quem já entende e quer ir mais fundo, com desafio.', 'For those who already understand and want to go deeper, with a challenge.', 'Para quien ya entiende y quiere profundizar, con desafío.'],
    boxF: ['🟢 Explicação fácil', '🟢 Easy explanation', '🟢 Explicación fácil'], boxD: ['🔴 Para ir mais fundo', '🔴 Going deeper', '🔴 Para profundizar'],
    recolher: ['Recolher a explicação completa', 'Hide the full explanation', 'Ocultar la explicación completa'],
    completa: ['📖 Ver a explicação completa (nível Intermediário)', '📖 See the full explanation (Intermediate level)', '📖 Ver la explicación completa (nivel Intermedio)'],
    desenho: ['Desenho animado do EVO, feito pela Evolution America para esta aula.', 'EVO cartoon, made by Evolution America for this lesson.', 'Dibujo animado de EVO, hecho por Evolution America para esta clase.'],
    facilV: ['Vídeo do nível Fácil: a aula com palavras do dia a dia e uma missão curta.', 'Easy level video: the lesson in everyday words with a short mission.', 'Video del nivel Fácil: la clase con palabras cotidianas y una misión corta.'],
    dificil: ['Vídeo do nível Difícil: a aula mais a fundo, com desafio no final.', 'Advanced level video: the lesson in more depth, with a challenge at the end.', 'Video del nivel Difícil: la clase más a fondo, con desafío al final.'],
    proprio: ['Vídeo da aula, produzido pela Evolution America com a narração natural.', 'Lesson video, produced by Evolution America with natural narration.', 'Video de la clase, producido por Evolution America con narración natural.'],
    comLegenda: ['Vídeo em inglês com legenda em português (se a legenda não aparecer, toque em CC no vídeo).', 'English video.', 'Video en inglés con subtítulos en español (si no aparecen, toca CC en el video).'],
    semVideoNivel: ['O vídeo do nível {n} desta aula ainda não foi escolhido.', 'The {n} video for this lesson has not been chosen yet.', 'El video del nivel {n} de esta clase todavía no fue elegido.'],
    usandoInter: ['Mostrando o vídeo do nível Intermediário enquanto o do nível {n} não é escolhido.', 'Showing the Intermediate video until the {n} one is chosen.', 'Mostrando el video del nivel Intermedio mientras no se elige el de nivel {n}.'],
    colocar: ['🎬 Colocar vídeo {n}', '🎬 Add {n} video', '🎬 Poner video {n}'], trocar: ['🎬 Trocar vídeo {n}', '🎬 Change {n} video', '🎬 Cambiar video {n}'],
    buscar: ['🔎 Buscar vídeo {n} no YouTube', '🔎 Search {n} video on YouTube', '🔎 Buscar video {n} en YouTube'], sem: ['🚫 Sem vídeo', '🚫 No video', '🚫 Sin video'],
    sug: ['Sugestão automática — confira o vídeo', 'Automatic suggestion — check the video', 'Sugerencia automática — revisa el video'],
    dicaDono: ['Escolha vídeos curtos, com linguagem adequada à idade do curso. Fácil: quem nunca viu IA. Intermediário: quem conhece um pouco. Difícil: quem quer aprofundar.', 'Pick short videos with language suited to the course age. Easy: never seen AI. Intermediate: knows a little. Advanced: wants to go deeper.', 'Elige videos cortos, con lenguaje adecuado a la edad del curso. Fácil: nunca vio IA. Intermedio: conoce un poco. Difícil: quiere profundizar.'],
    salvo: ['Vídeo salvo!', 'Video saved!', '¡Video guardado!'], link: ['Link do vídeo (YouTube ou Vimeo)', 'Video link (YouTube or Vimeo)', 'Enlace del video (YouTube o Vimeo)'],
  };
  const t = (k, v) => { let s = D[k][I] || D[k][0]; if (v) Object.keys(v).forEach((n) => { s = s.split('{' + n + '}').join(v[n]); }); return s; };
  const e = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const NIVEIS = ['facil', 'intermediario', 'dificil'];
  const INFANTIL = (m) => m === 'm1' || m === 'm2';
  const PADRAO = { m1: 'facil', m2: 'facil', m3: 'intermediario', m4: 'intermediario', m5: 'intermediario', m6: 'dificil' };
  const nomeNivel = (n) => t(n).replace(/^\S+\s/, '');
  function nivelDe(m) { let v = null; try { v = localStorage.getItem('ea-nivel-' + m); } catch (_) {} return NIVEIS.includes(v) ? v : (PADRAO[m] || 'intermediario'); }
  function salvaNivel(m, n) { try { localStorage.setItem('ea-nivel-' + m, n); } catch (_) {} }

  // aula aberta agora (escola e estudante)
  let AULA = null;
  const _gl = window.goToLesson;
  window.goToLesson = goToLesson = async function (mi, li) { const m = COURSE.modules[mi]; if (m) AULA = m.id + '-l' + (li + 1); const r = await _gl.apply(this, arguments); poeSeletor('view-lesson'); return r; };
  if (typeof window.openStudentLesson === 'function') {
    const _os = window.openStudentLesson;
    window.openStudentLesson = function (key) { AULA = key; const r = _os.apply(this, arguments); setTimeout(() => poeSeletor('student-view-lesson'), 0); return r; };
  }
  const modAtual = () => (AULA || 'm1-l1').split('-')[0];

  /* ---------- seletor de nível (acima das abas) ---------- */
  function poeSeletor(viewId) {
    const v = document.getElementById(viewId); if (!v || !AULA) return;
    const tabs = v.querySelector('.tabs'); if (!tabs) return;
    let bar = v.querySelector('.ea-niveis');
    if (!bar) { bar = document.createElement('div'); bar.className = 'ea-niveis'; bar.setAttribute('data-notr', ''); tabs.insertAdjacentElement('beforebegin', bar); }
    const n = nivelDe(modAtual());
    bar.innerHTML = `<span class="ea-niveis-rot">${e(t('nivel'))}:</span>${NIVEIS.map((x) => `<button type="button" class="${x === n ? 'on' : ''}" data-n="${x}" title="${e(t(x === 'facil' ? 'dicaF' : x === 'dificil' ? 'dicaD' : 'dicaI'))}">${e(t(x))}</button>`).join('')}<small>${e(t(n === 'facil' ? 'dicaF' : n === 'dificil' ? 'dicaD' : 'dicaI'))}</small>`;
    bar.querySelectorAll('[data-n]').forEach((b) => { b.onclick = () => { salvaNivel(modAtual(), b.dataset.n); poeSeletor(viewId); recarregaAba(viewId); }; });
    aplicaTexto(viewId);
  }
  // volta a desenhar a aba aberta com o nível novo
  function recarregaAba(viewId) {
    const ativa = document.querySelector('#' + viewId + ' .tab-btn.active');
    const ch = ativa ? ativa.dataset.ch : 'visual';
    if (viewId === 'student-view-lesson') { if (typeof switchStudentTab === 'function') switchStudentTab(ch); }
    else { if (AULA) redesenha(AULA); const vp = document.querySelector('#lesson-content .tab-panel[data-ch="visual"]'); if (vp) vp.dataset.nivel = ''; }
    setTimeout(() => aplicaTexto(viewId), 30);
  }

  /* ---------- texto por nível (aba Visual) ---------- */
  function aplicaTexto(viewId) {
    const v = document.getElementById(viewId); if (!v || !AULA) return;
    const raiz = v.querySelector(viewId === 'student-view-lesson' ? '#student-lesson-content' : '#lesson-content'); if (!raiz || !raiz.firstElementChild) return;
    // a escola recebe os 4 canais de uma vez (um painel por aba); o estudante recebe só a aba aberta
    let box = raiz.querySelector('.tab-panel[data-ch="visual"]');
    if (!box) { const ativa = v.querySelector('.tab-btn.active'); if (!ativa || ativa.dataset.ch !== 'visual') return; box = raiz; }
    if (!box.firstElementChild) return;
    const n = nivelDe(modAtual()), txt = (window.EA_NIVEIS_TXT || {})[AULA];
    const marca = n + '|' + AULA;
    if (box.dataset.nivel === marca && box.querySelector('.ea-nivel-box, .ea-nivel-sem')) return;
    // desfaz o que havia
    const det = box.querySelector(':scope > details.ea-nivel-completa');
    if (det) { while (det.childNodes.length > 1) box.insertBefore(det.childNodes[1], det); det.remove(); }
    box.querySelectorAll(':scope > .ea-nivel-box').forEach((x) => x.remove());
    box.dataset.nivel = marca;
    if (!txt || n === 'intermediario') { if (!box.querySelector('.ea-nivel-sem')) { const s = document.createElement('span'); s.className = 'ea-nivel-sem'; s.hidden = true; box.prepend(s); } return; }
    const card = document.createElement('div'); card.className = 'ea-nivel-box ' + n; card.setAttribute('data-notr', '');
    const rot = ((window.EA_ROTEIROS || {})[n === 'facil' ? 'f' : 'd'] || {})[AULA];
    const corpo = rot ? rot.slice(1).map((p, k, arr) => `<p class="${k === arr.length - 1 ? 'ea-nivel-desafio' : ''}">${e(p[I] || p[0])}</p>`).join('') : `<p>${e(txt[n === 'facil' ? 'f' : 'd'][I] || txt[n === 'facil' ? 'f' : 'd'][0])}</p>`;
    card.innerHTML = `<b>${e(t(n === 'facil' ? 'boxF' : 'boxD'))}</b>${corpo}`;
    if (n === 'facil') {
      // começa fechada: um toque abre (o rótulo vira "Recolher") e a tela desce até o começo da explicação
      const d = document.createElement('details'); d.className = 'ea-nivel-completa';
      d.innerHTML = `<summary><span class="ea-ab">${e(t('completa'))}</span><span class="ea-fe">${e(t('recolher'))}</span></summary>`;
      d.addEventListener('toggle', () => { if (d.open) { const alvo = d; setTimeout(() => { try { alvo.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (_) { alvo.scrollIntoView(); } }, 60); d.classList.add('ea-brilho'); setTimeout(() => d.classList.remove('ea-brilho'), 1200); } });
      [...box.childNodes].forEach((c) => { if (!(c.classList && c.classList.contains('ea-nivel-sem'))) d.appendChild(c); });
      box.appendChild(card); box.appendChild(d);
    } else box.prepend(card);
  }
  ['lesson-content', 'student-lesson-content'].forEach((id) => {
    const el = document.getElementById(id); if (!el) return;
    new MutationObserver(() => { clearTimeout(el._nv); el._nv = setTimeout(() => { el.dataset.nivel = ''; const vp = el.querySelector('.tab-panel[data-ch="visual"]'); if (vp) vp.dataset.nivel = ''; aplicaTexto(id === 'lesson-content' ? 'view-lesson' : 'student-view-lesson'); }, 40); }).observe(el, { childList: true });
  });

  /* ---------- vídeo por nível ---------- */
  const chaveApi = (key, n) => (n === 'intermediario' ? key : key + '@' + n);
  function busca(key, n) {
    const m = key.split('-')[0], tit = (typeof tituloAula === 'function' ? tituloAula(key) : key);
    const Q = {
      'pt-BR': INFANTIL(m) ? { facil: ' para crianças desenho animado', intermediario: ' para crianças explicação', dificil: ' explicação para adolescentes' } : { facil: ' para iniciantes explicação simples', intermediario: ' explicação', dificil: ' aprofundado' },
      en: INFANTIL(m) ? { facil: ' for kids cartoon', intermediario: ' for kids explained', dificil: ' explained for teens' } : { facil: ' for beginners simple explanation', intermediario: ' explained', dificil: ' in depth' },
      es: INFANTIL(m) ? { facil: ' para niños dibujos animados', intermediario: ' para niños explicación', dificil: ' explicación para adolescentes' } : { facil: ' para principiantes explicación sencilla', intermediario: ' explicación', dificil: ' a fondo' },
    }[L] || {};
    return 'https://www.youtube.com/results?search_query=' + encodeURIComponent(tit + (Q[n] || ''));
  }
  // Fácil do IA Explorer (crianças): desenho animado próprio do EVO, um por aula, nos 3 idiomas (o dono pode trocar em cada aula).
  const DESENHO = (key) => /^m1-l[1-5]$/.test(key) ? { tipo: 'mp4', src: 'video/desenhos/' + L + '/' + key + '.mp4?v=3', desenho: true, sugestao: true, nivel: 'facil' } : null;
  const VIDEO_FACIL_INFANTIL = { 'pt-BR': {}, en: {}, es: {} }; // (antes: YouTube; agora o desenho próprio vale para todos os idiomas)
  const PROPRIO = (key) => /^m[1-6]-l[1-5]$/.test(key) ? { tipo: 'mp4', src: 'video/aulas/' + L + '/' + key + '.mp4?v=2', proprio: true, nivel: 'todos' } : null;
  // nível Difícil: vídeo próprio com roteiro mais aprofundado (não repete o do Intermediário)
  const DIF_PRONTO = { 'pt-BR': 1, en: 1, es: 1 }; // idiomas com os vídeos do Difícil já gerados
  const PROPRIO_D = (key) => DIF_PRONTO[L] && /^m[1-6]-l[1-5]$/.test(key) ? { tipo: 'mp4', src: 'video/aulas-dificil/' + L + '/' + key + '.mp4?v=1', proprio: true, dificil: true, nivel: 'dificil' } : null;
  // nível Fácil dos cursos a partir do IA Builder: vídeo próprio com linguagem do dia a dia
  const FAC_PRONTO = { 'pt-BR': 1, en: 1, es: 1 }; // idiomas com os vídeos do Fácil já gerados
  const PROPRIO_F = (key) => FAC_PRONTO[L] && /^m[2-6]-l[1-5]$/.test(key) ? { tipo: 'mp4', src: 'video/aulas-facil/' + L + '/' + key + '.mp4?v=1', proprio: true, facilV: true, nivel: 'facil' } : null;
  function achaVideo(key, n) {
    const reg = (window.VIDEOS || (typeof VIDEOS !== 'undefined' ? VIDEOS : {}) || {});
    const pega = (k) => { const r = reg[k] || {}; return r[L] || r['pt-BR'] || null; };
    const infantilFacil = n === 'facil' && INFANTIL(key.split('-')[0]);
    const regN = reg[chaveApi(key, n)] || {};
    // criança no Fácil: o vídeo escolhido no idioma dela vem primeiro; só usa o de outro idioma se não houver sugestão no idioma dela
    const proprio = infantilFacil ? (regN[L] || ((VIDEO_FACIL_INFANTIL[L] || {})[key] ? null : regN['pt-BR'] || null)) : pega(chaveApi(key, n));
    if (proprio) return proprio.tipo === 'nenhum' ? { nenhum: true } : { ...proprio, nivel: n };
    if (n === 'facil' && INFANTIL(key.split('-')[0])) { // criança: só vídeo infantil escolhido para o nível Fácil
      const sf = (VIDEO_FACIL_INFANTIL[L] || {})[key];
      return sf ? { tipo: 'youtube', id: sf.id, cc: sf.cc || null, inicio: 0, sugestao: true, nivel: 'facil' } : (DESENHO(key) || PROPRIO(key));
    }
    if (n === 'dificil') { const pd = PROPRIO_D(key); if (pd) return pd; }
    if (n === 'facil') { const pf = PROPRIO_F(key); if (pf) return pf; }
    const inter = pega(key);
    if (inter && inter.tipo !== 'nenhum') return { ...inter, nivel: 'intermediario', emprestado: n !== 'intermediario' };
    if (inter && inter.tipo === 'nenhum') return n === 'intermediario' ? { nenhum: true } : null;
    // vídeo próprio da aula (produção Evolution America: slides + narração natural), em todos os níveis e idiomas
    const pr = PROPRIO(key); if (pr) return pr;
    const sg = typeof VIDEO_SUGESTAO !== 'undefined' ? VIDEO_SUGESTAO[key] : null;
    return sg ? { tipo: 'youtube', id: sg, inicio: 0, sugestao: true, nivel: 'intermediario', emprestado: n !== 'intermediario' } : null;
  }
  function painel(key) {
    const n = nivelDe(key.split('-')[0]), v = achaVideo(key, n);
    const dono = IS_OWNER && !IS_STUDENT, nm = nomeNivel(n);
    const meu = (() => { const r = ((typeof VIDEOS !== 'undefined' && VIDEOS) || {})[chaveApi(key, n)] || {}; return r[L] || r['pt-BR']; })();
    const acoes = dono ? `<div class="ea-aula-voz" data-notr>
        <button type="button" class="btn-primary mini" data-nv="por">${e(meu && meu.tipo !== 'nenhum' ? t('trocar', { n: nm }) : t('colocar', { n: nm }))}</button>
        <a class="btn-ghost mini ea-bt-link" target="_blank" rel="noopener" href="${e(busca(key, n))}">${e(t('buscar', { n: nm }))}</a>
        ${meu ? `<button type="button" class="btn-ghost mini" data-nv="tirar">↺</button>` : `<button type="button" class="btn-ghost mini" data-nv="nenhum">${e(t('sem'))}</button>`}
        ${v && v.sugestao ? `<span class="ea-badge ouro">${e(t('sug'))}</span>` : ''}
      </div><p class="ea-dica" data-notr style="margin:4px 0 10px;">${e(t('dicaDono'))}</p>` : '';
    if (!v || v.nenhum) return `<div class="ea-video" data-k="${key}" data-notr>${acoes}<div class="soon-box"><div class="ic">🎬</div><p>${e(t('semVideoNivel', { n: nm }))}</p></div></div>`;
    if (v.tipo === 'mp4') return `<div class="ea-video" data-k="${key}" data-notr>${acoes}<p class="ea-dica" style="margin:0 0 8px;">${v.desenho ? '🎨 ' + e(t('desenho')) : v.facilV ? '🟢 ' + e(t('facilV')) : v.dificil ? '🔴 ' + e(t('dificil')) : '🎬 ' + e(t('proprio'))}</p><div class="ea-video-moldura"><video src="${e(v.src)}"${v.desenho || v.proprio ? ` poster="${e(v.src.replace('.mp4', '.jpg'))}"` : ''} controls preload="metadata" playsinline style="width:100%;height:100%;background:#0b1d22;border-radius:12px;"></video></div></div>`;
    const src = v.tipo === 'vimeo' ? `https://player.vimeo.com/video/${v.id}` : `https://www.youtube-nocookie.com/embed/${v.id}?rel=0&modestbranding=1${v.inicio ? '&start=' + v.inicio : ''}${v.cc ? '&cc_load_policy=1&cc_lang_pref=' + v.cc + '&hl=' + v.cc : ''}`;
    return `<div class="ea-video" data-k="${key}" data-notr>${acoes}${v.emprestado ? `<p class="ea-dica" style="margin:0 0 8px;">ℹ️ ${e(t('usandoInter', { n: nm }))}</p>` : ''}${v.cc ? `<p class="ea-dica" style="margin:0 0 8px;">💬 ${e(t('comLegenda'))}</p>` : ''}<div class="ea-video-moldura"><iframe src="${src}" title="${e(typeof tituloAula === 'function' ? tituloAula(key) : key)}" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></div></div>`;
  }
  function liga(key) {
    document.querySelectorAll('.ea-video[data-k="' + key + '"]').forEach((el) => {
      const n = nivelDe(key.split('-')[0]), k2 = chaveApi(key, n);
      el.querySelectorAll('[data-nv]').forEach((b) => { b.onclick = async () => {
        let url = '';
        if (b.dataset.nv === 'por') { const r = await eaForm({ titulo: t('colocar', { n: nomeNivel(n) }).replace('🎬 ', ''), icone: '🎬', texto: t('dicaDono'), ok: T('Salvar'), campos: [{ id: 'url', rotulo: t('link'), obrigatorio: true, placeholder: 'https://www.youtube.com/watch?v=...', max: 300 }] }); if (!r) return; url = r.url; }
        if (b.dataset.nv === 'nenhum') url = 'nenhum';
        try { await apiFetch('/owner/videos/' + encodeURIComponent(k2), { method: 'PUT', body: JSON.stringify({ lang: L, url }) }); if (typeof carregaVideos === 'function') await carregaVideos(); redesenha(key); showToast('✅ ' + t('salvo')); }
        catch (err) { showToast('⚠️ ' + ((err && err.message) || T('Não foi possível salvar.'))); }
      }; });
    });
  }
  function redesenha(key) { document.querySelectorAll('.ea-video[data-k="' + key + '"]').forEach((el) => { el.outerHTML = painel(key); }); liga(key); }
  if (typeof renderVideoPanel === 'function') {
    renderVideoPanel = function (key) {
      if (typeof VIDEOS === 'undefined' || !VIDEOS) { carregaVideos().then(() => redesenha(key)); return `<div class="ea-video" data-k="${key}"><div class="tlt-carregando">⏳</div></div>`; }
      setTimeout(() => liga(key), 0);
      return painel(key);
    };
  }
  window.EA_NIVEL = { nivelDe, salvaNivel, achaVideo };
})();
