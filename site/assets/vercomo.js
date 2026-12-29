/* Evolution America — 👁 Ver como (Painel do dono).
   O dono escolhe uma pessoa da escola (equipe, estudante ou responsável) e abre o ambiente dela numa nova aba,
   só para visualizar: nada é gravado (a API recusa qualquer alteração) e o acesso dura 1 hora.
   Este arquivo roda logo depois do app.js, antes de a sessão ser retomada. */
'use strict';
(function () {
  const L = (window.EA && EA.lang) || 'pt-BR';
  const I = { 'pt-BR': 0, en: 1, es: 2 }[L] || 0;
  const D = {
    bt: ['👁 Ver como', '👁 View as', '👁 Ver como'],
    tit: ['Ver como', 'View as', 'Ver como'], dica: ['Abra o ambiente de uma pessoa desta escola para conferir as telas. Abre numa nova aba, só para visualizar: nada é gravado e o acesso vale por 1 hora.', 'Open the environment of someone at this school to check the screens. It opens in a new tab, view only: nothing is saved and access lasts 1 hour.', 'Abre el ambiente de una persona de esta escuela para revisar las pantallas. Se abre en una nueva pestaña, solo para ver: no se guarda nada y el acceso dura 1 hora.'],
    equipe: ['🏫 Equipe', '🏫 Staff', '🏫 Equipo'], est: ['🎓 Estudantes', '🎓 Students', '🎓 Estudiantes'], resp: ['👨‍👩‍👧 Responsáveis', '👨‍👩‍👧 Guardians', '👨‍👩‍👧 Responsables'],
    abrir: ['Abrir', 'Open', 'Abrir'], vazio: ['Ninguém aqui ainda.', 'No one here yet.', 'Nadie aquí todavía.'], fechar: ['Fechar', 'Close', 'Cerrar'], buscar: ['Buscar nome…', 'Search name…', 'Buscar nombre…'],
    respDe: ['Responsável de {n}', 'Guardian of {n}', 'Responsable de {n}'],
    faixa: ['👁 Ver como: {n} · {p} · {e} — só visualização, nada é gravado.', '👁 Viewing as: {n} · {p} · {e} — view only, nothing is saved.', '👁 Ver como: {n} · {p} · {e} — solo visualización, no se guarda nada.'],
    sair: ['Fechar visualização', 'Close preview', 'Cerrar vista'], expirou: ['A visualização expirou (1 hora). Abra de novo pelo Painel.', 'The preview expired (1 hour). Open it again from the Panel.', 'La vista expiró (1 hora). Ábrela de nuevo desde el Panel.'],
    pEquipe: ['equipe', 'staff', 'equipo'], pAluno: ['estudante', 'student', 'estudiante'], pResp: ['responsável', 'guardian', 'responsable'],
  };
  const t = (k, v) => { let s = D[k][I] || D[k][0]; if (v) Object.keys(v).forEach((n) => { s = s.split('{' + n + '}').join(v[n]); }); return s; };
  const e = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* ---------- 1) na aba nova: entra no ambiente escolhido, sem guardar nada no aparelho ---------- */
  let VC = null;
  if (new URLSearchParams(location.search).get('vercomo') === '1') {
    try {
      const h = localStorage.getItem('ea-vercomo');
      if (h) { localStorage.removeItem('ea-vercomo'); sessionStorage.setItem('ea-vercomo', h); } // entrega de uma vez só
      VC = JSON.parse(sessionStorage.getItem('ea-vercomo') || 'null');
    } catch (_) { VC = null; }
    if (VC && VC.expira > Date.now()) {
      try {
        if (VC.papel === 'equipe') { sessionStorage.removeItem('evo_sess'); AUTH_TOKEN = VC.token; }
        else sessionStorage.setItem('evo_sess', JSON.stringify({ papel: 'student', token: VC.token }));
      } catch (_) {}
      document.documentElement.classList.add('ea-vercomo');
      const poeFaixa = () => {
        if (document.getElementById('ea-faixa-vercomo')) return;
        const f = document.createElement('div'); f.id = 'ea-faixa-vercomo'; f.setAttribute('data-notr', '');
        const p = VC.papel === 'equipe' ? t('pEquipe') : VC.papel === 'resp' ? t('pResp') : t('pAluno');
        f.innerHTML = `<span>${e(t('faixa', { n: VC.nome, p, e: VC.escola }))}</span><button type="button" class="btn-gold mini">${e(t('sair'))}</button>`;
        f.querySelector('button').onclick = () => { try { sessionStorage.removeItem('ea-vercomo'); sessionStorage.removeItem('evo_sess'); } catch (_) {} window.close(); setTimeout(() => { location.href = location.pathname; }, 200); };
        document.body.appendChild(f);
      };
      if (document.body) poeFaixa(); else document.addEventListener('DOMContentLoaded', poeFaixa);
      // pedidos de gravação recusados: um aviso só, sem encher a tela de erros
      try { const _af = apiFetch; let avisou = false; apiFetch = async function (path, opt) { try { return await _af(path, opt); } catch (err) { if (err && /^👁/.test(err.message || '')) { if (!avisou && typeof showToast === 'function') { avisou = true; showToast(err.message); } err.message = ''; } throw err; } }; } catch (_) {}
      // nesta aba nada fica salvo como sessão de escola
      try { const _g = window.guardaSessao; if (typeof _g === 'function') guardaSessao = function () {}; } catch (_) {}
    } else if (VC) {
      try { sessionStorage.removeItem('ea-vercomo'); sessionStorage.removeItem('evo_sess'); } catch (_) {}
      document.addEventListener('DOMContentLoaded', () => { if (typeof showToast === 'function') showToast('⏰ ' + t('expirou')); });
    }
  }

  /* ---------- 2) no Painel do dono: escolher a pessoa ---------- */
  async function abrir(schoolId) {
    let r; try { r = await apiFetch('/owner/ver-como/' + schoolId); } catch (err) { return showToast('⚠️ ' + ((err && err.message) || '')); }
    let aba = 'equipe';
    const f = document.createElement('div'); f.className = 'modal-overlay active ea-janela vc-janela'; f.setAttribute('data-notr', '');
    const itens = () => aba === 'equipe' ? r.equipe.map((u) => ({ papel: 'equipe', id: u.id, nome: u.nome, sub: u.papel }))
      : aba === 'aluno' ? r.estudantes.map((s) => ({ papel: 'aluno', id: s.id, nome: s.nome, sub: s.turma }))
      : r.estudantes.filter((s) => s.temResp).map((s) => ({ papel: 'resp', id: s.id, nome: t('respDe', { n: s.nome }), sub: s.turma }));
    const desenha = () => {
      const l = itens();
      f.innerHTML = `<div class="modal-card ea-form-card"><div class="modal-icon">👁</div><h2>${e(t('tit'))} · ${e(r.escola)}</h2><p class="ea-dica">${e(t('dica'))}</p>
        <div class="ea-voz-abas"><button type="button" data-a="equipe" class="${aba === 'equipe' ? 'on' : ''}">${e(t('equipe'))}</button><button type="button" data-a="aluno" class="${aba === 'aluno' ? 'on' : ''}">${e(t('est'))}</button><button type="button" data-a="resp" class="${aba === 'resp' ? 'on' : ''}">${e(t('resp'))}</button></div>
        <input type="search" class="pj-busca" placeholder="${e(t('buscar'))}">
        <div class="vc-lista">${l.length ? l.map((x) => `<div class="vc-item"><span><b>${e(x.nome)}</b><small>${e(x.sub || '')}</small></span><button type="button" class="btn-primary mini" data-p="${x.papel}" data-id="${x.id}" data-n="${e(x.nome)}">${e(t('abrir'))} ↗</button></div>`).join('') : `<p class="ea-dica">${e(t('vazio'))}</p>`}</div>
        <div class="ea-janela-bt"><button type="button" class="btn-ghost" data-x>${e(t('fechar'))}</button></div></div>`;
      f.querySelector('[data-x]').onclick = () => f.remove();
      f.querySelectorAll('[data-a]').forEach((b) => { b.onclick = () => { aba = b.dataset.a; desenha(); }; });
      f.querySelector('.pj-busca').oninput = (ev) => { const q = ev.target.value.toLowerCase(); f.querySelectorAll('.vc-item').forEach((d) => { d.style.display = d.textContent.toLowerCase().includes(q) ? '' : 'none'; }); };
      f.querySelectorAll('[data-p]').forEach((b) => { b.onclick = async () => {
        const w = window.open('', '_blank'); // abre já no toque (o iPhone bloqueia janelas abertas depois)
        try {
          const v = await apiFetch('/owner/ver-como', { method: 'POST', body: JSON.stringify({ schoolId, papel: b.dataset.p, id: Number(b.dataset.id) }) });
          localStorage.setItem('ea-vercomo', JSON.stringify({ token: v.token, papel: v.papel, nome: v.nome, escola: v.escola, expira: v.expira }));
          const url = location.pathname + '?vercomo=1';
          if (w) w.location.href = url; else location.href = url;
        } catch (err) { if (w) w.close(); showToast('⚠️ ' + ((err && err.message) || '')); }
      }; });
    };
    f.addEventListener('click', (ev) => { if (ev.target === f) f.remove(); });
    document.body.appendChild(f); desenha();
  }
  window.eaVerComo = abrir;
  // botão na ficha da escola (Painel do dono)
  // espera todos os scripts carregarem (o gestao.js redefine esta função)
  document.addEventListener('DOMContentLoaded', () => { if (typeof reloadOwnerSchoolDetail === 'function') {
    const _r = reloadOwnerSchoolDetail;
    reloadOwnerSchoolDetail = async function () {
      const x = await _r.apply(this, arguments);
      const box = document.getElementById('owner-school-status-box');
      if (box && !box.querySelector('.vc-bt') && typeof OWNER_CURRENT_SCHOOL_ID !== 'undefined') {
        const b = document.createElement('button'); b.type = 'button'; b.className = 'btn-primary vc-bt'; b.setAttribute('data-notr', ''); b.textContent = t('bt');
        b.onclick = () => abrir(OWNER_CURRENT_SCHOOL_ID); box.prepend(b);
      }
      return x;
    };
  } });
})();
