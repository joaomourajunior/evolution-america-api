/* Evolution America — voz da narração.
   Todas as narrações (aulas de todos os cursos e módulos, e o TLT Fácil) usam vozes neurais
   gravadas em arquivo, com som humano: uma feminina e uma masculina em cada idioma.
   Nenhuma voz robótica do aparelho é usada. A escolha e a velocidade ficam salvas no aparelho. */
'use strict';
(function () {
  const L = (window.EA && EA.lang) || 'pt-BR';
  const VER = '4';
  const U = {
    titulo: { 'pt-BR': 'Voz da narração', en: 'Narration voice', es: 'Voz de la narración' },
    texto: { 'pt-BR': '6 vozes femininas e 6 masculinas, naturais, com som humano. Toque em ▶ para ouvir e em Usar para escolher. Fica salvo neste aparelho.', en: '6 female and 6 male natural, human-sounding voices. Tap ▶ to listen and Use to pick one. It is saved on this device.', es: '6 voces femeninas y 6 masculinas, naturales, con sonido humano. Toca ▶ para escuchar y Usar para elegir. Queda guardado en este dispositivo.' },
    feminina: { 'pt-BR': 'Voz feminina', en: 'Female voice', es: 'Voz femenina' },
    masculina: { 'pt-BR': 'Voz masculina', en: 'Male voice', es: 'Voz masculina' },
    natural: { 'pt-BR': 'Natural · som humano', en: 'Natural · human sound', es: 'Natural · sonido humano' },
    todas: { 'pt-BR': '✓ Natural · já narra todas as aulas', en: '✓ Natural · narrates every lesson', es: '✓ Natural · ya narra todas las clases' },
    soAmostra: { 'pt-BR': 'Natural · ouça a amostra', en: 'Natural · listen to the sample', es: 'Natural · escucha la muestra' },
    breve: { 'pt-BR': 'em breve', en: 'soon', es: 'pronto' },
    usar: { 'pt-BR': 'Usar', en: 'Use', es: 'Usar' },
    usando: { 'pt-BR': '✓ Em uso', en: '✓ In use', es: '✓ En uso' },
    vel: { 'pt-BR': 'Velocidade', en: 'Speed', es: 'Velocidad' },
    fechar: { 'pt-BR': 'Pronto', en: 'Done', es: 'Listo' },
    abaF: { 'pt-BR': '👩 Femininas', en: '👩 Female', es: '👩 Femeninas' }, abaM: { 'pt-BR': '👨 Masculinas', en: '👨 Male', es: '👨 Masculinas' },
    minha: { 'pt-BR': '🎙️ Sua própria voz nas aulas', en: '🎙️ Your own voice in the lessons', es: '🎙️ Tu propia voz en las clases' },
    minhaTx: { 'pt-BR': 'Abra a aula, toque na aba Auditivo e em “🎙️ Gravar minha voz nesta aula”. Leia o texto da aula com calma, ouça e salve. Sua gravação passa a tocar para todos os estudantes daquela aula, no lugar da voz natural (dá para regravar ou apagar quando quiser).', en: 'Open the lesson, tap the Audio tab and “🎙️ Record my voice for this lesson”. Read the lesson text calmly, listen and save. Your recording then plays for every student in that lesson instead of the natural voice (you can re-record or delete it anytime).', es: 'Abre la clase, toca la pestaña Auditivo y “🎙️ Grabar mi voz en esta clase”. Lee el texto con calma, escucha y guarda. Tu grabación suena para todos los estudiantes de esa clase en lugar de la voz natural (puedes volver a grabar o borrar cuando quieras).' },
    irGravar: { 'pt-BR': '🎙️ Gravar nesta aula agora', en: '🎙️ Record in this lesson now', es: '🎙️ Grabar en esta clase ahora' },
    prontas: { 'pt-BR': '{n} prontas para todas as aulas; as outras chegam em breve.', en: '{n} ready for every lesson; the others are coming soon.', es: '{n} listas para todas las clases; las demás llegan pronto.' },
    falha: { 'pt-BR': 'Não foi possível tocar o áudio agora. Tente de novo.', en: 'Could not play the audio right now. Try again.', es: 'No se pudo reproducir el audio ahora. Inténtalo de nuevo.' },
  };
  const x = (o) => o[L] || o['pt-BR'];
  const e = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  // 6 vozes femininas e 6 masculinas por idioma; a pasta "feminina"/"masculina" é a voz 1 de cada
  const VOZES = ['feminina', 'f2', 'f3', 'f4', 'f5', 'f6', 'masculina', 'm2', 'm3', 'm4', 'm5', 'm6'];
  const ehF = (v) => v === 'feminina' || /^f/.test(v);
  const curta = (v) => (v === 'feminina' ? 'f' : v === 'masculina' ? 'm' : v);
  const nomeVoz = (v) => { const n = v === 'feminina' || v === 'masculina' ? 1 : +v.slice(1); return (ehF(v) ? x(U.feminina) : x(U.masculina)) + ' ' + n; };
  function genero() { let g = null; try { g = localStorage.getItem('ea-voz-genero'); } catch (_) {} return VOZES.includes(g) ? g : 'feminina'; }
  const temAulas = (v) => !!(LISTA && [...LISTA].some((c) => c.startsWith(L + '/' + v + '/') && !c.endsWith('amostra.mp3')));
  function velocidade() { let r = 1; try { r = parseFloat(localStorage.getItem('ea-voz-vel')) || 1; } catch (_) {} return Math.min(1.2, Math.max(0.8, r)); }
  const base = (g) => 'audio/neural/' + L + '/' + (g || genero()) + '/';
  const url = {
    aula: (key, g) => base(g) + key + '.mp3?v=' + VER,
    amostra: (g) => 'audio/neural/amostras/' + L + '-' + curta(g) + '.mp3?v=' + VER,
    tlt: (k, id, g) => 'audio/neural/tlt/' + L + '/' + (g || genero()) + '/' + k + '__' + id + '.mp3?v=' + VER,
  };
  // lista do que já está gravado (audio/neural/lista.json): se a voz escolhida ainda não tiver
  // uma aula, usa a outra voz natural; nunca cai numa voz robótica
  let LISTA = null;
  function carregaLista() {
    if (LISTA) return Promise.resolve(LISTA);
    return fetch('audio/neural/lista.json?v=' + Date.now().toString().slice(0, -5), { cache: 'no-store' }).then((r) => r.json()).then((j) => (LISTA = new Set(j.arquivos || []))).catch(() => (LISTA = null, new Set()));
  }
  function escolheJa(l, caminho) { // caminho sem o gênero: ex. 'pt-BR/{g}/m1-l1.mp3'
    const pref = genero(), mesma = ehF(pref) ? 'feminina' : 'masculina', outra = ehF(pref) ? 'masculina' : 'feminina';
    for (const g of [pref, mesma, outra]) { const c = caminho.replace('{g}', g); if (l.has(c)) return 'audio/neural/' + c + '?v=' + VER; }
    return null;
  }
  const cAula = (key) => L + '/{g}/' + key + '.mp3', cTlt = (k, id) => 'tlt/' + L + '/{g}/' + k + '__' + id + '.mp3';
  // versão imediata (sem esperar a rede): o iPhone só deixa tocar som dentro do próprio toque
  const ja = { pronto: () => !!LISTA, aula: (key) => LISTA ? escolheJa(LISTA, cAula(key)) : null, tlt: (k, id) => LISTA ? escolheJa(LISTA, cTlt(k, id)) : null };
  const achar = {
    aula: (key) => carregaLista().then((l) => escolheJa(l, cAula(key))),
    tlt: (k, id) => carregaLista().then((l) => escolheJa(l, cTlt(k, id))),
  };
  carregaLista();
  let AMOSTRA = null;
  function pararAmostra() { if (AMOSTRA) { try { AMOSTRA.pause(); } catch (_) {} AMOSTRA = null; } }
  function tocar(a) { a.playbackRate = velocidade(); try { a.preservesPitch = true; } catch (_) {} return a.play(); }

  let ABA = null;
  const naAula = () => { const v = document.getElementById('view-lesson'); return v && v.style.display !== 'none' && getComputedStyle(v).display !== 'none' ? v : null; };
  function abrir() {
    ABA = ehF(genero()) ? 'f' : 'm';
    const fundo = document.createElement('div');
    fundo.className = 'modal-overlay active ea-janela'; fundo.setAttribute('data-notr', '');
    const fecha = () => { pararAmostra(); fundo.remove(); };
    const montar = () => {
      const atual = genero();
      fundo.innerHTML = `<div class="modal-card ea-form-card" role="dialog" aria-modal="true">
        <div class="modal-icon">🔊</div><h2 style="margin-bottom:8px;">${e(x(U.titulo))}</h2>
        <p class="lead">${e(x(U.texto))}</p>
        <div class="ea-voz-abas" role="tablist"><button type="button" class="${ABA === 'f' ? 'on' : ''}" data-aba="f">${e(x(U.abaF))}</button><button type="button" class="${ABA === 'm' ? 'on' : ''}" data-aba="m">${e(x(U.abaM))}</button></div>
        <p class="ea-dica" style="margin:6px 0 8px;">${e(x(U.prontas).replace('{n}', VOZES.filter((g) => (ABA === 'f') === ehF(g) && temAulas(g)).length))}</p>
        <div class="ea-vozes">${VOZES.filter((g) => (ABA === 'f') === ehF(g)).map((g) => { const ok = temAulas(g); return `<div class="ea-voz ${atual === g ? 'on' : ''}">
            <button type="button" class="btn-ghost mini" data-t="${g}" aria-label="▶">▶</button>
            <div class="tx"><b>${ehF(g) ? '👩 ' : '👨 '}${e(nomeVoz(g))}</b><small>${e(ok ? x(U.todas) : x(U.soAmostra))}</small></div>
            ${ok ? `<button type="button" class="${atual === g ? 'btn-ghost' : 'btn-primary'} mini" data-u="${g}">${e(atual === g ? x(U.usando) : x(U.usar))}</button>` : `<span class="ea-voz-breve">${e(x(U.breve))}</span>`}</div>`; }).join('')}</div>
        <div class="field" style="margin-top:14px;"><label>${e(x(U.vel))}: <span class="ea-vel-n">${velocidade().toFixed(2)}×</span></label><input type="range" min="0.8" max="1.2" step="0.05" value="${velocidade()}" class="ea-vel"></div>
        ${IS_OWNER && !IS_STUDENT ? `<div class="ea-voz-minha"><b>${e(x(U.minha))}</b><p>${e(x(U.minhaTx))}</p>${naAula() ? `<button type="button" class="btn-primary mini" data-a="grava">${e(x(U.irGravar))}</button>` : ''}</div>` : ''}
        <div class="ea-janela-bt"><button type="button" class="btn-primary" data-a="ok">${e(x(U.fechar))}</button></div></div>`;
      fundo.querySelector('[data-a="ok"]').onclick = fecha;
      fundo.querySelectorAll('[data-aba]').forEach((b) => { b.onclick = () => { ABA = b.dataset.aba; pararAmostra(); montar(); }; });
      const gv = fundo.querySelector('[data-a="grava"]'); if (gv) gv.onclick = () => { fecha(); const v = naAula(); const tab = v && v.querySelector('.tab[data-ch="audio"], [data-ch="audio"]'); if (tab) tab.click(); setTimeout(() => { const b = v && v.querySelector('[data-a="gravar"]'); if (b) { b.scrollIntoView({ behavior: 'smooth', block: 'center' }); b.classList.add('ea-pisca'); setTimeout(() => b.classList.remove('ea-pisca'), 2400); } }, 350); };
      fundo.querySelectorAll('[data-t]').forEach((b) => { b.onclick = () => {
        const tocando = AMOSTRA && AMOSTRA._g === b.dataset.t; pararAmostra(); fundo.querySelectorAll('[data-t]').forEach((o) => { o.textContent = '▶'; });
        if (tocando) return;
        const a = new Audio(url.amostra(b.dataset.t)); a._g = b.dataset.t; AMOSTRA = a; b.textContent = '❚❚';
        a.onended = () => { b.textContent = '▶'; AMOSTRA = null; };
        tocar(a).catch(() => { const a2 = new Audio(url.aula('m1-l1', b.dataset.t)); a2._g = b.dataset.t; AMOSTRA = a2; a2.onended = a.onended; tocar(a2).catch(() => { b.textContent = '▶'; showToast('⚠️ ' + x(U.falha)); }); });
      }; });
      fundo.querySelectorAll('[data-u]').forEach((b) => { b.onclick = () => { try { localStorage.setItem('ea-voz-genero', b.dataset.u); } catch (_) {} pararAmostra(); montar(); document.dispatchEvent(new CustomEvent('ea-voz-trocou')); }; });
      const r = fundo.querySelector('.ea-vel');
      r.oninput = () => { try { localStorage.setItem('ea-voz-vel', r.value); } catch (_) {} fundo.querySelector('.ea-vel-n').textContent = (+r.value).toFixed(2) + '×'; if (AMOSTRA) AMOSTRA.playbackRate = +r.value; document.dispatchEvent(new CustomEvent('ea-voz-vel')); };
    };
    fundo.addEventListener('click', (ev) => { if (ev.target === fundo) fecha(); });
    document.body.appendChild(fundo);
    montar();
    carregaLista().then(() => { if (document.body.contains(fundo)) montar(); });
  }

  // nenhuma voz do aparelho (robótica) é usada em lugar nenhum
  window.vozDoIdioma = function () { return null; };
  window.EA_VOZ = { genero, velocidade, url, achar, ja, tocar, abrir, lista: () => [], escolhida: () => null, falar: () => null };
})();

/* ===== Aulas: narração natural =====
   1º a gravação com a voz do dono (se existir para a aula e o idioma);
   2º a voz neural escolhida (feminina ou masculina), gravada em arquivo para cada aula e idioma. */
(function () {
  const L = (window.EA && EA.lang) || 'pt-BR';
  let AUD = null;
  async function gravacoes(forcar) {
    if (AUD && !forcar) return AUD;
    try { const r = await fetch(API_BASE_URL + '/tlt-audio', { cache: 'no-store' }); AUD = (await r.json()).audios || {}; } catch (_) { AUD = AUD || {}; }
    return AUD;
  }
  function tocaArquivo(btn, player, key, src, tag) {
    if (typeof pararLeitura === 'function') pararLeitura();
    const id = tag + ':' + key;
    Object.entries(AUDIO_ELEMENTS).forEach(([k, a]) => { if (k !== id && a && !a.paused) a.pause(); });
    let a = AUDIO_ELEMENTS[id];
    if (!a || a.dataset.src !== src) {
      if (a) a.pause();
      a = new Audio(src); a.preload = 'auto'; a.dataset.src = src; AUDIO_ELEMENTS[id] = a;
      const s1 = player.querySelector('.audio-scrub span:first-child'), s2 = player.querySelector('.audio-scrub span:last-child'), wf = player.querySelector('.waveform');
      a.addEventListener('timeupdate', () => { if (s1) s1.textContent = fmtTime(a.currentTime); if (wf && a.duration && isFinite(a.duration)) wf.style.background = `linear-gradient(90deg, var(--gold-2) ${a.currentTime / a.duration * 100}%, rgba(255,255,255,.08) 0%)`; });
      a.addEventListener('loadedmetadata', () => { if (s2 && isFinite(a.duration)) s2.textContent = fmtTime(a.duration); });
      a.addEventListener('ended', () => { btn.textContent = '▶'; });
      a.addEventListener('pause', () => { btn.textContent = '▶'; });
      a.addEventListener('play', () => { btn.textContent = '❚❚'; });
      // tocar em qualquer ponto da onda pula para aquele trecho
      if (wf && !wf._pula) { wf._pula = true; wf.style.cursor = 'pointer'; wf.addEventListener('click', (ev) => { const at = AUDIO_ELEMENTS[wf._id]; if (!at || !at.duration || !isFinite(at.duration)) return; const r = wf.getBoundingClientRect(); at.currentTime = Math.max(0, Math.min(1, (ev.clientX - r.left) / r.width)) * at.duration; }); }
      if (wf) wf._id = id;
    }
    if (a.paused) { EA_VOZ.tocar(a).catch(() => { btn.textContent = '▶'; showToast('⚠️ ' + T('Não foi possível tocar o áudio agora. Tente de novo.')); }); }
    else a.pause();
  }
  const _toggle = window.toggleAudio;
  gravacoes();
  window.toggleAudio = async function (btn) {
    const player = btn.closest('.audio-player'), key = player && player.dataset.audioKey;
    if (!key) return _toggle(btn);
    const v = (AUD || await gravacoes())['aula/' + key + '/' + L];
    if (v) return tocaArquivo(btn, player, key, API_BASE_URL + '/tlt-audio/aula/' + key + '/' + L + '?v=' + v, 'rec');
    const src = EA_VOZ.ja.pronto() ? EA_VOZ.ja.aula(key) : await EA_VOZ.achar.aula(key);
    if (!src) return showToast('🎧 ' + T('A narração com voz natural desta aula chega em breve. Enquanto isso, use a transcrição abaixo.'));
    return tocaArquivo(btn, player, key, src, 'voz-' + src.split('/')[3]);
  };
  // trocou a velocidade: vale na hora para o áudio que está tocando
  document.addEventListener('ea-voz-vel', () => { Object.values(AUDIO_ELEMENTS).forEach((a) => { if (a && typeof a.playbackRate === 'number') a.playbackRate = EA_VOZ.velocidade(); }); });
  // trocou a voz: para o áudio da voz anterior
  document.addEventListener('ea-voz-trocou', () => { Object.entries(AUDIO_ELEMENTS).forEach(([k, a]) => { if (/^voz-/.test(k) && a && !a.paused) a.pause(); }); });

  // Dono, na prévia do conteúdo: grava a própria voz em cada aula
  const TX = {
    gravar: { 'pt-BR': '🎙️ Gravar minha voz nesta aula', en: '🎙️ Record my voice for this lesson', es: '🎙️ Grabar mi voz en esta clase' },
    regravar: { 'pt-BR': '🎙️ Regravar esta aula', en: '🎙️ Re-record this lesson', es: '🎙️ Volver a grabar esta clase' },
    apagar: { 'pt-BR': '🗑 Voltar à voz automática', en: '🗑 Back to automatic voice', s: '', es: '🗑 Volver a la voz automática' },
    voz: { 'pt-BR': '🔊 Escolher voz', en: '🔊 Choose voice', es: '🔊 Elegir voz' },
    dica: { 'pt-BR': 'Leia a transcrição abaixo com calma (até 10 minutos). Todos que abrirem esta aula neste idioma vão ouvir a sua voz.', en: 'Read the transcript below calmly (up to 10 minutes). Everyone who opens this lesson in this language will hear your voice.', es: 'Lee la transcripción de abajo con calma (hasta 10 minutos). Todos los que abran esta clase en este idioma escucharán tu voz.' },
    ok: { 'pt-BR': 'Voz automática de volta nesta aula.', en: 'Automatic voice is back for this lesson.', es: 'Volvió la voz automática en esta clase.' },
  };
  const tx = (o) => o[L] || o['pt-BR'];
  async function enfeita() {
    const players = document.querySelectorAll('#lesson-content .audio-player[data-audio-key], #student-lesson-content .audio-player[data-audio-key]');
    if (!players.length) return;
    const a = await gravacoes();
    players.forEach((p) => {
      const key = p.dataset.audioKey;
      let barra = p.parentElement.querySelector('.ea-aula-voz[data-k="' + key + '"]');
      const tem = !!a['aula/' + key + '/' + L];
      const html = `<button type="button" class="btn-ghost mini" data-a="voz">${escapeHtml(tx(TX.voz))}</button>` +
        (IS_OWNER && !IS_STUDENT ? `<button type="button" class="btn-ghost mini" data-a="gravar">${escapeHtml(tem ? tx(TX.regravar) : tx(TX.gravar))}</button>` + (tem ? `<button type="button" class="btn-ghost mini" data-a="apagar">${escapeHtml(tx(TX.apagar))}</button>` : '') : '');
      if (barra && barra.dataset.h === html) return;
      if (!barra) { barra = document.createElement('div'); barra.className = 'ea-aula-voz'; barra.dataset.k = key; barra.setAttribute('data-notr', ''); p.insertAdjacentElement('afterend', barra); }
      barra.dataset.h = html; barra.innerHTML = html;
      barra.querySelector('[data-a="voz"]').onclick = () => EA_VOZ.abrir();
      const g = barra.querySelector('[data-a="gravar"]');
      if (g) g.onclick = () => {
        const box = p.parentElement.querySelector('.transcript');
        const texto = box ? [...box.querySelectorAll('p')].map((x) => x.textContent.replace(/^\s*\d{1,2}:\d{2}/, '').trim()).filter(Boolean).join('\n\n') : '';
        TLT.gravador({ t: 'aula', e: key, texto, max: 600000, dica: tx(TX.dica), ok: (v) => { AUD['aula/' + key + '/' + L] = v; delete AUDIO_ELEMENTS['rec:' + key]; enfeita(); } });
      };
      const d = barra.querySelector('[data-a="apagar"]');
      if (d) d.onclick = async () => {
        try { await apiFetch('/owner/tlt-audio/aula/' + key + '/' + L, { method: 'DELETE' }); delete AUD['aula/' + key + '/' + L]; const r = AUDIO_ELEMENTS['rec:' + key]; if (r) r.pause(); delete AUDIO_ELEMENTS['rec:' + key]; showToast('🗑 ' + tx(TX.ok)); enfeita(); }
        catch (err) { showToast('⚠️ ' + (err.message || '')); }
      };
    });
  }
  ['lesson-content', 'student-lesson-content'].forEach((id) => { const alvo = document.getElementById(id);
  if (alvo) new MutationObserver(() => { clearTimeout(enfeita._t); enfeita._t = setTimeout(enfeita, 60); }).observe(alvo, { childList: true, subtree: false }); });
})();
