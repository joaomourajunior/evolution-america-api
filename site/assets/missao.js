/* Evolution America — 🎮 Missão interativa: transforma a lista da Atividade prática (aba Cinestésico) em uma
   missão de jogo. Cada etapa ganha uma ação de verdade: abrir o app escolhido, responder o desafio,
   anotar os achados, escrever a frase e mandar pelo WhatsApp. Cada etapa vale XP; ao terminar, a missão
   dá medalha, bônus e comemoração. Tudo fica salvo neste aparelho (o estudante volta e continua de onde parou). */
'use strict';
(function () {
  const L = (window.EA && EA.lang) || 'pt-BR';
  const I = { 'pt-BR': 0, en: 1, es: 2 }[L] || 0;
  const T3 = (a) => a[I] || a[0];
  const e = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const D = {
    missao: ['🎮 Missão', '🎮 Mission', '🎮 Misión'],
    xp: ['XP', 'XP', 'XP'],
    nivel: ['Nível', 'Level', 'Nivel'],
    titulos: [['Aprendiz', 'Explorador(a)', 'Detetive', 'Cientista', 'Mestre'], ['Apprentice', 'Explorer', 'Detective', 'Scientist', 'Master'], ['Aprendiz', 'Explorador(a)', 'Detective', 'Científico(a)', 'Maestro(a)']],
    dica: ['Cada etapa vale +20 XP. Complete todas para ganhar a medalha e +50 XP de bônus!', 'Each step is worth +20 XP. Complete them all to win the medal and a +50 XP bonus!', 'Cada etapa vale +20 XP. ¡Complétalas todas para ganar la medalla y +50 XP de bonificación!'],
    qualApp: ['Escolha o app e toque para abrir:', 'Pick the app and tap to open it:', 'Elige la app y toca para abrirla:'],
    social: ['Rede social', 'Social media', 'Red social'], stream: ['Vídeos', 'Videos', 'Videos'], musica: ['Música', 'Music', 'Música'], mapa: ['Mapa', 'Map', 'Mapa'], email: ['E-mail', 'Email', 'Correo'], compras: ['Compras', 'Shopping', 'Compras'],
    viu: ['O que o app sugeriu só para você?', 'What did the app suggest just for you?', '¿Qué te sugirió la app solo a ti?'],
    exViu: ['Ex.: um vídeo de futebol, uma música nova, um caminho mais rápido...', 'E.g.: a soccer video, a new song, a faster route...', 'Ej.: un video de fútbol, una canción nueva, un camino más rápido...'],
    registrar: ['Registrar achado', 'Save finding', 'Registrar hallazgo'],
    pessoa: ['👤 Uma pessoa pensou em mim', '👤 A person thought of me', '👤 Una persona pensó en mí'],
    padrao: ['📊 Um padrão calculado com o que eu faço', '📊 A pattern calculated from what I do', '📊 Un patrón calculado con lo que hago'],
    certo: ['Isso! Ninguém escolheu à mão: o sistema comparou o que você assiste, curte e procura com o de milhões de pessoas e calculou o que tem mais chance de te agradar.', 'Right! Nobody picked it by hand: the system compared what you watch, like and search with millions of people and calculated what is most likely to please you.', '¡Eso! Nadie lo eligió a mano: el sistema comparó lo que ves, te gusta y buscas con millones de personas y calculó lo que tiene más probabilidad de gustarte.'],
    errado: ['Parece, né? Mas ninguém escolheu à mão. É um padrão estatístico: o sistema aprende com o que você assiste, curte e procura. Tente de novo!', 'It feels like it, right? But nobody picked it by hand. It is a statistical pattern: the system learns from what you watch, like and search. Try again!', 'Parece, ¿verdad? Pero nadie lo eligió a mano. Es un patrón estadístico: el sistema aprende de lo que ves, te gusta y buscas. ¡Inténtalo de nuevo!'],
    exemplo: ['Exemplo', 'Example', 'Ejemplo'],
    exAnota: [['Corretor do teclado', 'Filtro de spam do e-mail', 'Desbloqueio pelo rosto'], ['Keyboard autocorrect', 'Email spam filter', 'Face unlock'], ['Corrector del teclado', 'Filtro de spam del correo', 'Desbloqueo con el rostro']],
    pronto: ['Pronto ✓', 'Done ✓', 'Listo ✓'],
    escolha: ['Qual mais te surpreendeu?', 'Which one surprised you most?', '¿Cuál te sorprendió más?'],
    porque: ['Escreva em uma frase por quê...', 'Write in one sentence why...', 'Escribe en una frase por qué...'],
    frase: ['Sua frase', 'Your sentence', 'Tu frase'],
    whats: ['Enviar pelo WhatsApp', 'Send on WhatsApp', 'Enviar por WhatsApp'],
    copiar: ['Copiar', 'Copy', 'Copiar'], copiado: ['Copiado!', 'Copied!', '¡Copiado!'],
    msgShare: ['Descobri na aula de IA da Evolution America: ', 'I found out in my Evolution America AI class: ', 'Descubrí en la clase de IA de Evolution America: '],
    feito: ['✅ Fiz esta etapa', '✅ I did this step', '✅ Hice esta etapa'],
    abrirFerr: ['Abrir ↗', 'Open ↗', 'Abrir ↗'],
    medalha: ['🏅 Missão cumprida!', '🏅 Mission accomplished!', '🏅 ¡Misión cumplida!'],
    medalhaTxt: ['Você completou todas as etapas e ganhou +50 XP de bônus. Isso é aprender fazendo!', 'You completed every step and earned a +50 XP bonus. That is learning by doing!', 'Completaste todas las etapas y ganaste +50 XP de bonificación. ¡Eso es aprender haciendo!'],
    refazer: ['↺ Refazer a missão', '↺ Redo the mission', '↺ Rehacer la misión'],
    pedir: ['Copiar o pedido', 'Copy the request', 'Copiar el pedido'],
    resp: ['O que a IA respondeu? (resuma em uma linha)', 'What did the AI answer? (sum it up in one line)', '¿Qué respondió la IA? (resúmelo en una línea)'],
    adulto: ['👨‍👩‍👧 Menores de 13 anos: façam junto com um adulto.', '👨‍👩‍👧 Under 13: do it together with an adult.', '👨‍👩‍👧 Menores de 13 años: háganlo junto con un adulto.'],
    suaResp: ['Sua resposta', 'Your answer', 'Tu respuesta'],
    bateu: ['✅ Bateu / igual', '✅ Matched / same', '✅ Coincidió / igual'], difer: ['⚠️ Diferente / com erro', '⚠️ Different / had an error', '⚠️ Diferente / con error'],
    bateuFb: ['Ótimo! Mesmo assim, guardar a fonte é o que torna a informação confiável.', 'Great! Even so, keeping the source is what makes information reliable.', '¡Genial! Aun así, guardar la fuente es lo que hace confiable la información.'],
    diferFb: ['Boa descoberta! É exatamente por isso que conferimos: anote o que estava diferente.', 'Good catch! That is exactly why we check: write down what was different.', '¡Buen hallazgo! Justamente por eso verificamos: anota qué era diferente.'],
    iniciar: ['▶ Iniciar', '▶ Start', '▶ Iniciar'], parar: ['⏹ Parar e salvar', '⏹ Stop and save', '⏹ Detener y guardar'],
    antes: ['Antes (min)', 'Before (min)', 'Antes (min)'], depois: ['Depois (min)', 'After (min)', 'Después (min)'], vezes: ['Vezes por semana', 'Times per week', 'Veces por semana'],
    economia: ['Economia por semana', 'Saved per week', 'Ahorro por semana'], calc: ['Calcular', 'Calculate', 'Calcular'],
    buscar: ['🔎 Buscar no Google', '🔎 Search on Google', '🔎 Buscar en Google'], vagas: ['💼 Ver vagas no LinkedIn', '💼 See jobs on LinkedIn', '💼 Ver empleos en LinkedIn'], oQue: ['O que você vai procurar?', 'What will you look for?', '¿Qué vas a buscar?'],
    jogarEvo: ['🤖 Jogar o Ensine o EVO', '🤖 Play Teach EVO', '🤖 Jugar Enseña a EVO'],
    desenhar: ['🎨 Desenhar no AutoDraw', '🎨 Draw on AutoDraw', '🎨 Dibujar en AutoDraw'],
    seuAchado: ['Seus achados', 'Your findings', 'Tus hallazgos'],
  };
  const t = (k) => T3(D[k]);
  const APPS = [
    { ic: '📸', k: 'social', url: 'https://www.instagram.com/' },
    { ic: '▶️', k: 'stream', url: 'https://www.youtube.com/' },
    { ic: '🎵', k: 'musica', url: 'https://open.spotify.com/' },
    { ic: '🗺️', k: 'mapa', url: 'https://www.google.com/maps' },
    { ic: '✉️', k: 'email', url: 'https://mail.google.com/' },
    { ic: '🛒', k: 'compras', url: 'https://www.mercadolivre.com.br/' },
  ];
  const FERR = [
    [/quick,?\s*draw/i, 'https://quickdraw.withgoogle.com/'], [/autodraw/i, 'https://www.autodraw.com/'],
    [/teachable/i, 'https://teachablemachine.withgoogle.com/'], [/gemini/i, 'https://gemini.google.com/'],
    [/chatgpt/i, 'https://chatgpt.com/'], [/google lens|\blens\b/i, 'https://lens.google/'],
    [/planilha|spreadsheet|hoja de c[aá]lculo|sheets/i, 'https://sheets.new/'],
  ];
  const XP_ETAPA = 20, XP_BONUS = 50;
  const ls = { get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (_) { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (_) {} } };
  const quem = () => { try { return (window.STUDENT_SESSION && (STUDENT_SESSION.username || STUDENT_SESSION.id)) || (window.SESSION && SESSION.username) || 'eu'; } catch (_) { return 'eu'; } };
  const kXP = () => 'ea-missao-xp:' + quem();
  const hash = (s) => { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return 'm' + (h >>> 0).toString(36); };
  const nivelDe = (xp) => Math.min(4, Math.floor(xp / 200));

  function tipo(txt) {
    const s = txt.normalize('NFC').toLowerCase().replace(/\s+/g, ' ').trim().replace(/^[^\p{L}]+/u, '');
    if (/\b(compartilhe|share|comparte)\b/.test(s)) return 'share';
    if (/\b(abra|abre|open)\b[^.]*\b(app|aplicativo|aplicaci[oó]n)/.test(s)) return 'app';
    if (/\b(pergunte-se|ask yourself|preg[uú]ntate)\b/.test(s)) return 'quiz';
    if (/\b(escolha|choose|pick|elige|escoge)\b[^.]*\b(escreva|write|escribe|explain|explique|explica)\b/.test(s)) return 'escolha';
    if (/ensine o evo|teach evo|ense[nñ]a a evo/.test(s)) return 'evo';
    if (/\b(cronometre|time it|stopwatch|cronometra|cronometr)/.test(s)) return 'crono';
    if (/\b(calcule|calculate|calcula)\b/.test(s)) return 'calc';
    if (/^(compare|compara)\b/.test(s)) return 'compare';
    if (/^(peça|pe[cç]a a|pergunte diretamente|fa[cç]a uma pergunta|fa[cç]a a mesma pergunta|envie uma primeira|send a simple first|create the templates|ask the ai|ask an ai|ask for|ask a |ask the same|send a first|pide|haz una pregunta|haz la misma pregunta|env[ií]a un primer|pregunta directamente|preg[uú]ntale directamente|haz a la ia)/.test(s) && !/^(pe[cç]a para algu[eé]m|ask someone|pide a alguien)/.test(s)) return 'ia';
    if (/(teste|test|prueba|pru[eé]balo)[^.]*\b(ferramenta de ia|ai tool|herramienta de ia)/.test(s)) return 'ia';
    if (/^(crie uma conta|create an account|crea una cuenta|crie com ia|create with ai|crea con ia|gere |generate|genera )/.test(s)) return 'ia';
    if (/^(pesquise|busque|search|look up|look for|busca|investiga|confira|verifique|check|verify|verifica|comprueba)\b/.test(s)) return 'busca';
    if (/^(desenhe|draw|dibuja)\b/.test(s)) return 'desenho';
    if (/\b(anote|write down|anota|liste|list|enumera|note)\b/.test(s)) return 'anota';
    if (/\b(escreva|write|escribe|descreva|describe|reescreva|rewrite|reescribe)\b/.test(s)) return 'texto';
    if (/^(escolha|choose|pick|elige|escoge|pense|think|piensa|defina|define|identifique|identify|identifica|divida|split|divide|imagine|imagina|especifique|specify|especifica|registre|record|registra|marque|mark|marca|explique|explain|explica|mostre|show|muestra|combine|agree|acuerda|simule|simulate|simula|encontre|find|encuentra|prepare|prepara|aplique|apply|aplica|corrija|fix|correct|corrige|revise|review|revisa|repita|repeat|repite|localize|locate|ubica|salve|save|guarda|releia|reread|quickly reread|relee|confirme|confirm|confirma|teach|run the|retome|go back|retoma|rename|renomeie|cambia el nombre|haz una lista|make a list|faça uma lista|junte|put it all|junta|pe[cç]a para algu[eé]m|ask someone|pide a alguien)\b/.test(s)) return 'texto';
    return 'feito';
  }
  function widget(tp, txt, i, est) {
    const v = est.vals || {};
    const ferr = FERR.find(([re]) => re.test(txt));
    const bFerr = ferr ? `<a class="ms-bt ghost" href="${ferr[1]}" target="_blank" rel="noopener noreferrer">${e(t('abrirFerr'))}</a>` : '';
    if (tp === 'app') return `<div class="ms-w" data-i="${i}"><p class="ms-p">${e(t('qualApp'))}</p>
      <div class="ms-apps">${APPS.map((a) => `<a class="ms-app${v.app === a.k ? ' on' : ''}" data-app="${a.k}" href="${a.url}" target="_blank" rel="noopener noreferrer"><span>${a.ic}</span>${e(t(a.k))}</a>`).join('')}</div>
      <label class="ms-p">${e(t('viu'))}</label><div class="ms-linha"><input class="ms-in" data-v="viu" maxlength="140" placeholder="${e(t('exViu'))}" value="${e(v.viu || '')}"><button type="button" class="ms-bt" data-ok="viu">${e(t('registrar'))}</button></div></div>`;
    if (tp === 'quiz') return `<div class="ms-w" data-i="${i}"><div class="ms-quiz"><button type="button" class="ms-op" data-q="0">${e(t('pessoa'))}</button><button type="button" class="ms-op" data-q="1">${e(t('padrao'))}</button></div><p class="ms-fb" hidden></p></div>`;
    if (tp === 'anota') {
      const n = Math.min(5, Math.max(1, +((txt.match(/\b([1-5])\b/) || [])[1] || 3)));
      const exIA = /(usou|used|usaste|usado|sem perceber|without noticing|sin darte cuenta)/i.test(txt);
      return `<div class="ms-w" data-i="${i}"><div class="ms-notas">${Array.from({ length: n }, (_, k) => `<input class="ms-in" data-v="n${k}" maxlength="80" placeholder="${e(t('exemplo'))} ${k + 1}${exIA ? ': ' + e((T3(D.exAnota)[k]) || '') : ''}" value="${e(v['n' + k] || '')}">`).join('')}</div><button type="button" class="ms-bt" data-ok="notas">${e(t('pronto'))}</button>${bFerr}</div>`;
    }
    if (tp === 'escolha') {
      const notas = [0, 1, 2, 3, 4].map((k) => v['n' + k]).filter(Boolean);
      return `<div class="ms-w" data-i="${i}"><div class="ms-escs">${escs(v)}</div>
        <div class="ms-linha"><input class="ms-in" data-v="frase" maxlength="200" placeholder="${e(t('porque'))}" value="${e(v.frase || '')}"><button type="button" class="ms-bt" data-ok="frase">${e(t('pronto'))}</button></div></div>`;
    }
    if (tp === 'texto') return `<div class="ms-w" data-i="${i}"><div class="ms-linha"><input class="ms-in" data-v="t${i}" maxlength="200" placeholder="${e(t('suaResp'))}..." value="${e(v['t' + i] || '')}"><button type="button" class="ms-bt" data-ok="t${i}">${e(t('pronto'))}</button>${bFerr}</div></div>`;
    if (tp === 'share') return `<div class="ms-w" data-i="${i}"><div class="ms-linha"><button type="button" class="ms-bt whats" data-share="w">💬 ${e(t('whats'))}</button><button type="button" class="ms-bt ghost" data-share="c">📋 ${e(t('copiar'))}</button></div></div>`;
    if (tp === 'ia') { const q = (txt.match(/["“]([^"”]{6,})["”]/) || [])[1];
      return `<div class="ms-w" data-i="${i}"><div class="ms-linha"><a class="ms-bt" href="https://gemini.google.com/" target="_blank" rel="noopener noreferrer">💬 Gemini ↗</a><a class="ms-bt ghost" href="https://chatgpt.com/" target="_blank" rel="noopener noreferrer">ChatGPT ↗</a>${q ? `<button type="button" class="ms-bt ghost" data-copia="${e(q)}">📋 ${e(t('pedir'))}</button>` : ''}</div>
        <label class="ms-p" style="margin-top:10px">${e(t('resp'))}</label><div class="ms-linha"><input class="ms-in" data-v="r${i}" maxlength="200" value="${e(v['r' + i] || '')}"><button type="button" class="ms-bt" data-ok="r${i}">${e(t('pronto'))}</button></div><p class="ms-dica">${e(t('adulto'))}</p></div>`; }
    if (tp === 'compare') return `<div class="ms-w" data-i="${i}"><div class="ms-quiz"><button type="button" class="ms-op" data-cmp="1">${e(t('bateu'))}</button><button type="button" class="ms-op" data-cmp="0">${e(t('difer'))}</button></div><p class="ms-fb" hidden></p><div class="ms-linha" style="margin-top:8px"><input class="ms-in" data-v="c${i}" maxlength="200" placeholder="${e(t('suaResp'))}..." value="${e(v['c' + i] || '')}"></div></div>`;
    if (tp === 'crono') return `<div class="ms-w" data-i="${i}"><div class="ms-linha"><span class="ms-relogio" data-rel>${e(v['crono' + i] || '00:00')}</span><button type="button" class="ms-bt" data-crono>${e(t('iniciar'))}</button></div></div>`;
    if (tp === 'calc') return `<div class="ms-w" data-i="${i}"><div class="ms-calc"><label>${e(t('antes'))}<input class="ms-in" type="number" min="0" inputmode="decimal" data-v="ca${i}" value="${e(v['ca' + i] || '')}"></label><label>${e(t('depois'))}<input class="ms-in" type="number" min="0" inputmode="decimal" data-v="cd${i}" value="${e(v['cd' + i] || '')}"></label><label>${e(t('vezes'))}<input class="ms-in" type="number" min="0" inputmode="decimal" data-v="cv${i}" value="${e(v['cv' + i] || '')}"></label></div><div class="ms-linha"><button type="button" class="ms-bt" data-calc>${e(t('calc'))}</button><b class="ms-res" data-res></b></div></div>`;
    if (tp === 'busca') { const vaga = /vaga|job|empleo/i.test(txt);
      return `<div class="ms-w" data-i="${i}"><div class="ms-linha"><input class="ms-in" data-v="b${i}" maxlength="120" placeholder="${e(t('oQue'))}" value="${e(v['b' + i] || '')}"><button type="button" class="ms-bt" data-busca="${vaga ? 'li' : 'g'}">${e(t(vaga ? 'vagas' : 'buscar'))}</button></div></div>`; }
    if (tp === 'evo') return `<div class="ms-w" data-i="${i}"><div class="ms-linha"><button type="button" class="ms-bt" data-lab="ensine">${e(t('jogarEvo'))}</button><button type="button" class="ms-bt ghost" data-ok="feito">${e(t('feito'))}</button></div></div>`;
    if (tp === 'desenho') return `<div class="ms-w" data-i="${i}"><div class="ms-linha"><a class="ms-bt" href="https://www.autodraw.com/" target="_blank" rel="noopener noreferrer">${e(t('desenhar'))}</a><button type="button" class="ms-bt ghost" data-ok="feito">${e(t('feito'))}</button></div></div>`;
    return `<div class="ms-w" data-i="${i}"><div class="ms-linha"><button type="button" class="ms-bt ghost" data-ok="feito">${e(t('feito'))}</button>${bFerr}</div></div>`;
  }

  function escs(v) {
    const notas = [0, 1, 2, 3, 4].map((k) => v['n' + k]).filter(Boolean);
    return notas.length ? `<p class="ms-p">${e(t('escolha'))}</p><div class="ms-quiz">${notas.map((n) => `<button type="button" class="ms-op${v.esc === n ? ' on' : ''}" data-esc="${e(n)}">${e(n)}</button>`).join('')}</div>` : '';
  }
  function monta(lista) {
    if (!lista || lista.dataset.missao) return;
    const itens = [...lista.querySelectorAll('.check-item')]; if (!itens.length) return;
    lista.dataset.missao = '1';
    const card = lista.closest('.activity-card') || lista.parentElement;
    const chave = 'ea-missao:' + quem() + ':' + hash(itens.map((x) => x.textContent.trim()).join('|'));
    const est = ls.get(chave, { done: [], vals: {}, bonus: false });
    const salva = () => ls.set(chave, est);
    const xpTotal = () => ls.get(kXP(), 0);
    const somaXP = (n) => { ls.set(kXP(), Math.max(0, xpTotal() + n)); placar(); };
    const cab = document.createElement('div'); cab.className = 'ms-cab'; cab.setAttribute('data-notr', '');
    lista.parentNode.insertBefore(cab, lista);
    function placar(pop) {
      const xp = xpTotal(), nv = nivelDe(xp), feitos = est.done.length;
      cab.innerHTML = `<div class="ms-tit"><b>${e(t('missao'))}</b><span class="ms-xp${pop ? ' pop' : ''}">⭐ ${xp} ${e(t('xp'))}</span><span class="ms-nv">${e(t('nivel'))} ${nv + 1} · ${e(T3(D.titulos)[nv])}</span></div>
        <div class="ms-estrelas">${itens.map((_, k) => `<i class="${est.done.includes(k) ? 'on' : ''}">★</i>`).join('')}</div><p class="ms-dica">${e(t('dica'))}</p>`;
      if (feitos === itens.length) medalha(); else { const m = card.querySelector('.ms-medalha'); if (m) m.remove(); }
    }
    function recontar() {
      const done = lista.querySelectorAll('.check-item.done').length, cnt = document.getElementById('activity-count'), bar = document.getElementById('activity-bar');
      if (cnt) cnt.textContent = cnt.textContent.replace(/^\d+\s*\/\s*\d+/, done + ' / ' + itens.length);
      if (bar) bar.style.width = (done / itens.length * 100) + '%';
    }
    function marca(k, sim) {
      const it = itens[k]; if (!it) return;
      const ja = est.done.includes(k);
      if (sim && !ja) { est.done.push(k); it.classList.add('done', 'ms-ganhou'); setTimeout(() => it.classList.remove('ms-ganhou'), 900); somaXP(XP_ETAPA); placar(true); }
      if (!sim && ja) { est.done = est.done.filter((x) => x !== k); it.classList.remove('done'); somaXP(-XP_ETAPA); placar(); }
      if (est.done.length === itens.length && !est.bonus) { est.bonus = true; somaXP(XP_BONUS); confete(card); placar(true); }
      salva(); recontar();
    }
    function medalha() {
      if (card.querySelector('.ms-medalha')) return;
      const m = document.createElement('div'); m.className = 'ms-medalha'; m.setAttribute('data-notr', '');
      m.innerHTML = `<div class="ms-med-ic">🏅</div><div><b>${e(t('medalha'))}</b><p>${e(t('medalhaTxt'))}</p>${resumo()}<button type="button" class="ms-bt ghost" data-refaz>${e(t('refazer'))}</button></div>`;
      card.appendChild(m);
      m.querySelector('[data-refaz]').onclick = () => { est.done.forEach((k) => itens[k] && itens[k].classList.remove('done')); est.done = []; est.bonus = false; est.vals = {}; salva(); lista.removeAttribute('data-missao'); cab.remove(); card.querySelectorAll('.ms-w').forEach((w) => w.remove()); m.remove(); monta(lista); recontar(); };
    }
    function resumo() {
      const v = est.vals, it = [v.viu, v.n0, v.n1, v.n2, v.n3, v.n4, v.frase].filter(Boolean);
      return it.length ? `<p class="ms-p"><b>${e(t('seuAchado'))}:</b> ${it.map(e).join(' · ')}</p>` : '';
    }
    itens.forEach((it, k) => {
      if (est.done.includes(k)) it.classList.add('done'); else it.classList.remove('done');
      it.onclick = null; it.removeAttribute('onclick');
      const box = it.querySelector('.check-box'); if (box) box.onclick = (ev) => { ev.stopPropagation(); marca(k, !est.done.includes(k)); };
      it.addEventListener('click', (ev) => { if (ev.target.closest('.ms-w')) return; if (ev.target.closest('.check-box')) return; marca(k, !est.done.includes(k)); });
      const tp = tipo(it.textContent);
      it.insertAdjacentHTML('beforeend', widget(tp, it.textContent, k, est));
      const w = it.querySelector('.ms-w'); w.setAttribute('data-notr', '');
      w.addEventListener('click', (ev) => ev.stopPropagation());
      w.querySelectorAll('.ms-in').forEach((inp) => {
        inp.addEventListener('input', () => { est.vals[inp.dataset.v] = inp.value.trim(); salva(); if (/^n\d$/.test(inp.dataset.v)) lista.querySelectorAll('.ms-escs').forEach((x) => { x.innerHTML = escs(est.vals); }); });
        inp.addEventListener('keydown', (ev) => { if (ev.key === 'Enter') { const b = w.querySelector('[data-ok]'); if (b) b.click(); } });
      });
      w.querySelectorAll('[data-app]').forEach((a) => a.addEventListener('click', () => { est.vals.app = a.dataset.app; salva(); w.querySelectorAll('[data-app]').forEach((x) => x.classList.toggle('on', x === a)); const inp = w.querySelector('.ms-in'); if (inp) setTimeout(() => inp.focus(), 300); }));
      w.querySelectorAll('[data-q]').forEach((b) => b.addEventListener('click', () => {
        const ok = b.dataset.q === '1', fb = w.querySelector('.ms-fb');
        w.querySelectorAll('[data-q]').forEach((x) => x.classList.remove('certo', 'errado')); b.classList.add(ok ? 'certo' : 'errado');
        fb.hidden = false; fb.className = 'ms-fb ' + (ok ? 'certo' : 'errado'); fb.textContent = ok ? t('certo') : t('errado');
        if (ok) marca(k, true);
      }));
      w.addEventListener('click', (ev) => { const b = ev.target.closest('[data-esc]'); if (!b) return; est.vals.esc = b.dataset.esc; salva(); w.querySelectorAll('[data-esc]').forEach((x) => x.classList.toggle('on', x === b)); const inp = w.querySelector('.ms-in'); if (inp) inp.focus(); });
      w.querySelectorAll('[data-ok]').forEach((b) => b.addEventListener('click', () => {
        const o = b.dataset.ok;
        if (o === 'feito') return marca(k, true);
        if (o === 'notas') { const ins = [...w.querySelectorAll('.ms-in')]; const vaz = ins.find((x) => !x.value.trim()); if (vaz) { vaz.classList.add('ms-falta'); vaz.focus(); setTimeout(() => vaz.classList.remove('ms-falta'), 800); return; } return marca(k, true); }
        const inp = w.querySelector(`[data-v="${o}"]`); if (!inp || !inp.value.trim()) { if (inp) { inp.classList.add('ms-falta'); inp.focus(); setTimeout(() => inp.classList.remove('ms-falta'), 800); } return; }
        marca(k, true);
      }));
      w.querySelectorAll('[data-copia]').forEach((b) => b.addEventListener('click', async () => { try { await navigator.clipboard.writeText(b.dataset.copia); b.textContent = '✓ ' + t('copiado'); } catch (_) {} }));
      w.querySelectorAll('[data-cmp]').forEach((b) => b.addEventListener('click', () => { const ok = b.dataset.cmp === '1', fb = w.querySelector('.ms-fb'); w.querySelectorAll('[data-cmp]').forEach((x) => x.classList.toggle('on', x === b)); fb.hidden = false; fb.className = 'ms-fb ' + (ok ? 'certo' : 'errado'); fb.textContent = t(ok ? 'bateuFb' : 'diferFb'); est.vals['cmp' + k] = ok ? 1 : 0; marca(k, true); }));
      w.querySelectorAll('[data-crono]').forEach((b) => { let ini = 0, tm = null; const rel = w.querySelector('[data-rel]'); const fmt = (ms) => { const sg = Math.floor(ms / 1000); return String(Math.floor(sg / 60)).padStart(2, '0') + ':' + String(sg % 60).padStart(2, '0'); };
        b.addEventListener('click', () => { if (!tm) { ini = Date.now(); tm = setInterval(() => { rel.textContent = fmt(Date.now() - ini); }, 250); b.textContent = t('parar'); } else { clearInterval(tm); tm = null; est.vals['crono' + k] = rel.textContent; b.textContent = t('iniciar'); marca(k, true); } }); });
      w.querySelectorAll('[data-calc]').forEach((b) => b.addEventListener('click', () => { const g = (x) => parseFloat((w.querySelector(`[data-v="${x}${k}"]`) || {}).value); const a = g('ca'), d = g('cd'), n = g('cv'); const r = w.querySelector('[data-res]');
        if ([a, d, n].some((x) => !(x >= 0))) { r.textContent = '—'; return; } const min = Math.max(0, (a - d) * n); r.textContent = `${t('economia')}: ${min.toFixed(0)} min (${(min / 60).toFixed(1)} h)`; est.vals['calc' + k] = r.textContent; marca(k, true); }));
      w.querySelectorAll('[data-busca]').forEach((b) => b.addEventListener('click', () => { const inp = w.querySelector('.ms-in'); const q = (inp && inp.value.trim()) || ''; if (!q) { inp.classList.add('ms-falta'); inp.focus(); setTimeout(() => inp.classList.remove('ms-falta'), 800); return; }
        window.open(b.dataset.busca === 'li' ? 'https://www.linkedin.com/jobs/search/?keywords=' + encodeURIComponent(q) : 'https://www.google.com/search?q=' + encodeURIComponent(q), '_blank', 'noopener'); marca(k, true); }));
      w.querySelectorAll('[data-lab]').forEach((b) => b.addEventListener('click', () => { if (window.EA_LAB && EA_LAB.abrir) EA_LAB.abrir(b.dataset.lab); }));
      w.querySelectorAll('[data-share]').forEach((b) => b.addEventListener('click', async () => {
        const frase = est.vals.frase || est.vals.esc || est.vals.viu || Object.keys(est.vals).filter((x) => /^t\d/.test(x)).map((x) => est.vals[x])[0] || '';
        const msg = t('msgShare') + (frase || it.textContent.trim().slice(0, 120));
        if (b.dataset.share === 'w') { window.open('https://wa.me/?text=' + encodeURIComponent(msg), '_blank', 'noopener'); marca(k, true); }
        else { try { await navigator.clipboard.writeText(msg); b.textContent = '✓ ' + t('copiado'); marca(k, true); } catch (_) { b.textContent = msg; } }
      }));
    });
    placar(); recontar();
  }
  function confete(alvo) {
    const c = document.createElement('div'); c.className = 'ms-confete';
    const cores = ['#e2bf62', '#3fae7a', '#4aa3df', '#e8664c', '#b07be0'];
    for (let k = 0; k < 40; k++) { const s = document.createElement('i'); s.style.left = Math.random() * 100 + '%'; s.style.background = cores[k % 5]; s.style.animationDelay = (Math.random() * .4) + 's'; s.style.transform = `rotate(${Math.random() * 360}deg)`; c.appendChild(s); }
    alvo.style.position = alvo.style.position || 'relative'; alvo.appendChild(c); setTimeout(() => c.remove(), 2600);
  }
  const varre = () => document.querySelectorAll('.checklist').forEach(monta);
  new MutationObserver(() => varre()).observe(document.documentElement, { childList: true, subtree: true });
  document.addEventListener('DOMContentLoaded', varre); varre();
  window.EA_MISSAO = { monta, tipo };
})();
