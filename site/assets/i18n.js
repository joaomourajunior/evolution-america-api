/* Evolution America — idiomas: português (Brasil), inglês e espanhol.
   - O idioma fica salvo no aparelho (localStorage "ea-lang"); na 1ª visita segue o idioma do navegador.
   - O conteúdo das aulas vem de conteudo/<idioma>.js (carregado aqui, antes do app).
   - Os textos da tela são escritos em português no código; este arquivo troca pelo idioma escolhido
     usando o dicionário de assets/textos.js (frases exatas + modelos com números/nomes). */
(function () {
  'use strict';
  var LANGS = ['pt-BR', 'en', 'es'];
  var NOMES = { 'pt-BR': 'Português', en: 'English', es: 'Español' };
  var LOCALE = { 'pt-BR': 'pt-BR', en: 'en-US', es: 'es-US' };
  var VOZ = { 'pt-BR': 'pt-BR', en: 'en-US', es: 'es-US' };
  var V = '6';

  function salvo() { try { return localStorage.getItem('ea-lang'); } catch (e) { return null; } }
  function doNavegador() {
    var n = String(navigator.language || 'en').toLowerCase();
    return n.indexOf('pt') === 0 ? 'pt-BR' : n.indexOf('es') === 0 ? 'es' : 'en';
  }
  var lang = LANGS.indexOf(salvo()) >= 0 ? salvo() : doNavegador();
  document.documentElement.lang = lang;

  // conteúdo da trilha no idioma escolhido (síncrono: o app precisa dele ao iniciar)
  document.write('<script src="conteudo/' + lang + '.js?v=' + V + '"><\/script>');

  var dic = {}, modelos = [];
  function carregaDic() {
    var T = window.EA_TEXTOS || {};
    dic = (T.frases && T.frases[lang]) || {};
    modelos = ((T.modelos && T.modelos[lang]) || []).map(function (m) { return [new RegExp('^' + m[0] + '$'), m[1]]; });
  }

  // traduz uma frase em português; mantém emoji/símbolos do começo e do fim
  function t(pt, vars) {
    var s = traduz(String(pt == null ? '' : pt));
    if (vars) Object.keys(vars).forEach(function (k) { s = s.split('{' + k + '}').join(vars[k]); });
    return s;
  }
  function traduz(s) {
    if (lang === 'pt-BR' || !s) return s;
    var limpo = s.replace(/\s+/g, ' ').trim();
    if (!limpo) return s;
    var r = exato(limpo);
    if (r == null) {
      // separa prefixo/sufixo sem letras (emoji, pontuação, setas)
      var m = limpo.match(/^([^A-Za-zÀ-ÿ0-9"“(]*)([\s\S]*?)([^A-Za-zÀ-ÿ0-9"”)]*)$/);
      if (m && m[2]) {
        var semPrefixo = m[2] + m[3], t1 = m[1] ? exato(semPrefixo) : null;      // "✅ Turma criada!" → "Turma criada!"
        if (t1 != null) r = m[1] + t1;
        else if (m[1] || m[3]) { var meio = exato(m[2]); if (meio != null) r = m[1] + meio + m[3]; } // "Próxima aula →"
      }
    }
    if (r == null) return s;
    var ini = s.match(/^\s*/)[0], fim = s.match(/\s*$/)[0];
    return ini + r + fim;
  }
  function exato(x) {
    if (Object.prototype.hasOwnProperty.call(dic, x)) return dic[x];
    for (var i = 0; i < modelos.length; i++) {
      var m = x.match(modelos[i][0]);
      if (m) return modelos[i][1].replace(/\$(\d)/g, function (_, n) { var v = m[+n]; return v == null ? '' : (exato(v) != null ? exato(v) : v); });
    }
    return null;
  }

  // ---- tradução automática da tela ----
  var ATTRS = ['placeholder', 'title', 'aria-label', 'alt'];
  function pular(el) {
    for (var e = el; e && e.nodeType === 1; e = e.parentNode) {
      if (e.tagName === 'SCRIPT' || e.tagName === 'STYLE' || e.tagName === 'TEXTAREA' || (e.hasAttribute && e.hasAttribute('data-notr'))) return true;
    }
    return false;
  }
  function traduzNo(raiz) {
    if (lang === 'pt-BR' || !raiz) return;
    if (raiz.nodeType === 3) { traduzTexto(raiz); return; }
    if (raiz.nodeType !== 1 || pular(raiz)) return;
    var w = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT, null), n, lista = [];
    while ((n = w.nextNode())) lista.push(n);
    lista.forEach(traduzTexto);
    var els = [raiz].concat(Array.prototype.slice.call(raiz.querySelectorAll('[placeholder],[title],[aria-label],[alt]')));
    els.forEach(function (el) {
      if (pular(el)) return;
      ATTRS.forEach(function (a) { var v = el.getAttribute && el.getAttribute(a); if (v) { var tv = traduz(v); if (tv !== v) el.setAttribute(a, tv); } });
    });
  }
  function traduzTexto(n) {
    var v = n.nodeValue;
    if (!v || !/[A-Za-zÀ-ÿ]/.test(v) || pular(n.parentNode)) return;
    var tv = traduz(v);
    if (tv !== v) n.nodeValue = tv;
  }

  // ---- seletor de idioma (bandeiras) ----
  var BAND = {
    'pt-BR': '<svg viewBox="0 0 28 20" aria-hidden="true"><rect width="28" height="20" rx="3" fill="#229e45"/><path d="M14 3.2 25 10 14 16.8 3 10z" fill="#f8d12f"/><circle cx="14" cy="10" r="4.1" fill="#2b49a3"/><path d="M10.1 9.2c2.6-.5 5.3-.1 7.7 1.1" stroke="#fff" stroke-width=".8" fill="none"/></svg>',
    en: '<svg viewBox="0 0 28 20" aria-hidden="true"><rect width="28" height="20" rx="3" fill="#fff"/><g fill="#b22234"><rect y="0" width="28" height="1.54"/><rect y="3.08" width="28" height="1.54"/><rect y="6.15" width="28" height="1.54"/><rect y="9.23" width="28" height="1.54"/><rect y="12.31" width="28" height="1.54"/><rect y="15.38" width="28" height="1.54"/><rect y="18.46" width="28" height="1.54"/></g><rect width="12" height="10.77" fill="#3c3b6e"/></svg>',
    es: '<svg viewBox="0 0 28 20" aria-hidden="true"><rect width="28" height="20" rx="3" fill="#aa151b"/><rect y="5" width="28" height="10" fill="#f1bf00"/></svg>'
  };
  function seletor(el) {
    if (!el || el.dataset.pronto) return;
    el.dataset.pronto = '1'; el.setAttribute('data-notr', '');
    el.innerHTML = '<button type="button" class="ea-lang-b" aria-haspopup="true" aria-expanded="false" aria-label="Idioma / Language / Idioma">' + BAND[lang] + '<span>' + (lang === 'pt-BR' ? 'PT' : lang.toUpperCase()) + '</span><i aria-hidden="true">▾</i></button>' +
      '<ul class="ea-lang-m" role="menu" hidden>' + LANGS.map(function (l) { return '<li><button type="button" role="menuitem" data-l="' + l + '"' + (l === lang ? ' aria-current="true"' : '') + '>' + BAND[l] + '<span>' + NOMES[l] + '</span></button></li>'; }).join('') + '</ul>';
    var b = el.querySelector('.ea-lang-b'), m = el.querySelector('.ea-lang-m');
    b.onclick = function (e) { e.stopPropagation(); var abre = m.hidden; fechaTodos(); m.hidden = !abre; b.setAttribute('aria-expanded', abre); };
    m.querySelectorAll('[data-l]').forEach(function (x) { x.onclick = function () { definir(x.dataset.l); }; });
  }
  function fechaTodos() { document.querySelectorAll('.ea-lang-m').forEach(function (m) { m.hidden = true; }); }
  document.addEventListener('click', fechaTodos);

  function definir(l) {
    if (LANGS.indexOf(l) < 0 || l === lang) { fechaTodos(); return; }
    try { localStorage.setItem('ea-lang', l); } catch (e) {}
    // guarda no servidor para quem está logado (não bloqueia a troca)
    try { if (typeof window.EA_salvarIdioma === 'function') window.EA_salvarIdioma(l); } catch (e) {}
    try { sessionStorage.setItem('ea-voltar', '1'); } catch (e) {}
    setTimeout(function () { location.reload(); }, 150);
  }

  // ---- tela clara / escura ----
  function temaAtual() { return document.documentElement.getAttribute('data-tema') === 'claro' ? 'claro' : 'escuro'; }
  function rotuloTema(b) {
    var claro = temaAtual() === 'claro';
    b.innerHTML = '<span class="ic" aria-hidden="true">' + (claro ? '🌙' : '☀️') + '</span><span class="tx">' + t(claro ? 'Tela escura' : 'Tela clara') + '</span>';
    b.setAttribute('aria-label', t(claro ? 'Mudar para tela escura' : 'Mudar para tela clara'));
    b.setAttribute('aria-pressed', claro ? 'true' : 'false');
  }
  function trocaTema() {
    var novo = temaAtual() === 'claro' ? 'escuro' : 'claro';
    if (novo === 'claro') document.documentElement.setAttribute('data-tema', 'claro'); else document.documentElement.removeAttribute('data-tema');
    try { localStorage.setItem('ea-tema', novo); } catch (e) {}
    var meta = document.querySelector('meta[name=theme-color]'); if (meta) meta.setAttribute('content', novo === 'claro' ? '#f2f6f5' : '#12262d');
    document.querySelectorAll('.ea-tema-b').forEach(rotuloTema);
    logoDoTema();
  }
  // logo da entrada: versão clara (fundo transparente) na tela clara
  function logoDoTema() {
    var claro = temaAtual() === 'claro';
    document.querySelectorAll('.ea-logo-completo, .ea-logo-mobile').forEach(function (i) { i.src = claro ? 'assets/logo-completo-claro.webp?v=1' : 'assets/logo-completo.webp?v=2'; });
  }
  function botaoTema(el) {
    if (!el || !el.parentNode || (el.previousElementSibling && el.previousElementSibling.classList.contains('ea-tema-b'))) return;
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'ea-tema-b'; b.setAttribute('data-notr', '');
    b.onclick = function (e) { e.stopPropagation(); trocaTema(); };
    rotuloTema(b);
    el.parentNode.insertBefore(b, el);
  }

  window.EA = { lang: lang, locale: LOCALE[lang], voz: VOZ[lang], t: t, traduzNo: traduzNo, seletor: seletor, definir: definir, trocaTema: trocaTema, langs: LANGS };
  window.T = t;

  function iniciar() {
    carregaDic();
    document.querySelectorAll('[data-ea-lang]').forEach(seletor);
    document.querySelectorAll('[data-ea-lang]').forEach(botaoTema);
    logoDoTema();
    if (lang !== 'pt-BR') {
      traduzNo(document.body);
      document.title = traduz(document.title);
      new MutationObserver(function (lista) {
        lista.forEach(function (r) {
          if (r.type === 'characterData') traduzTexto(r.target);
          else if (r.type === 'attributes') { var v = r.target.getAttribute(r.attributeName); if (v) { var tv = traduz(v); if (tv !== v) r.target.setAttribute(r.attributeName, tv); } }
          else r.addedNodes.forEach(traduzNo);
        });
      }).observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
    }
    document.documentElement.classList.add('ea-pronto');
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar); else iniciar();
})();
