/* Evolution America — voz da narração.
   Só mostra vozes que soam humanas (vozes "Natural/Neural/Online", "Premium/Enhanced" e as do Google),
   masculinas e femininas, no idioma escolhido. A escolha fica salva no aparelho.
   Vale para o "Ouvir" do TLT Fácil e para a leitura das aulas em inglês e espanhol. */
'use strict';
(function () {
  const L = (window.EA && EA.lang) || 'pt-BR';
  const BASE = (window.EA && EA.voz ? EA.voz : 'pt-BR').slice(0, 2).toLowerCase();
  const U = {
    titulo: { 'pt-BR': 'Voz da narração', en: 'Narration voice', es: 'Voz de la narración' },
    texto: { 'pt-BR': 'Só aparecem vozes que soam humanas. Toque em ▶ para ouvir e em Usar para escolher. Fica salvo neste aparelho.', en: 'Only human-sounding voices are listed. Tap ▶ to listen and Use to pick one. It is saved on this device.', es: 'Solo aparecen voces que suenan humanas. Toca ▶ para escuchar y Usar para elegir. Queda guardado en este dispositivo.' },
    homem: { 'pt-BR': 'Masculina', en: 'Male', es: 'Masculina' },
    mulher: { 'pt-BR': 'Feminina', en: 'Female', es: 'Femenina' },
    voz: { 'pt-BR': 'Voz', en: 'Voice', es: 'Voz' },
    usar: { 'pt-BR': 'Usar', en: 'Use', es: 'Usar' },
    usando: { 'pt-BR': '✓ Em uso', en: '✓ In use', es: '✓ En uso' },
    vel: { 'pt-BR': 'Velocidade', en: 'Speed', es: 'Velocidad' },
    fechar: { 'pt-BR': 'Pronto', en: 'Done', es: 'Listo' },
    nenhuma: { 'pt-BR': 'Este aparelho não tem vozes naturais neste idioma. No computador, abra a plataforma no Microsoft Edge (gratuito): ele traz vozes naturais masculinas e femininas. No celular, instale as vozes "aprimoradas" em Ajustes → Acessibilidade → Conteúdo falado (iPhone) ou Configurações → Texto para fala (Android).', en: 'This device has no natural voices in this language. On a computer, open the platform in Microsoft Edge (free): it includes natural male and female voices. On a phone, install the "enhanced" voices in Settings → Accessibility → Spoken Content (iPhone) or Settings → Text-to-speech (Android).', es: 'Este dispositivo no tiene voces naturales en este idioma. En la computadora, abre la plataforma en Microsoft Edge (gratis): trae voces naturales masculinas y femeninas. En el celular, instala las voces "mejoradas" en Ajustes → Accesibilidad → Contenido leído (iPhone) o Configuración → Texto a voz (Android).' },
    teste: { 'pt-BR': 'Olá! Esta é a voz que vai narrar a plataforma Evolution America.', en: 'Hi! This is the voice that will narrate the Evolution America platform.', es: '¡Hola! Esta es la voz que narrará la plataforma Evolution America.' },
  };
  const x = (o) => o[L] || o['pt-BR'];
  const e = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  // vozes de brincadeira / robóticas que nunca entram
  const FORA = /espeak|desktop|compact|albert|bad news|bahh|bells|boing|bubbles|cellos|good news|jester|organ|superstar|trinoids|whisper|wobble|zarvox|fred|junior|ralph|kathy|grandma|grandpa|rocko|sandy|shelley|eddy|flo\b|reed|robot/i;
  const NATURAL = /natural|neural|online|premium|enhanced|aprimorad|melhorad|mejorad|siri/i;
  const MULHER = /francisca|thalita|brenda|elza|giovanna|leila|let[ií]cia|manuela|yara|maria|luciana|fernanda|camila|vit[oó]ria|joana|catarina|raquel|\bana\b|aria|jenny|michelle|emma|\bava\b|sonia|elvira|paloma|dalia|samantha|allison|susan|zira|m[oó]nica|paulina|helena|laura|sabina|lupe|penelope|isabel|clara|libby|joanna|nancy|jane|sara|ximena|marisol|salome|lorena|beatriz|female|mulher|feminin/i;
  const HOMEM = /antonio|ant[oô]nio|donato|f[aá]bio|humberto|j[uú]lio|nicolau|val[eé]rio|daniel|felipe|duarte|ricardo|\bguy\b|davis|andrew|brian|christopher|eric|roger|steffan|tony|jorge|[aá]lvaro|gerardo|tom[aá]s|thomas|arthur|david|mark|alex\b|aaron|jason|ryan|liam|diego|pablo|carlos|enrique|male|homem|masculin/i;

  function genero(v) { const n = v.name; return MULHER.test(n) ? 'f' : HOMEM.test(n) ? 'm' : ''; }
  function nota(v) { if (FORA.test(v.name)) return 0; if (NATURAL.test(v.name)) return 3; if (/^google/i.test(v.name)) return 2; return 0; }
  function lista() {
    const vs = (window.speechSynthesis && speechSynthesis.getVoices()) || [];
    return vs.filter((v) => (v.lang || '').toLowerCase().replace('_', '-').startsWith(BASE) && nota(v) > 0)
      .map((v) => ({ v, nome: v.name.replace(/^Microsoft\s+/i, '').replace(/\s*Online\s*\(Natural\)\s*-?.*$/i, '').replace(/\s*\(Natural\).*$/i, '').replace(/\s+-\s+.*$/, ''), g: genero(v), n: nota(v) }))
      .sort((a, b) => b.n - a.n || (a.g === 'm' ? -1 : 1) - (b.g === 'm' ? -1 : 1) || a.nome.localeCompare(b.nome));
  }
  const chave = 'ea-voz-' + BASE;
  function escolhida() {
    const l = lista(); let nome = null;
    try { nome = localStorage.getItem(chave); } catch (_) {}
    return (l.find((i) => i.v.name === nome) || l[0] || {}).v || null;
  }
  function velocidade() { let r = 1; try { r = parseFloat(localStorage.getItem('ea-voz-vel')) || 1; } catch (_) {} return Math.min(1.2, Math.max(0.8, r)); }
  function falar(texto, fim) {
    if (!('speechSynthesis' in window)) return null;
    const u = new SpeechSynthesisUtterance(texto);
    u.lang = (window.EA && EA.voz) || 'pt-BR'; const v = escolhida(); if (v) { try { u.voice = v; } catch (_) {} } u.rate = velocidade();
    if (fim) u.onend = fim;
    speechSynthesis.speak(u); return u;
  }

  function abrir() {
    const fundo = document.createElement('div');
    fundo.className = 'modal-overlay active ea-janela'; fundo.setAttribute('data-notr', '');
    const montar = () => {
      const l = lista(), atual = escolhida();
      fundo.innerHTML = `<div class="modal-card ea-form-card" role="dialog" aria-modal="true">
        <div class="modal-icon">🔊</div><h2 style="margin-bottom:8px;">${e(x(U.titulo))}</h2>
        <p class="lead">${e(x(U.texto))}</p>
        <div class="ea-vozes">${l.length ? l.map((i, n) => `<div class="ea-voz ${atual && atual.name === i.v.name ? 'on' : ''}">
            <button type="button" class="btn-ghost mini" data-t="${n}" aria-label="▶">▶</button>
            <div class="tx"><b>${e(i.nome)}</b><small>${e(i.g === 'm' ? x(U.homem) : i.g === 'f' ? x(U.mulher) : x(U.voz))} · ${e(i.v.lang)}${i.n === 3 ? ' · ✨' : ''}</small></div>
            <button type="button" class="${atual && atual.name === i.v.name ? 'btn-ghost' : 'btn-primary'} mini" data-u="${n}">${e(atual && atual.name === i.v.name ? x(U.usando) : x(U.usar))}</button></div>`).join('')
          : `<p class="ea-alerta" style="margin:0;">${e(x(U.nenhuma))}</p>`}</div>
        <div class="field" style="margin-top:14px;"><label>${e(x(U.vel))}: <span class="ea-vel-n">${velocidade().toFixed(2)}×</span></label><input type="range" min="0.8" max="1.2" step="0.05" value="${velocidade()}" class="ea-vel"></div>
        <div class="ea-janela-bt"><button type="button" class="btn-primary" data-a="ok">${e(x(U.fechar))}</button></div></div>`;
      fundo.querySelector('[data-a="ok"]').onclick = () => { try { speechSynthesis.cancel(); } catch (_) {} fundo.remove(); };
      fundo.querySelectorAll('[data-t]').forEach((b) => { b.onclick = () => { try { speechSynthesis.cancel(); } catch (_) {} const i = l[+b.dataset.t]; const u = new SpeechSynthesisUtterance(x(U.teste)); try { u.voice = i.v; } catch (_) {} u.lang = i.v.lang; u.rate = velocidade(); speechSynthesis.speak(u); }; });
      fundo.querySelectorAll('[data-u]').forEach((b) => { b.onclick = () => { try { localStorage.setItem(chave, l[+b.dataset.u].v.name); } catch (_) {} montar(); }; });
      const r = fundo.querySelector('.ea-vel');
      r.oninput = () => { try { localStorage.setItem('ea-voz-vel', r.value); } catch (_) {} fundo.querySelector('.ea-vel-n').textContent = (+r.value).toFixed(2) + '×'; };
    };
    fundo.addEventListener('click', (ev) => { if (ev.target === fundo) { try { speechSynthesis.cancel(); } catch (_) {} fundo.remove(); } });
    document.body.appendChild(fundo);
    montar();
    // algumas vozes chegam depois (Chrome/Edge): atualiza a lista quando chegarem
    if ('speechSynthesis' in window) speechSynthesis.onvoiceschanged = () => { if (document.body.contains(fundo)) montar(); };
  }

  if ('speechSynthesis' in window) { try { speechSynthesis.getVoices(); } catch (_) {} }
  // as aulas passam a usar a voz escolhida (só entrega voz de verdade do aparelho)
  window.vozDoIdioma = function () { const v = escolhida(); return (typeof SpeechSynthesisVoice === 'undefined' || v instanceof SpeechSynthesisVoice) ? v : null; };
  window.EA_VOZ = { lista, escolhida, velocidade, falar, abrir };
})();

/* ===== Aulas: narração natural =====
   1º a gravação com a voz do dono (se existir para a aula e o idioma);
   2º uma voz natural do aparelho, lendo a transcrição;
   3º só se o aparelho não tiver voz natural, o áudio antigo da aula. */
(function () {
  const L = (window.EA && EA.lang) || 'pt-BR';
  let AUD = null;
  async function gravacoes(forcar) {
    if (AUD && !forcar) return AUD;
    try { const r = await fetch(API_BASE_URL + '/tlt-audio', { cache: 'no-store' }); AUD = (await r.json()).audios || {}; } catch (_) { AUD = AUD || {}; }
    return AUD;
  }
  const temNatural = () => window.EA_VOZ && EA_VOZ.lista().some((i) => i.n === 3);
  function tocaGravacao(btn, player, key, url) {
    pararLeitura();
    Object.entries(AUDIO_ELEMENTS).forEach(([k, a]) => { if (k !== 'rec:' + key && !a.paused) a.pause(); });
    let a = AUDIO_ELEMENTS['rec:' + key];
    if (!a || a.dataset.src !== url) {
      a = new Audio(url); a.dataset.src = url; AUDIO_ELEMENTS['rec:' + key] = a;
      const s1 = player.querySelector('.audio-scrub span:first-child'), s2 = player.querySelector('.audio-scrub span:last-child'), wf = player.querySelector('.waveform');
      a.addEventListener('timeupdate', () => { if (s1) s1.textContent = fmtTime(a.currentTime); if (wf && a.duration && isFinite(a.duration)) wf.style.background = `linear-gradient(90deg, var(--gold-2) ${a.currentTime / a.duration * 100}%, rgba(255,255,255,.08) 0%)`; });
      a.addEventListener('loadedmetadata', () => { if (s2 && isFinite(a.duration)) s2.textContent = fmtTime(a.duration); });
      a.addEventListener('ended', () => { btn.textContent = '▶'; });
    }
    if (a.paused) { a.play().catch(() => showToast('⚠️ ' + T('Não foi possível tocar o áudio agora. Tente de novo.'))); btn.textContent = '❚❚'; }
    else { a.pause(); btn.textContent = '▶'; }
  }
  const _toggle = window.toggleAudio;
  window.toggleAudio = async function (btn) {
    const player = btn.closest('.audio-player'), key = player && player.dataset.audioKey;
    if (!key) return _toggle(btn);
    const v = (await gravacoes())['aula/' + key + '/' + L];
    if (v) return tocaGravacao(btn, player, key, API_BASE_URL + '/tlt-audio/aula/' + key + '/' + L + '?v=' + v);
    const rec = AUDIO_ELEMENTS['rec:' + key]; if (rec && !rec.paused) rec.pause();
    if (L === 'pt-BR' && temNatural()) { const mp3 = AUDIO_ELEMENTS[key]; if (mp3 && !mp3.paused) mp3.pause(); return lerEmVozAlta(btn, player, key); }
    return _toggle(btn);
  };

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
