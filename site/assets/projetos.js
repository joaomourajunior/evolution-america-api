/* Evolution America — o que faltava nos cursos:
   • 🎯 Projeto do curso: missão prática de cada curso, entregue pelo estudante (texto + foto ou PDF) e avaliada
     pelo professor (✅ Aprovar ou ↩ Pedir ajuste, com recado e emoji). Aprovado soma 40 pontos.
   • 📌 Ideia principal: no começo de cada aula, a frase que resume a aula.
   • 📖 Glossário do curso: as palavras-chave de cada curso, explicadas para a idade.
   Dicionários próprios nos 3 idiomas (data-notr). */
'use strict';
(function () {
  const L = (window.EA && EA.lang) || 'pt-BR';
  const I = { 'pt-BR': 0, en: 1, es: 2 }[L] || 0;
  const D = {
    proj: ['🎯 Projeto do curso', '🎯 Course project', '🎯 Proyecto del curso'], missao: ['Sua missão', 'Your mission', 'Tu misión'], passos: ['Passo a passo', 'Step by step', 'Paso a paso'],
    criterios: ['O professor vai olhar', 'Your teacher will check', 'El profesor revisará'], exemplo: ['Exemplo', 'Example', 'Ejemplo'],
    bloq: ['🔒 Abre quando você aprovar o checkpoint de todas as aulas deste curso.', '🔒 Opens when you pass the checkpoint of every lesson in this course.', '🔒 Se abre cuando apruebes el checkpoint de todas las clases de este curso.'],
    escreva: ['Conte aqui o seu projeto (pode pedir ajuda da família para escrever)', 'Tell your project here (you can ask your family to help you write)', 'Cuenta aquí tu proyecto (puedes pedir ayuda a tu familia para escribir)'],
    foto: ['📷 Anexar foto ou PDF', '📷 Attach photo or PDF', '📷 Adjuntar foto o PDF'], tirar: ['Remover', 'Remove', 'Quitar'], enviar: ['Enviar para o professor', 'Send to my teacher', 'Enviar al profesor'], reenviar: ['Enviar nova versão', 'Send new version', 'Enviar nueva versión'],
    enviado: ['⏳ Enviado! Seu professor vai avaliar.', '⏳ Sent! Your teacher will review it.', '⏳ ¡Enviado! Tu profesor lo evaluará.'], ajuste: ['↩ O professor pediu um ajuste', '↩ Your teacher asked for a change', '↩ El profesor pidió un ajuste'], aprovado: ['🏆 Projeto aprovado! +40 pontos. Com a prova aprovada, o certificado do curso sai.', '🏆 Project approved! +40 points. With the exam passed, the course certificate is issued.', '🏆 ¡Proyecto aprobado! +40 puntos. Con el examen aprobado, sale el certificado del curso.'],
    obrig: ['🎓 Obrigatório para o certificado do curso.', '🎓 Required for the course certificate.', '🎓 Obligatorio para el certificado del curso.'],
    seuEnvio: ['Seu envio', 'Your submission', 'Tu envío'], versao: ['versão {n}', 'version {n}', 'versión {n}'], anexo: ['📎 Ver anexo', '📎 View attachment', '📎 Ver adjunto'], novo: ['Novo!', 'New!', '¡Nuevo!'],
    curtinho: ['Escreva pelo menos 20 letras contando o seu projeto.', 'Write at least 20 letters about your project.', 'Escribe al menos 20 letras sobre tu proyecto.'], grande: ['Arquivo muito grande. Use até 4 MB.', 'File too large. Use up to 4 MB.', 'Archivo muy grande. Usa hasta 4 MB.'], tipo: ['Use imagem (JPG, PNG, WEBP) ou PDF.', 'Use an image (JPG, PNG, WEBP) or PDF.', 'Usa imagen (JPG, PNG, WEBP) o PDF.'],
    glos: ['📖 Glossário do curso', '📖 Course glossary', '📖 Glosario del curso'], fechar: ['Fechar', 'Close', 'Cerrar'], buscar: ['Buscar palavra…', 'Search a word…', 'Buscar palabra…'],
    ideia: ['📌 Ideia principal da aula', '📌 Main idea of the lesson', '📌 Idea principal de la clase'],
    // escola
    projs: ['🎯 Projetos', '🎯 Projects', '🎯 Proyectos'], paraAvaliar: ['{n} para avaliar', '{n} to review', '{n} para evaluar'], nenhum: ['Nenhum projeto enviado ainda. Quando um estudante terminar as 4 aulas de um curso, ele envia o projeto e aparece aqui.', 'No projects sent yet. When a student finishes the 4 lessons of a course, they send the project and it shows up here.', 'Aún no hay proyectos. Cuando un estudiante termine las 4 clases de un curso, envía el proyecto y aparece aquí.'],
    st_enviado: ['⏳ Aguardando avaliação', '⏳ Waiting for review', '⏳ Esperando evaluación'], st_ajuste: ['↩ Ajuste pedido', '↩ Change requested', '↩ Ajuste pedido'], st_aprovado: ['✅ Aprovado', '✅ Approved', '✅ Aprobado'],
    avaliar: ['Avaliar', 'Review', 'Evaluar'], voltar: ['← Voltar', '← Back', '← Volver'], aprovar: ['✅ Aprovar', '✅ Approve', '✅ Aprobar'], pedir: ['↩ Pedir ajuste', '↩ Ask for a change', '↩ Pedir ajuste'],
    recado: ['Recado para o estudante (no ajuste, diga o que melhorar)', 'Note to the student (for a change, say what to improve)', 'Mensaje para el estudiante (en el ajuste, di qué mejorar)'], feito: ['Avaliação enviada!', 'Review sent!', '¡Evaluación enviada!'], certSaiu: ['🎓 Certificado do curso emitido!', '🎓 Course certificate issued!', '🎓 ¡Certificado del curso emitido!'], dizAjuste: ['Diga ao estudante o que ajustar.', 'Tell the student what to change.', 'Dile al estudiante qué ajustar.'],
    historico: ['Histórico', 'History', 'Historial'],
  };
  const t = (k, v) => { let s = D[k][I] || D[k][0]; if (v) Object.keys(v).forEach((n) => { s = s.split('{' + n + '}').join(v[n]); }); return s; };
  const e = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const quando = (iso) => (iso ? new Date(iso).toLocaleDateString(L, { day: '2-digit', month: '2-digit' }) : '');
  const lg = (o) => (o && (o[L] || o['pt-BR'])) || null;
  const toast = (m) => { if (typeof showToast === 'function') showToast(m); };
  const nomeCurso = (m) => { try { const x = COURSE.modules.find((k) => k.id === m); return x ? x.levelLabel : m; } catch (_) { return m; } };
  const EMOJIS = ['🏆', '🌟', '🚀', '👏', '💡', '❤️'];

  async function blobUrl(caminho) {
    const r = await fetch(API_BASE_URL + caminho, { headers: { Authorization: 'Bearer ' + AUTH_TOKEN } });
    if (!r.ok) throw new Error(); return URL.createObjectURL(await r.blob());
  }
  function abreAnexo(caminho) { blobUrl(caminho).then((u) => window.open(u, '_blank')).catch(() => toast('⚠️')); }
  // foto do celular: reduz para 1600px (JPG) antes de enviar; PDF vai como está
  function leArquivo(f) {
    return new Promise((ok, falha) => {
      if (!/^image\/(jpeg|png|webp)$|^application\/pdf$/.test(f.type)) return falha(new Error(t('tipo')));
      const rd = new FileReader();
      rd.onload = () => {
        if (f.type === 'application/pdf') { if (f.size > 4 * 1024 * 1024) return falha(new Error(t('grande'))); return ok({ url: rd.result, nome: f.name }); }
        const img = new Image();
        img.onload = () => { const k = Math.min(1, 1600 / Math.max(img.width, img.height)); const c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); ok({ url: c.toDataURL('image/jpeg', 0.85), nome: f.name.replace(/\.\w+$/, '') + '.jpg' }); };
        img.onerror = () => falha(new Error(t('tipo'))); img.src = rd.result;
      };
      rd.onerror = () => falha(new Error(t('tipo'))); rd.readAsDataURL(f);
    });
  }
  function janela(html) {
    const f = document.createElement('div'); f.className = 'modal-overlay active ea-janela pj-janela'; f.setAttribute('data-notr', '');
    f.innerHTML = `<div class="modal-card ea-form-card">${html}</div>`;
    f.addEventListener('click', (ev) => { if (ev.target === f) f.remove(); });
    document.body.appendChild(f); return f;
  }

  /* ---------- 📖 Glossário ---------- */
  function abreGlossario(m) {
    const g = lg((window.EA_GLOSSARIO || {})[m]) || [];
    const f = janela(`<div class="modal-icon">📖</div><h2>${e(t('glos'))} · ${e(nomeCurso(m))}</h2><input type="search" class="pj-busca" placeholder="${e(t('buscar'))}"><dl class="pj-glos">${g.map(([a, b]) => `<div><dt>${e(a)}</dt><dd>${e(b)}</dd></div>`).join('')}</dl><div class="ea-janela-bt"><button type="button" class="btn-primary" data-a="ok">${e(t('fechar'))}</button></div>`);
    f.querySelector('[data-a="ok"]').onclick = () => f.remove();
    f.querySelector('.pj-busca').oninput = (ev) => { const q = ev.target.value.toLowerCase(); f.querySelectorAll('.pj-glos > div').forEach((d) => { d.style.display = d.textContent.toLowerCase().includes(q) ? '' : 'none'; }); };
  }
  window.EA_abreGlossario = abreGlossario;

  /* ---------- 📌 Ideia principal no começo de cada aula ---------- */
  function poeIdeia(raizId, key) {
    const raiz = document.getElementById(raizId); if (!raiz || !key) return;
    const txt = ((window.EA_CONTEUDO || {}).EVOIA_LESSON_ANSWERS || {})[key]; if (!txt) return;
    let box = raiz.parentNode.querySelector('.pj-ideia');
    if (!box) { box = document.createElement('div'); box.className = 'pj-ideia'; box.setAttribute('data-notr', ''); raiz.parentNode.insertBefore(box, raiz); }
    const m = key.split('-')[0];
    box.innerHTML = `<div><b>${e(t('ideia'))}</b><p>${e(txt).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')}</p></div><button type="button" class="btn-ghost mini">${e(t('glos'))}</button>`;
    box.querySelector('button').onclick = () => abreGlossario(m);
  }
  if (typeof window.openStudentLesson === 'function') {
    const _os = window.openStudentLesson;
    window.openStudentLesson = function (key) { const r = _os.apply(this, arguments); setTimeout(() => poeIdeia('student-lesson-content', key), 30); return r; };
    try { openStudentLesson = window.openStudentLesson; } catch (_) {}
  }
  if (typeof window.goToLesson === 'function') {
    const _gl = window.goToLesson;
    window.goToLesson = async function (mi, li) { const r = await _gl.apply(this, arguments); try { const m = COURSE.modules[mi]; if (m) poeIdeia('lesson-content', m.id + '-l' + (li + 1)); } catch (_) {} return r; };
    try { goToLesson = window.goToLesson; } catch (_) {}
  }

  /* ---------- 🎯 Projeto do curso (estudante) ---------- */
  let PJ_ATUAL = null;
  async function mostraProjeto(m) {
    const area = document.getElementById('student-current-module-box'); if (!area || !IS_STUDENT) return;
    let box = document.getElementById('pj-aluno');
    if (!box) { box = document.createElement('section'); box.id = 'pj-aluno'; box.className = 'pj-aluno'; box.setAttribute('data-notr', ''); }
    if (box.parentNode !== area) area.appendChild(box);
    let lista; try { lista = (await apiFetch('/students/projetos')).projetos || {}; } catch (_) { box.innerHTML = ''; return; }
    const ids = Object.keys(lista);
    if (!ids.length) { box.innerHTML = ''; return; }
    // curso atual primeiro; os anteriores com projeto aberto aparecem como abas
    if (!PJ_ATUAL || !lista[PJ_ATUAL]) PJ_ATUAL = lista[m] ? m : ids[0];
    const abas = ids.filter((k) => k === m || (lista[k].liberado && (!lista[k].projeto || lista[k].projeto.status !== 'aprovado')) || (lista[k].projeto && lista[k].projeto.novo));
    if (!abas.includes(PJ_ATUAL)) abas.unshift(PJ_ATUAL);
    const x = lista[PJ_ATUAL]; const P = lg((window.EA_PROJETOS || {})[PJ_ATUAL]);
    if (!P) { box.innerHTML = ''; return; }
    const p = x.projeto; const st = p ? p.status : null;
    const podeEnviar = x.liberado && !document.body.classList.contains('ea-resp') && (!p || st === 'ajuste');
    const ult = p && p.avaliacoes.length ? p.avaliacoes[p.avaliacoes.length - 1] : null;
    box.innerHTML = `<div class="pj-cab"><h2>${e(t('proj'))}</h2><button type="button" class="btn-ghost mini" data-glos>${e(t('glos'))}</button></div>
      ${abas.length > 1 ? `<div class="pj-abas">${abas.map((k) => `<button type="button" class="${k === PJ_ATUAL ? 'on' : ''}" data-m="${k}">${e(nomeCurso(k))}${lista[k].projeto && lista[k].projeto.novo ? ' •' : ''}</button>`).join('')}</div>` : ''}
      <div class="pj-card ${st || (x.liberado ? 'aberto' : 'bloq')}">
        <h3>${e(P.titulo)}</h3><p class="pj-obrig">${e(t('obrig'))}</p>
        ${st === 'aprovado' ? `<div class="pj-faixa ok">${e(t('aprovado'))}</div>` : st === 'enviado' ? `<div class="pj-faixa esp">${e(t('enviado'))}</div>` : st === 'ajuste' ? `<div class="pj-faixa aj">${e(t('ajuste'))}</div>` : ''}
        ${ult ? `<div class="pj-fb"><span class="pj-emo">${e(ult.emoji)}</span><div><p>${e(ult.texto || '')}</p><small>${e(ult.de)}${ult.papel ? ' · ' + e(ult.papel) : ''} · ${e(quando(ult.em))}${p.novo ? ' · <b>' + e(t('novo')) + '</b>' : ''}</small></div></div>` : ''}
        <p class="pj-missao"><b>${e(t('missao'))}:</b> ${e(P.missao)}</p>
        <div class="pj-cols"><div><b>${e(t('passos'))}</b><ol>${P.passos.map((s) => `<li>${e(s)}</li>`).join('')}</ol></div><div><b>${e(t('criterios'))}</b><ul class="pj-check">${P.criterios.map((s) => `<li>${e(s)}</li>`).join('')}</ul></div></div>
        <details class="pj-ex"><summary>💡 ${e(t('exemplo'))}</summary><p>${e(P.exemplo)}</p></details>
        ${!x.liberado ? `<p class="pj-bloq">${e(t('bloq'))}</p>` : ''}
        ${podeEnviar ? `<div class="pj-form"><textarea rows="5" maxlength="4000" placeholder="${e(t('escreva'))}"></textarea>
          <div class="pj-linha"><label class="btn-ghost mini pj-arq">${e(t('foto'))}<input type="file" accept="image/jpeg,image/png,image/webp,application/pdf" hidden></label><span class="pj-arq-nome"></span>
          <button type="button" class="btn-primary" data-env>${e(st === 'ajuste' ? t('reenviar') : t('enviar'))}</button></div></div>` : ''}
        ${p && p.envios.length ? `<details class="pj-hist"><summary>${e(t('historico'))} (${p.envios.length})</summary>${p.envios.slice().reverse().map((v) => `<div class="pj-env"><small>${e(t('seuEnvio'))} · ${e(t('versao', { n: v.n }))} · ${e(quando(v.em))}</small><p>${e(v.texto)}</p>${v.anexo ? `<button type="button" class="btn-ghost mini" data-anx="${v.n}">${e(t('anexo'))}</button>` : ''}</div>`).join('')}${p.avaliacoes.slice(0, -1).reverse().map((a) => `<div class="pj-env fb"><small>${e(a.emoji)} ${e(a.de)} · ${e(quando(a.em))}</small><p>${e(a.texto || '')}</p></div>`).join('')}</details>` : ''}
      </div>`;
    box.querySelector('[data-glos]').onclick = () => abreGlossario(PJ_ATUAL);
    box.querySelectorAll('.pj-abas [data-m]').forEach((b) => { b.onclick = () => { PJ_ATUAL = b.dataset.m; mostraProjeto(m); }; });
    box.querySelectorAll('[data-anx]').forEach((b) => { b.onclick = () => abreAnexo('/students/projetos/' + PJ_ATUAL + '/anexo/' + b.dataset.anx); });
    if (p && p.novo) apiFetch('/students/projetos/' + PJ_ATUAL).catch(() => {});
    if (podeEnviar) {
      let anexo = null;
      const inp = box.querySelector('.pj-arq input'), nome = box.querySelector('.pj-arq-nome');
      inp.onchange = async () => { const f = inp.files[0]; if (!f) return; try { anexo = await leArquivo(f); nome.innerHTML = `📎 ${e(anexo.nome)} <button type="button" class="btn-ghost mini">${e(t('tirar'))}</button>`; nome.querySelector('button').onclick = () => { anexo = null; nome.innerHTML = ''; inp.value = ''; }; } catch (err) { anexo = null; toast('⚠️ ' + err.message); } };
      const bt = box.querySelector('[data-env]');
      bt.onclick = async () => {
        const texto = box.querySelector('.pj-form textarea').value.trim();
        if (texto.length < 20) return toast('⚠️ ' + t('curtinho'));
        bt.disabled = true;
        try { await apiFetch('/students/projetos/' + PJ_ATUAL, { method: 'POST', body: JSON.stringify({ texto, anexo }) }); toast(t('enviado')); mostraProjeto(m); }
        catch (err) { toast('⚠️ ' + ((err && err.message) || '')); bt.disabled = false; }
      };
    }
  }
  const _rcmb = window.renderCurrentModuleBox;
  if (typeof _rcmb === 'function') {
    const novo = function (modules) {
      const r = _rcmb.apply(this, arguments);
      try { const at = (modules || []).find((k) => k.status === 'atual') || (modules || []).filter((k) => k.status === 'concluido').pop(); if (at) setTimeout(() => mostraProjeto(at.id), 60); } catch (_) {}
      return r;
    };
    window.renderCurrentModuleBox = novo; try { renderCurrentModuleBox = novo; } catch (_) {}
  }

  /* ---------- 🎯 Projetos na escola (turma) ---------- */
  async function contaProjetos(cid, b) {
    try { const r = await apiFetch('/projetos?turma=' + cid); b.innerHTML = e(t('projs')) + (r.aguardando ? ` <span class="pj-badge">${e(t('paraAvaliar', { n: r.aguardando }))}</span>` : ''); } catch (_) { b.textContent = t('projs'); }
  }
  async function listaProjetos(cid, f) {
    let r; try { r = await apiFetch('/projetos?turma=' + cid); } catch (err) { return toast('⚠️ ' + ((err && err.message) || '')); }
    const html = `<div class="modal-icon">🎯</div><h2>${e(t('projs'))}</h2>
      ${r.projetos.length ? `<div class="pj-lista">${r.projetos.map((x) => `<button type="button" class="pj-item ${x.status}" data-sid="${x.studentId}" data-m="${x.m}"><span><b>${e(x.aluno)}</b><small>${e(nomeCurso(x.m))} · ${e(lg((window.EA_PROJETOS || {})[x.m]) ? lg(window.EA_PROJETOS[x.m]).titulo : '')}</small><i>${e(x.resumo)}</i></span><em>${e(t('st_' + x.status))}<small>${e(quando(x.enviadoEm))}</small></em></button>`).join('')}</div>` : `<p class="ea-dica">${e(t('nenhum'))}</p>`}
      <div class="ea-janela-bt"><button type="button" class="btn-primary" data-a="ok">${e(t('fechar'))}</button></div>`;
    if (!f) f = janela(html); else f.querySelector('.modal-card').innerHTML = html;
    f.querySelector('[data-a="ok"]').onclick = () => { f.remove(); const b = document.getElementById('pj-bt-turma'); if (b) contaProjetos(cid, b); };
    f.querySelectorAll('.pj-item').forEach((b) => { b.onclick = () => avaliaProjeto(cid, f, b.dataset.sid, b.dataset.m); });
  }
  async function avaliaProjeto(cid, f, sid, m) {
    let r; try { r = await apiFetch('/projetos/' + sid + '/' + m); } catch (err) { return toast('⚠️ ' + ((err && err.message) || '')); }
    const p = r.projeto, P = lg((window.EA_PROJETOS || {})[m]) || { titulo: '', criterios: [] }; const u = p.envios[p.envios.length - 1];
    let emo = '🏆';
    f.querySelector('.modal-card').innerHTML = `<button type="button" class="btn-ghost mini" data-a="volta">${e(t('voltar'))}</button>
      <h2 style="margin-top:10px;">${e(r.aluno)}</h2><p class="ea-dica" style="margin:0 0 10px;">${e(nomeCurso(m))} · ${e(P.titulo)} · ${e(t('st_' + p.status))}</p>
      <div class="pj-env"><small>${e(t('versao', { n: u.n }))} · ${e(quando(u.em))}</small><p>${e(u.texto)}</p>${u.anexo ? (u.anexo.tipo.startsWith('image/') ? '<img class="pj-img" alt="">' : `<button type="button" class="btn-ghost mini" data-anx="${u.n}">${e(t('anexo'))}</button>`) : ''}</div>
      <b>${e(t('criterios'))}</b><ul class="pj-check">${P.criterios.map((s) => `<li>${e(s)}</li>`).join('')}</ul>
      ${p.status !== 'aprovado' ? `<div class="rc-emos">${EMOJIS.map((x) => `<button type="button" class="${x === emo ? 'on' : ''}" data-e="${x}">${x}</button>`).join('')}</div>
      <textarea class="pj-recado" rows="3" maxlength="1000" placeholder="${e(t('recado'))}"></textarea>
      <div class="ea-janela-bt"><button type="button" class="btn-ghost" data-s="ajuste">${e(t('pedir'))}</button><button type="button" class="btn-primary" data-s="aprovado">${e(t('aprovar'))}</button></div>` : ''}
      ${p.avaliacoes.length ? `<details class="pj-hist" open><summary>${e(t('historico'))}</summary>${p.avaliacoes.slice().reverse().map((a) => `<div class="pj-env fb"><small>${e(a.emoji)} ${e(t('st_' + a.status))} · ${e(a.de)} · ${e(quando(a.em))}</small><p>${e(a.texto || '')}</p></div>`).join('')}</details>` : ''}`;
    const card = f.querySelector('.modal-card');
    card.querySelector('[data-a="volta"]').onclick = () => listaProjetos(cid, f);
    const img = card.querySelector('.pj-img'); if (img) blobUrl('/projetos/' + sid + '/' + m + '/anexo/' + u.n).then((x) => { img.src = x; img.onclick = () => window.open(x, '_blank'); }).catch(() => img.remove());
    card.querySelectorAll('[data-anx]').forEach((b) => { b.onclick = () => abreAnexo('/projetos/' + sid + '/' + m + '/anexo/' + b.dataset.anx); });
    card.querySelectorAll('[data-e]').forEach((b) => { b.onclick = () => { emo = b.dataset.e; card.querySelectorAll('[data-e]').forEach((o) => o.classList.toggle('on', o === b)); }; });
    card.querySelectorAll('[data-s]').forEach((b) => { b.onclick = async () => {
      const texto = card.querySelector('.pj-recado').value.trim();
      if (b.dataset.s === 'ajuste' && !texto) return toast('⚠️ ' + t('dizAjuste'));
      try { const rr = await apiFetch('/projetos/' + sid + '/' + m + '/avaliar', { method: 'POST', body: JSON.stringify({ status: b.dataset.s, texto, emoji: emo }) }); toast(rr && rr.certificado ? t('certSaiu') : emo + ' ' + t('feito')); listaProjetos(cid, f); }
      catch (err) { toast('⚠️ ' + ((err && err.message) || '')); }
    }; });
  }
  if (typeof openClassDetail === 'function') {
    const _oc = openClassDetail;
    openClassDetail = async function () {
      const x = await _oc.apply(this, arguments);
      if (!CURRENT_CLASS) return x;
      let b = document.getElementById('pj-bt-turma');
      if (!b) { const rk = document.getElementById('rc-bt-rank'); const lista = document.getElementById('students-list'); if (!lista) return x; b = document.createElement('button'); b.id = 'pj-bt-turma'; b.type = 'button'; b.className = 'btn-ghost'; b.setAttribute('data-notr', ''); b.style.margin = '0 0 14px 8px'; lista.parentNode.insertBefore(b, lista); if (rk) rk.after(b); }
      const cid = CURRENT_CLASS.id; b.onclick = () => listaProjetos(cid); contaProjetos(cid, b);
      return x;
    };
  }
})();
