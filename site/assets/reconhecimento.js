/* Evolution America — Ambiente Virtual do Estudante: cursos em capas com cadeado e reconhecimento.
   • Cursos em sequência no alto: o atual aberto, os concluídos com ✅ e certificado, os próximos com 🔒.
   • 🌟 Reconhecimento: elogios do professor com emoji (❤️ 👏 🌟 🚀 💡 🏆), pontos, selos simbólicos
     (Bronze, Prata, Ouro, Diamante), ranking da turma (só primeiro nome) e Estrela da Semana.
   • Na escola, o perfil do estudante ganha a caixa de elogios e a turma ganha o 🏆 Ranking. */
'use strict';
(function () {
  const L = (window.EA && EA.lang) || 'pt-BR';
  const I = { 'pt-BR': 0, en: 1, es: 2 }[L] || 0;
  const D = {
    rec: ['🌟 Meu reconhecimento', '🌟 My recognition', '🌟 Mi reconocimiento'], pts: ['pontos', 'points', 'puntos'],
    faltam: ['Faltam {n} pontos para o selo {s}', '{n} points to the {s} badge', 'Faltan {n} puntos para el sello {s}'], topo: ['Você conquistou o selo máximo!', 'You earned the top badge!', '¡Conquistaste el sello máximo!'],
    bronze: ['Bronze', 'Bronze', 'Bronce'], prata: ['Prata', 'Silver', 'Plata'], ouro: ['Ouro', 'Gold', 'Oro'], diamante: ['Diamante', 'Diamond', 'Diamante'], semSelo: ['Rumo ao primeiro selo', 'On the way to your first badge', 'Rumbo al primer sello'],
    estrela: ['⭐ Estrela da Semana: {n}', '⭐ Star of the Week: {n}', '⭐ Estrella de la Semana: {n}'], voceEstrela: ['⭐ Você é a Estrela da Semana da sua turma!', '⭐ You are your class’s Star of the Week!', '⭐ ¡Eres la Estrella de la Semana de tu grupo!'],
    elogios: ['Recados dos professores', 'Messages from teachers', 'Mensajes de los profesores'], nenhum: ['Quando seu professor elogiar seu esforço, aparece aqui. Cada elogio vale pontos!', 'When your teacher praises your effort, it shows up here. Each praise earns points!', 'Cuando tu profesor elogie tu esfuerzo, aparece aquí. ¡Cada elogio suma puntos!'],
    agradecer: ['❤️ Agradecer', '❤️ Say thanks', '❤️ Agradecer'], agradecido: ['✓ Agradecido', '✓ Thanked', '✓ Agradecido'],
    ranking: ['🏆 Ranking da turma', '🏆 Class ranking', '🏆 Ranking del grupo'], posicao: ['Você está em {p}º de {t}', 'You are #{p} of {t}', 'Estás en el {p}º de {t}'],
    como: ['Como ganhar pontos: checkpoint aprovado +10, prova do módulo +30, certificado +50, dias de estudo +2 e cada elogio do professor +10 a +20.', 'How to earn points: passed checkpoint +10, module exam +30, certificate +50, study days +2 and each teacher praise +10 to +20.', 'Cómo ganar puntos: checkpoint aprobado +10, examen del módulo +30, certificado +50, días de estudio +2 y cada elogio del profesor +10 a +20.'],
    novo: ['Novo!', 'New!', '¡Nuevo!'],
    concl: ['✅ Concluído · certificado', '✅ Completed · certificate', '✅ Concluido · certificado'], atual: ['▶ Em andamento', '▶ In progress', '▶ En curso'], abreApos: ['🔒 Abre depois do {c}', '🔒 Opens after {c}', '🔒 Se abre después de {c}'], foraEscola: ['🔒 A escola ainda não liberou', '🔒 Not enabled by the school yet', '🔒 La escuela aún no lo habilitó'], pausado: ['⏸ Pausado pela escola', '⏸ Paused by the school', '⏸ Pausado por la escuela'],
    cursos: ['Seus cursos', 'Your courses', 'Tus cursos'], cursosDica: ['Os cursos abrem um por um: termine todas as aulas e a prova do curso atual para liberar o próximo. O 6º curso forma professores de IA.', 'Courses open one at a time: finish all lessons and the exam of the current course to unlock the next. The 6th course trains AI teachers.', 'Los cursos se abren uno a uno: termina todas las clases y el examen del curso actual para liberar el siguiente. El 6º curso forma profesores de IA.'],
    // escola
    incentivo: ['🌟 Incentivo e engajamento', '🌟 Encouragement and engagement', '🌟 Incentivo y compromiso'], incDica: ['Elogie o esforço do estudante: ele vê na hora, ganha pontos e sobe no ranking da turma.', 'Praise the student’s effort: they see it right away, earn points and climb the class ranking.', 'Elogia el esfuerzo del estudiante: lo ve al instante, gana puntos y sube en el ranking del grupo.'],
    escreva: ['Escreva um recado curto (opcional)', 'Write a short note (optional)', 'Escribe un mensaje corto (opcional)'], enviar: ['Enviar elogio', 'Send praise', 'Enviar elogio'], enviado: ['Elogio enviado!', 'Praise sent!', '¡Elogio enviado!'], escolhaEmoji: ['Escolha um emoji', 'Pick an emoji', 'Elige un emoji'], apagar: ['Apagar', 'Delete', 'Borrar'],
    rankTit: ['🏆 Ranking da turma', '🏆 Class ranking', '🏆 Ranking del grupo'], fechar: ['Fechar', 'Close', 'Cerrar'], coracoes: ['{n} elogio(s) nesta semana', '{n} praise(s) this week', '{n} elogio(s) esta semana'],
  };
  const t = (k, v) => { let s = D[k][I] || D[k][0]; if (v) Object.keys(v).forEach((n) => { s = s.split('{' + n + '}').join(v[n]); }); return s; };
  const e = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const quando = (iso) => (iso ? new Date(iso).toLocaleDateString(L, { day: '2-digit', month: '2-digit' }) : '');
  const EMOJIS = ['❤️', '👏', '🌟', '🚀', '💡', '🏆'];

  /* ---------- cursos em medalhões (modelo oficial) com cadeado ---------- */
  if (typeof renderGamePath === 'function') {
    renderGamePath = function (modules) {
      const el = document.getElementById('student-game-path'); if (!el) return;
      el.className = 'game-path rc-cursos'; el.setAttribute('data-notr', '');
      el.innerHTML = '<div class="rc-trilho">' + modules.map((m, i) => {
        const ant = i > 0 ? modules[i - 1].levelLabel : '';
        const st = m.status === 'concluido' ? 'ok' : m.status === 'atual' ? 'atual' : m.status === 'pausado' ? 'pausa' : 'bloq';
        const pct = m.totalLessons ? Math.round((m.completedLessons || 0) / m.totalLessons * 100) : 0;
        const rot = st === 'ok' ? t('concl') : st === 'atual' ? t('atual') + ' · ' + pct + '%' : st === 'pausa' ? t('pausado') : m.status === 'nao_liberado' ? t('foraEscola') : t('abreApos', { c: ant });
        const n = Number(String(m.id).replace(/\D/g, '')) || i + 1;
        const img = 'assets/cursos-ic/m' + n + '-' + (st === 'bloq' || st === 'pausa' ? 'bloq' : 'livre') + '.webp?v=2';
        return (i ? `<span class="rc-liga ${st === 'bloq' || st === 'pausa' ? '' : 'on'}"></span>` : '') +
          `<button type="button" class="rc-no ${st}" data-st="${st}" title="${e(m.levelLabel + ' · ' + rot)}">
            <span class="rc-circ"><img src="${img}" alt="" loading="lazy" decoding="async"><b>${e(m.levelLabel)}</b>${st === 'ok' ? '<span class="rc-ok">✓</span>' : ''}</span>
            <small>${e(rot)}</small></button>`;
      }).join('') + '</div>';
      el.querySelectorAll('.rc-no').forEach((b) => { b.onclick = () => {
        if (b.dataset.st === 'atual') { const box = document.getElementById('student-current-module-box'); if (box) box.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
        else if (b.dataset.st === 'ok' && typeof window.goToBoletim === 'function') window.goToBoletim();
        else if (typeof showToast === 'function') showToast(b.querySelector('small').textContent);
      }; });
      const at = el.querySelector('.rc-no.atual'); if (at && el.scrollWidth > el.clientWidth) el.scrollLeft = Math.max(0, at.offsetLeft - 20);
    };
  }

  /* ---------- "Curso atual": a mesma imagem do medalhão no título ---------- */
  if (typeof window.renderCurrentModuleBox === 'function' || typeof renderCurrentModuleBox === 'function') {
    const _rc = window.renderCurrentModuleBox || renderCurrentModuleBox;
    const novoRC = function (modules) {
      const x = _rc.apply(this, arguments);
      try {
        const h = document.querySelector('#student-current-module-box .page-head h1'); if (!h || h.querySelector('.rc-h1-ic')) return x;
        const txt = h.textContent;
        const lista = (modules || []).slice().sort((a, b) => b.levelLabel.length - a.levelLabel.length);
        const m = lista.find((k) => txt.includes(k.levelLabel)); if (!m) return x;
        const n = Number(String(m.id).replace(/\D/g, '')) || 1;
        h.innerHTML = `<span class="rc-h1-ic"><img src="assets/cursos-ic/m${n}-livre.webp?v=2" alt=""></span>` + e(m.levelLabel);
      } catch (_) {}
      return x;
    };
    window.renderCurrentModuleBox = novoRC; try { renderCurrentModuleBox = novoRC; } catch (_) {}
  }

  /* ---------- reconhecimento no painel do estudante ---------- */
  function seloNome(s) { return s ? s.ic + ' ' + t(s.id) : '✨ ' + t('semSelo'); }
  function confete(alvo) {
    const box = document.createElement('div'); box.className = 'rc-confete';
    for (let i = 0; i < 28; i++) { const c = document.createElement('i'); c.textContent = EMOJIS[i % EMOJIS.length]; c.style.left = Math.random() * 100 + '%'; c.style.animationDelay = (Math.random() * 0.6) + 's'; box.appendChild(c); }
    alvo.appendChild(box); setTimeout(() => box.remove(), 2600);
  }
  async function mostraReconhecimento(cont) {
    const dash = cont || document.getElementById('student-view-dashboard'); if (!dash || !IS_STUDENT) return;
    let box = document.getElementById('rc-painel');
    if (box && box.parentElement !== dash) { box.remove(); box = null; }
    if (!box) { box = document.createElement('section'); box.id = 'rc-painel'; box.className = 'rc-painel'; box.setAttribute('data-notr', ''); dash.appendChild(box); }
    let r; try { r = await apiFetch('/students/reconhecimento'); } catch (_) { box.innerHTML = ''; return; }
    const s = r.selo, prog = s.prox ? Math.min(100, Math.round((r.pontos.total - (s.atual ? s.atual.min : 0)) / (s.prox.min - (s.atual ? s.atual.min : 0)) * 100)) : 100;
    box.innerHTML = `<h2>${e(t('rec'))}</h2>
      ${r.estrela ? `<div class="rc-estrela ${r.estrela.eu ? 'eu' : ''}">${e(r.estrela.eu ? t('voceEstrela') : t('estrela', { n: r.estrela.nome }))}</div>` : ''}
      <div class="rc-grade">
        <div class="rc-card rc-pontos"><div class="rc-num">${r.pontos.total}<small>${e(t('pts'))}</small></div><div class="rc-selo">${e(seloNome(s.atual))}</div>
          <div class="rc-prog"><span style="width:${prog}%"></span></div><small>${e(s.prox ? t('faltam', { n: s.falta, s: s.prox.ic + ' ' + t(s.prox.id) }) : t('topo'))}</small>
          <div class="rc-selos">${r.selos.map((x) => `<span class="${r.pontos.total >= x.min ? 'on' : ''}" title="${e(t(x.id))} · ${x.min}">${x.ic}</span>`).join('')}</div></div>
        <div class="rc-card rc-rank"><b>${e(t('ranking'))}</b><ol>${r.ranking.map((x) => `<li class="${x.eu ? 'eu' : ''}"><span>${e(x.nome)}</span><em>${x.pontos}</em></li>`).join('')}</ol><small>${e(t('posicao', { p: r.posicao, t: r.totalTurma }))}</small></div>
      </div>
      <div class="rc-card rc-elogios"><b>${e(t('elogios'))}</b>${r.elogios.length ? r.elogios.map((x, i) => `<div class="rc-el ${i < r.novos ? 'novo' : ''}"><span class="rc-emo">${e(x.emoji)}</span><div class="rc-el-tx">${x.texto ? `<p>${e(x.texto)}</p>` : ''}<small>${e(x.de)}${x.papel ? ' · ' + e(x.papel) : ''} · ${e(quando(x.em))}${i < r.novos ? ` · <b>${e(t('novo'))}</b>` : ''}</small></div>${!document.body.classList.contains('ea-resp') ? `<button type="button" class="btn-ghost mini" data-ag="${x.id}" ${x.agradecido ? 'disabled' : ''}>${e(x.agradecido ? t('agradecido') : t('agradecer'))}</button>` : ''}</div>`).join('') : `<p class="ea-dica">${e(t('nenhum'))}</p>`}</div>
      <p class="ea-dica">${e(t('como'))}</p>`;
    box.querySelectorAll('[data-ag]').forEach((b) => { b.onclick = async () => { try { await apiFetch('/students/reconhecimento/' + b.dataset.ag + '/agradecer', { method: 'POST' }); b.textContent = t('agradecido'); b.disabled = true; confete(box); } catch (_) {} }; });
    if (r.novos) confete(box);
  }
  if (typeof loadStudentProfile === 'function') {
    const _lp = loadStudentProfile;
    loadStudentProfile = window.loadStudentProfile = async function () { const x = await _lp.apply(this, arguments); setTimeout(() => mostraReconhecimento(), 50); return x; };
  }
  // responsável também vê (no boletim)
  if (typeof window.goToBoletim === 'function') {
    const _gb = window.goToBoletim;
    window.goToBoletim = async function () { const x = await _gb.apply(this, arguments); if (document.body.classList.contains('ea-resp')) setTimeout(() => mostraReconhecimento(document.getElementById('student-view-boletim')), 80); return x; };
  }

  /* ---------- escola: incentivo no perfil do estudante ---------- */
  if (typeof window.renderStudentProfile === 'function') {
    const _rp = window.renderStudentProfile;
    window.renderStudentProfile = function (s, className) {
      _rp.apply(this, arguments);
      const lessons = document.getElementById('sp-lessons'); const grade = lessons && lessons.closest('div[style*="grid"]'); if (!grade) return;
      let box = document.getElementById('rc-escola');
      if (!box) { box = document.createElement('div'); box.id = 'rc-escola'; box.className = 'rc-escola'; box.setAttribute('data-notr', ''); }
      if (grade.nextSibling !== box) grade.parentNode.insertBefore(box, grade.nextSibling);
      box.dataset.sid = s.id; carregaIncentivo(box, s.id);
    };
  }
  async function carregaIncentivo(box, sid) {
    let r; try { r = await apiFetch('/reconhecimento/aluno/' + sid); } catch (_) { box.innerHTML = ''; return; }
    let emo = '❤️';
    box.innerHTML = `<h3 style="margin:18px 0 6px;">${e(t('incentivo'))}</h3><p class="ea-dica" style="margin:0 0 10px;">${e(t('incDica'))}</p>
      <div class="rc-card"><div class="rc-esc-top"><div class="rc-num">${r.pontos.total}<small>${e(t('pts'))}</small></div><div class="rc-selo">${e(seloNome(r.selo.atual))}</div></div>
      <div class="rc-emos">${r.emojis.map((x) => `<button type="button" class="${x === emo ? 'on' : ''}" data-e="${e(x)}">${e(x)}</button>`).join('')}</div>
      <div class="rc-linha"><input type="text" maxlength="400" placeholder="${e(t('escreva'))}"><button type="button" class="btn-primary mini">${e(t('enviar'))}</button></div>
      <div class="rc-hist">${r.elogios.map((x) => `<div class="rc-el"><span class="rc-emo">${e(x.emoji)}</span><div class="rc-el-tx">${x.texto ? `<p>${e(x.texto)}</p>` : ''}<small>${e(x.de)} · ${e(quando(x.em))}${x.agradecido ? ' · ❤️ ' + e(t('agradecido')) : ''}</small></div><button type="button" class="btn-ghost mini" data-del="${x.id}">${e(t('apagar'))}</button></div>`).join('')}</div></div>`;
    box.querySelectorAll('[data-e]').forEach((b) => { b.onclick = () => { emo = b.dataset.e; box.querySelectorAll('[data-e]').forEach((o) => o.classList.toggle('on', o === b)); }; });
    const inp = box.querySelector('.rc-linha input');
    box.querySelector('.rc-linha button').onclick = async () => {
      try { await apiFetch('/reconhecimento/aluno/' + sid, { method: 'POST', body: JSON.stringify({ emoji: emo, texto: inp.value }) }); showToast(emo + ' ' + t('enviado')); confete(box); carregaIncentivo(box, sid); }
      catch (err) { showToast('⚠️ ' + ((err && err.message) || '')); }
    };
    box.querySelectorAll('[data-del]').forEach((b) => { b.onclick = async () => { try { await apiFetch('/reconhecimento/aluno/' + sid + '/' + b.dataset.del, { method: 'DELETE' }); carregaIncentivo(box, sid); } catch (err) { showToast('⚠️ ' + ((err && err.message) || '')); } }; });
  }
  /* ---------- escola: ranking da turma ---------- */
  if (typeof openClassDetail === 'function') {
    const _oc = openClassDetail;
    openClassDetail = async function () {
      const x = await _oc.apply(this, arguments);
      const v = document.getElementById('turma-detail-view'); if (!v || !CURRENT_CLASS) return x;
      let b = document.getElementById('rc-bt-rank');
      if (!b) { b = document.createElement('button'); b.id = 'rc-bt-rank'; b.type = 'button'; b.className = 'btn-ghost'; b.setAttribute('data-notr', ''); b.style.margin = '0 0 14px'; const lista = document.getElementById('students-list'); lista.parentNode.insertBefore(b, lista); }
      b.textContent = t('rankTit'); b.onclick = () => abreRanking(CURRENT_CLASS.id);
      return x;
    };
  }
  async function abreRanking(cid) {
    let r; try { r = await apiFetch('/reconhecimento/turma/' + cid); } catch (err) { return showToast('⚠️ ' + ((err && err.message) || '')); }
    const f = document.createElement('div'); f.className = 'modal-overlay active ea-janela'; f.setAttribute('data-notr', '');
    f.innerHTML = `<div class="modal-card ea-form-card"><div class="modal-icon">🏆</div><h2>${e(t('rankTit'))}</h2>
      ${r.estrela ? `<div class="rc-estrela">${e(t('estrela', { n: r.estrela.nome }))} · ${e(t('coracoes', { n: r.estrela.coracoes }))}</div>` : ''}
      <ol class="rc-rank-lista">${r.ranking.map((x, i) => `<li><span>${i < 3 ? ['🥇', '🥈', '🥉'][i] : (i + 1) + 'º'} ${e(x.nome)}</span><em>${x.pontos} ${e(t('pts'))}</em></li>`).join('')}</ol>
      <div class="ea-janela-bt"><button type="button" class="btn-primary" data-a="ok">${e(t('fechar'))}</button></div></div>`;
    f.querySelector('[data-a="ok"]').onclick = () => f.remove(); f.addEventListener('click', (ev) => { if (ev.target === f) f.remove(); });
    document.body.appendChild(f);
  }
})();
