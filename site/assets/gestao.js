/* Evolution America — gestão: cursos como produtos, acessos master, equipe da escola,
   cursos ligados/desligados por escola e dados permanentes.
   Carrega depois de app.js e substitui/estende algumas funções dele (mesmo nome = mesma tela). */
'use strict';

/* ===================== utilidades ===================== */
const esc = (s) => escapeHtml(s == null ? '' : String(s));
const ehLoginValido = (u) => /^[a-z0-9._-]{3,40}$/i.test(u || '');
const senhaBoa = (p) => typeof p === 'string' && p.length >= 8 && /[A-Za-z]/.test(p) && /\d/.test(p);
function gerarSenha(){
  const pal = ['Sol', 'Mar', 'Rio', 'Luz', 'Lua', 'Ceu', 'Ola', 'Vale', 'Pico', 'Ilha'];
  const r = (n) => { const a = new Uint32Array(1); crypto.getRandomValues(a); return a[0] % n; };
  const letras = 'abcdefghjkmnpqrstuvwxyz';
  return pal[r(pal.length)] + String(1000 + r(9000)) + letras[r(letras.length)] + letras[r(letras.length)];
}
const PAPEL = {
  admin: () => T('👑 Master da escola'),
  coordenacao: () => T('Coordenação'),
  professor: () => T('Professor(a)'),
  secretaria: () => T('Secretaria'),
};
const papelTxt = (r) => (PAPEL[r] ? PAPEL[r]() : r);
const LINK_PLATAFORMA = 'https://evolution-america.up.railway.app'; // link curto, sempre o mesmo para enviar

/* Formulário próprio (várias perguntas numa janela só) — sem prompt/confirm do navegador.
   campos: [{ id, rotulo, tipo: text|password|select|checks|textarea, placeholder, valor, opcoes:[{v,t,on}], obrigatorio, dica }] */
function eaForm({ titulo, texto, campos, ok, icone }){
  return new Promise((resolve) => {
    const fundo = document.createElement('div');
    fundo.className = 'modal-overlay active ea-janela';
    const campo = (c) => {
      const lbl = `<label for="eaf-${c.id}">${esc(c.rotulo)}${c.obrigatorio ? ' *' : ''}</label>`;
      const dica = c.dica ? `<div class="ea-dica" style="margin:4px 0 0;">${esc(c.dica)}</div>` : '';
      if (c.tipo === 'select') return `<div class="field">${lbl}<select id="eaf-${c.id}">${c.opcoes.map(o => `<option value="${esc(o.v)}" ${o.v === c.valor ? 'selected' : ''}>${esc(o.t)}</option>`).join('')}</select>${dica}</div>`;
      if (c.tipo === 'checks') return `<div class="field"><label>${esc(c.rotulo)}</label><div class="ea-checks" id="eaf-${c.id}">${c.opcoes.map(o => `<label class="ea-check"><input type="checkbox" value="${esc(o.v)}" ${o.on ? 'checked' : ''}> <span>${esc(o.t)}</span></label>`).join('')}</div>${dica}</div>`;
      if (c.tipo === 'imagem') return `<div class="field"><label>${esc(c.rotulo)}</label><div class="ea-capa-campo" id="eaf-${c.id}" data-estado="igual">
        <div class="ea-capa-mini" style="${c.atual ? `background-image:url('${esc(c.atual)}')` : ''}">${c.atual ? '' : '🖼️'}</div>
        <div class="bts"><button type="button" class="btn-ghost mini" data-capa="escolher">📷 ${esc(T('Escolher imagem'))}</button>${c.personalizada ? `<button type="button" class="btn-ghost mini" data-capa="padrao">↺ ${esc(T('Voltar à capa padrão'))}</button>` : ''}</div>
        <input type="file" accept="image/*" hidden></div>${dica}</div>`;
      if (c.tipo === 'textarea') return `<div class="field">${lbl}<textarea id="eaf-${c.id}" rows="3" maxlength="600" placeholder="${esc(c.placeholder || '')}">${esc(c.valor || '')}</textarea>${dica}</div>`;
      if (c.tipo === 'password') return `<div class="field">${lbl}<div class="ea-senha"><input type="text" id="eaf-${c.id}" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="${esc(c.placeholder || T('8+ caracteres, letras e números'))}" value="${esc(c.valor || '')}"><button type="button" class="ea-ver-senha" data-gera="${c.id}">🎲 ${esc(T('Gerar'))}</button></div>${dica}</div>`;
      return `<div class="field">${lbl}<input type="text" id="eaf-${c.id}" maxlength="${c.max || 120}" ${c.login ? 'autocapitalize="none" autocomplete="off" spellcheck="false"' : ''} placeholder="${esc(c.placeholder || '')}" value="${esc(c.valor || '')}">${dica}</div>`;
    };
    fundo.innerHTML = `<div class="modal-card ea-form-card" role="dialog" aria-modal="true">
      ${icone ? `<div class="modal-icon">${icone}</div>` : ''}
      <h2 style="margin-bottom:8px;">${esc(titulo)}</h2>
      ${texto ? `<p class="lead">${esc(texto)}</p>` : ''}
      ${campos.map(campo).join('')}
      <div class="ea-form-erro" role="alert"></div>
      <div class="ea-janela-bt"><button type="button" class="btn-ghost" data-r="0">${esc(T('Cancelar'))}</button><button type="button" class="btn-primary" data-r="1">${esc(ok || T('Salvar'))}</button></div>
    </div>`;
    const fim = (r) => { fundo.remove(); resolve(r); };
    fundo.addEventListener('click', (e) => { if (e.target === fundo) fim(null); });
    fundo.querySelector('[data-r="0"]').onclick = () => fim(null);
    fundo.querySelectorAll('[data-gera]').forEach((b) => { b.onclick = () => { fundo.querySelector('#eaf-' + b.dataset.gera).value = gerarSenha(); }; });
    fundo.querySelectorAll('.ea-capa-campo').forEach((box) => {
      const inp = box.querySelector('input[type=file]'), mini = box.querySelector('.ea-capa-mini');
      box.querySelector('[data-capa="escolher"]').onclick = () => inp.click();
      const pd = box.querySelector('[data-capa="padrao"]');
      if (pd) pd.onclick = () => { box.dataset.estado = 'padrao'; box._v = null; mini.style.backgroundImage = ''; mini.textContent = '↺'; };
      inp.onchange = async () => { const f = inp.files && inp.files[0]; if (!f) return;
        try { box._v = await reduzCapa(f); box.dataset.estado = 'nova'; mini.style.backgroundImage = `url('${box._v}')`; mini.textContent = ''; }
        catch (e) { showToast('⚠️ ' + e.message); } };
    });
    fundo.querySelector('[data-r="1"]').onclick = () => {
      const v = {}; let falta = null;
      campos.forEach((c) => {
        const el = fundo.querySelector('#eaf-' + c.id);
        if (c.tipo === 'imagem') { v[c.id] = el.dataset.estado === 'igual' ? undefined : el._v; return; }
        if (c.tipo === 'checks') v[c.id] = [...el.querySelectorAll('input:checked')].map(i => i.value);
        else v[c.id] = (el.value || '').trim();
        if (c.obrigatorio && !v[c.id] && !falta) falta = c;
      });
      const erro = fundo.querySelector('.ea-form-erro');
      if (falta) { erro.textContent = '⚠️ ' + T('Preencha: {campo}', { campo: falta.rotulo }); fundo.querySelector('#eaf-' + falta.id).focus(); return; }
      for (const c of campos) {
        if (c.tipo === 'password' && v[c.id] && !senhaBoa(v[c.id])) { erro.textContent = '⚠️ ' + T('A senha precisa ter pelo menos 8 caracteres, com letras e números'); return; }
        if (c.login && v[c.id] && !ehLoginValido(v[c.id])) { erro.textContent = '⚠️ ' + T('O usuário deve ter de 3 a 40 caracteres: letras, números, ponto, hífen ou sublinhado (sem espaços)'); return; }
      }
      fim(v);
    };
    document.body.appendChild(fundo);
    const primeiro = fundo.querySelector('input[type=text], select, textarea');
    if (primeiro) setTimeout(() => primeiro.focus(), 50);
  });
}

/* capa do curso: recorte 3:4 no centro, 600x800, JPEG leve (feito no próprio aparelho) */
function reduzCapa(arquivo){
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(arquivo); const img = new Image();
    img.onload = () => {
      const W = 800, H = 600, r = Math.max(W / img.naturalWidth, H / img.naturalHeight);
      const w = W / r, h = H / r, c = document.createElement('canvas'); c.width = W; c.height = H;
      c.getContext('2d').drawImage(img, (img.naturalWidth - w) / 2, (img.naturalHeight - h) / 2, w, h, 0, 0, W, H);
      URL.revokeObjectURL(url); resolve(c.toDataURL('image/jpeg', 0.86));
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error(T('Não consegui abrir esta imagem. Tente outra foto.'))); };
    img.src = url;
  });
}
const urlCapa = (u) => (!u ? null : (u.startsWith('/api/') ? API_BASE_URL.replace(/\/api$/, '') + u : u));

/* Janela "envie estes dados para a pessoa": copiar e WhatsApp */
function eaEnviarAcesso({ titulo, nome, escola, usuario, senha, papel }){
  const msg = T('Olá, {nome}! Seu acesso à plataforma Evolution America está pronto.', { nome }) + '\n\n'
    + T('🔗 Entre por aqui: {link}', { link: LINK_PLATAFORMA }) + '\n'
    + (escola ? T('🏫 Escola: {escola}', { escola }) + '\n' : '')
    + T('👤 Usuário: {usuario}', { usuario }) + '\n'
    + T('🔑 Senha provisória: {senha}', { senha }) + '\n\n'
    + T('No primeiro acesso a plataforma pede para você criar a sua própria senha.') + '\n'
    + T('Depois, abra o menu 🎯 TLT Fácil: é um tour guiado que mostra tudo na prática.');
  const fundo = document.createElement('div');
  fundo.className = 'modal-overlay active ea-janela';
  fundo.innerHTML = `<div class="modal-card ea-form-card" role="dialog" aria-modal="true">
    <div class="modal-icon">📨</div>
    <h2 style="margin-bottom:8px;">${esc(titulo)}</h2>
    <p class="lead">${esc(T('Envie a mensagem abaixo para {nome}. A senha é provisória: no 1º acesso a pessoa cria a dela.', { nome }))}</p>
    <textarea class="ea-msg" rows="9" readonly data-notr>${esc(msg)}</textarea>
    <div class="ea-janela-bt">
      <button type="button" class="btn-ghost" data-a="copiar">📋 ${esc(T('Copiar mensagem'))}</button>
      <a class="btn-ghost ea-bt-link" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(msg)}">💬 WhatsApp</a>
      <button type="button" class="btn-primary" data-a="ok">${esc(T('Pronto'))}</button>
    </div>
  </div>`;
  fundo.querySelector('[data-a="ok"]').onclick = () => fundo.remove();
  fundo.addEventListener('click', (e) => { if (e.target === fundo) fundo.remove(); });
  fundo.querySelector('[data-a="copiar"]').onclick = async () => {
    try { await navigator.clipboard.writeText(msg); } catch (e) { const t = fundo.querySelector('.ea-msg'); t.select(); try { document.execCommand('copy'); } catch (_) {} }
    showToast('📋 ' + T('Mensagem copiada!'));
  };
  document.body.appendChild(fundo);
}

/* ===================== DONO: catálogo de cursos ===================== */
let CATALOGO = [];
async function carregaCatalogo(){
  const d = await apiFetch('/owner/catalog');
  CATALOGO = d.courses || [];
  return CATALOGO;
}
// cartão em formato de cartaz (3:4), sempre no mesmo modelo: faixa com a logo, foto do curso e cartão branco com nome, público e descrição
function fotoCurso(c){
  const capa = urlCapa(c.cover) || '';
  if (/\/api\/capas\//.test(capa)) return capa;                 // foto própria enviada pelo dono
  if (c.builtin) return 'assets/capas/foto-' + c.id + '.webp?v=2'; // foto padrão do curso
  return '';
}
// tira da descrição o que já aparece no selo de público (ex.: "Especialização: ...")
function descSemRepetir(c){
  let d = String(c.desc || '').trim(); const a = String(c.audience || '').trim();
  if (a && d.toLowerCase().startsWith(a.toLowerCase())) { d = d.slice(a.length).replace(/^[\s:–—-]+/, ''); d = d.charAt(0).toUpperCase() + d.slice(1); }
  return d;
}
function cartazCurso(c, rodape, selo, extraClasse){
  const foto = fotoCurso(c), desc = descSemRepetir(c);
  return `<article class="ea-cartaz ${c.archived ? 'arquivado' : ''} ${extraClasse || ''}">
    <div class="ea-cartaz-img ea-capa-modelo" ${c.ready ? `role="button" tabindex="0" title="${esc(T('Ver conteúdo'))}" onclick="verConteudoCurso('${esc(c.id)}', '${esc((c.modules || []).join(','))}')"` : ''}>
      <div class="cm-topo" data-notr><img src="assets/simbolo.webp?v=3" alt=""><span class="cm-marca"><b>EVOLUTION</b><i>AMERICA</i></span></div>
      <div class="cm-foto">${foto ? `<img src="${esc(foto)}" alt="" loading="lazy" data-notr>` : `<span class="cm-ic">${esc(c.icon || '📘')}</span>`}</div>
      <div class="cm-cartao"><b data-notr>${esc(c.name)}</b>${c.audience ? `<span class="cm-idade" data-notr>${esc(c.audience)}</span>` : ''}${desc ? `<p data-notr>${esc(desc)}</p>` : ''}</div>
    </div>
    <div class="ea-cartaz-rodape">${selo ? `<div class="ea-cartaz-selo">${selo}</div>` : ''}${rodape}</div>
  </article>`;
}
function badgeCurso(c){
  if (c.archived) return `<span class="ea-badge cinza">${esc(T('Arquivado'))}</span>`;
  return c.ready ? `<span class="ea-badge verde">${esc(T('Conteúdo pronto'))}</span>` : `<span class="ea-badge ouro">${esc(T('Em preparação'))}</span>`;
}
function checksCursos(el, marcados, { soAtivos = true } = {}){
  const lista = CATALOGO.filter(c => !soAtivos || !c.archived || marcados.includes(c.id));
  el.innerHTML = lista.map(c => `
    <label class="ea-curso-op">
      <input type="checkbox" value="${esc(c.id)}" ${marcados.includes(c.id) ? 'checked' : ''}>
      <span class="ic">${esc(c.icon)}</span>
      <span class="tx"><b data-notr>${esc(c.name)}</b><small data-notr>${esc(c.audience || '')}</small></span>
      ${c.ready ? '' : `<span class="ea-badge ouro">${esc(T('Em preparação'))}</span>`}
    </label>`).join('') || `<p class="ea-dica">${esc(T('Nenhum curso no catálogo ainda.'))}</p>`;
}
const marcadosEm = (el) => [...el.querySelectorAll('input:checked')].map(i => i.value);

async function goToOwnerCourses(){
  ownerSetActiveNav('courses');
  ownerShowView('owner-view-courses');
  ownerSetBreadcrumb([{ label: T('Cursos (produtos)') }]);
  const el = document.getElementById('owner-courses-list');
  el.innerHTML = `<p class="ea-dica">${esc(T('Carregando...'))}</p>`;
  try {
    await carregaCatalogo();
    el.innerHTML = CATALOGO.map(c => cartazCurso(c, `
          <span class="ea-cartaz-info">🏫 ${esc(c.schools === 1 ? T('1 escola') : T('{n} escolas', { n: c.schools }))}</span>
          <span class="acoes">
            ${c.ready ? `<button class="btn-primary mini" onclick="verConteudoCurso('${esc(c.id)}')">👁 ${esc(T('Ver conteúdo'))}</button>` : ''}
            <button class="btn-ghost mini" onclick="ownerEditCourse('${esc(c.id)}')">✏️ ${esc(T('Editar'))}</button>
            ${c.builtin ? '' : `<button class="btn-ghost mini" onclick="ownerArchiveCourse('${esc(c.id)}', ${!c.archived})">${c.archived ? '♻️ ' + esc(T('Reativar')) : '🗄️ ' + esc(T('Arquivar'))}</button>`}
          </span>`, badgeCurso(c))).join('');
  } catch (e) { el.innerHTML = ''; showToast('⚠️ ' + (e.message || T('Não foi possível carregar os cursos.'))); }
}

function camposCurso(c){
  const n = (c && c.names) || {}, a = (c && c.audiences) || {}, d = (c && c.descs) || {};
  return [
    { id: 'cpt', rotulo: T('Foto da capa em português'), tipo: 'imagem', atual: c ? urlCapa(capaDe(c, 'pt-BR')) : null, personalizada: c && (c.customCovers || []).includes('pt-BR'), dica: T('Use uma foto deitada (ex.: 1600 x 1200). A logo, o nome, a idade e a descrição entram sozinhos no modelo da capa.') },
    { id: 'cen', rotulo: T('Foto da capa em inglês (opcional)'), tipo: 'imagem', atual: c && (c.customCovers || []).includes('en') ? urlCapa(capaDe(c, 'en')) : null, personalizada: c && (c.customCovers || []).includes('en'), dica: T('Se ficar sem foto própria, usa a foto em português.') },
    { id: 'ces', rotulo: T('Foto da capa em espanhol (opcional)'), tipo: 'imagem', atual: c && (c.customCovers || []).includes('es') ? urlCapa(capaDe(c, 'es')) : null, personalizada: c && (c.customCovers || []).includes('es'), dica: T('Se ficar sem foto própria, usa a foto em português.') },
    { id: 'icon', rotulo: T('Ícone (um emoji)'), valor: (c && c.icon) || '📘', max: 4 },
    { id: 'pt', rotulo: T('Nome em português'), valor: n['pt-BR'] || '', obrigatorio: true, max: 100 },
    { id: 'en', rotulo: T('Nome em inglês'), valor: n.en || '', placeholder: T('Se ficar vazio, usa o nome em português'), max: 100 },
    { id: 'es', rotulo: T('Nome em espanhol'), valor: n.es || '', placeholder: T('Se ficar vazio, usa o nome em português'), max: 100 },
    { id: 'apt', rotulo: T('Para quem é (português)'), valor: a['pt-BR'] || '', placeholder: T('Ex: 11 a 14 anos'), max: 60 },
    { id: 'aen', rotulo: T('Para quem é (inglês)'), valor: a.en || '', placeholder: 'Ex: ages 11-14', max: 60 },
    { id: 'aes', rotulo: T('Para quem é (espanhol)'), valor: a.es || '', placeholder: 'Ej: 11 a 14 años', max: 60 },
    { id: 'dpt', rotulo: T('Descrição (português)'), tipo: 'textarea', valor: d['pt-BR'] || '' },
    { id: 'den', rotulo: T('Descrição (inglês)'), tipo: 'textarea', valor: d.en || '' },
    { id: 'des', rotulo: T('Descrição (espanhol)'), tipo: 'textarea', valor: d.es || '' },
    { id: 'ch', rotulo: T('Carga horária no certificado (horas)'), valor: c && c.cargaHoraria ? String(c.cargaHoraria) : '', placeholder: T('Vazio = a plataforma calcula pelo conteúdo das aulas'), max: 6 },
  ];
}
const capaDe = (c, l) => ((c.customCovers || []).includes(l) ? '/api/capas/' + encodeURIComponent(c.id) + '?lang=' + l + '&v=' + Date.now() : (l === 'pt-BR' ? c.cover : null));
const corpoCurso = (v) => ({
  covers: Object.fromEntries([['pt-BR', v.cpt], ['en', v.cen], ['es', v.ces]].filter(([, x]) => x !== undefined)),
  icon: v.icon,
  names: { 'pt-BR': v.pt, en: v.en || v.pt, es: v.es || v.pt },
  audiences: { 'pt-BR': v.apt, en: v.aen || v.apt, es: v.aes || v.apt },
  descs: { 'pt-BR': v.dpt, en: v.den || v.dpt, es: v.des || v.dpt },
  cargaHoraria: v.ch ? v.ch : null,
});

async function ownerNewCourse(){
  const v = await eaForm({ titulo: T('Novo curso (produto)'), icone: '📦', texto: T('O curso entra no catálogo como "Em preparação". Você já pode vender e liberar para escolas; o conteúdo das aulas é publicado pela Evolution America.'), campos: camposCurso(null), ok: T('Criar curso') });
  if (!v) return;
  try {
    const corpo = corpoCurso(v);
    const r = await apiFetch('/owner/catalog', { method: 'POST', body: JSON.stringify(corpo) });
    if (Object.keys(corpo.covers).length) await apiFetch('/owner/catalog/' + encodeURIComponent(r.course.id), { method: 'PUT', body: JSON.stringify({ covers: corpo.covers }) });
    showToast('✅ ' + T('Curso criado no catálogo!')); goToOwnerCourses();
  }
  catch (e) { showToast('⚠️ ' + (e.message || T('Não foi possível salvar.'))); }
}
async function ownerEditCourse(id){
  const c = CATALOGO.find(x => x.id === id); if (!c) return;
  const v = await eaForm({ titulo: T('Editar curso'), icone: c.icon, campos: camposCurso(c), ok: T('Salvar') });
  if (!v) return;
  try { await apiFetch('/owner/catalog/' + encodeURIComponent(id), { method: 'PUT', body: JSON.stringify(corpoCurso(v)) }); showToast('✅ ' + T('Curso atualizado!')); goToOwnerCourses(); }
  catch (e) { showToast('⚠️ ' + (e.message || T('Não foi possível salvar.'))); }
}
async function ownerArchiveCourse(id, arquivar){
  if (arquivar && !(await eaConfirma(T('Arquivar este curso? Ele sai da lista de cursos para vender. As escolas que já contrataram continuam com ele.'), T('Arquivar'), false))) return;
  try { await apiFetch('/owner/catalog/' + encodeURIComponent(id), { method: 'PUT', body: JSON.stringify({ archived: arquivar }) }); goToOwnerCourses(); }
  catch (e) { showToast('⚠️ ' + (e.message || T('Não foi possível salvar.'))); }
}

/* ===================== DONO: escolas ===================== */
async function alertaDadosPermanentes(){
  const box = document.getElementById('owner-persist-alert'); if (!box) return;
  try {
    const st = await apiFetch('/owner/status');
    box.innerHTML = st.persistent ? '' : `
      <div class="ea-alerta">
        <b>⚠️ ${esc(T('Os dados ainda não estão num disco permanente.'))}</b>
        <p>${esc(T('Enquanto isso não for feito, escolas e alunos cadastrados podem sumir na próxima atualização do sistema. Faça uma vez no Railway (2 minutos):'))}</p>
        <ol>
          <li>${esc(T('Abra o projeto extraordinary-miracle e clique no quadro evolution-america-api.'))}</li>
          <li>${esc(T('Aba Settings → role até Volumes → + New Volume. Em Mount path escreva /data e confirme.'))}</li>
          <li>${esc(T('Aba Variables → + New Variable: nome DATA_DIR, valor /data. Clique em Add e depois em Deploy.'))}</li>
        </ol>
        <p>${esc(T('Até lá, use "💾 Baixar cópia de segurança" no menu sempre que cadastrar algo importante.'))}</p>
      </div>`;
  } catch (e) { box.innerHTML = ''; }
}

async function goToOwnerSchools(){
  ownerSetActiveNav('schools');
  ownerShowView('owner-view-schools');
  ownerSetBreadcrumb([{ label: T('Escolas') }]);
  alertaDadosPermanentes();
  try {
    const [data] = await Promise.all([apiFetch('/owner/schools'), carregaCatalogo().catch(() => [])]);
    const cx = document.getElementById('owner-new-school-courses');
    if (cx && !cx.dataset.pronto) { checksCursos(cx, CATALOGO.filter(c => c.ready && !c.archived).map(c => c.id)); cx.dataset.pronto = '1'; }
    const tS = data.schools.length, tC = data.schools.reduce((a, s) => a + s.totalClasses, 0), tE = data.schools.reduce((a, s) => a + s.totalStudents, 0);
    document.getElementById('owner-schools-stats').innerHTML = `<div><b>${tS}</b>${esc(T('Escolas'))}</div><div><b>${tC}</b>${esc(T('Turmas'))}</div><div><b>${tE}</b>${esc(T('Estudantes'))}</div><div><b>${CATALOGO.filter(c => !c.archived).length}</b>${esc(T('Cursos à venda'))}</div>`;
    document.getElementById('owner-schools-list').innerHTML = data.schools.map(s => `
      <div class="lesson-row" onclick="goToOwnerSchoolDetail(${s.id})">
        <div class="lesson-num">🏫</div>
        <div class="lesson-info">
          <h4 data-notr>${esc(s.name)}</h4>
          <div class="meta">
            ${s.active ? '' : `<span class="ea-badge vermelho">${esc(T('Suspensa'))}</span>`}
            <span>👑 <span data-notr>${esc((s.masters || []).join(', ') || '—')}</span></span>
            <span>📦 ${esc(T('{n} cursos', { n: s.totalCourses ?? '—' }))}</span>
            <span>${esc(s.totalClasses === 1 ? T('1 turma') : T('{n} turmas', { n: s.totalClasses }))}</span>
            <span>${esc(s.totalStudents === 1 ? T('1 estudante') : T('{n} estudantes', { n: s.totalStudents }))}</span>
          </div>
        </div>
        <div class="chev">→</div>
      </div>`).join('') || `<div class="soon-box" style="text-align:left;"><p>${esc(T('Nenhuma escola cadastrada ainda. Use o formulário acima: ela fica registrada aqui na hora.'))}</p></div>`;
  } catch (err) { showToast('⚠️ ' + (err.message || T('Não foi possível carregar as escolas.'))); }
}

async function ownerSubmitNewSchool(){
  const val = (id) => document.getElementById(id).value.trim();
  const schoolName = val('owner-new-school-name'), city = val('owner-new-school-city'), state = val('owner-new-school-state').toUpperCase();
  const adminName = val('owner-new-admin-name'), adminUsername = val('owner-new-admin-username'), adminPassword = document.getElementById('owner-new-admin-password').value.trim();
  const licenses = marcadosEm(document.getElementById('owner-new-school-courses'));
  if (!schoolName || !adminName || !adminUsername || !adminPassword) return showToast('⚠️ ' + T('Preencha nome da escola, nome do master, usuário e senha.'));
  if (!ehLoginValido(adminUsername)) return showToast('⚠️ ' + T('O usuário deve ter de 3 a 40 caracteres: letras, números, ponto, hífen ou sublinhado (sem espaços)'));
  if (!senhaBoa(adminPassword)) return showToast('⚠️ ' + T('A senha precisa ter pelo menos 8 caracteres, com letras e números'));
  if (!licenses.length && !(await eaConfirma(T('Nenhum curso marcado. A escola vai entrar sem cursos até você liberar algum. Continuar?'), T('Continuar'), false))) return;
  const btn = document.querySelector('#owner-view-schools .btn-primary[onclick="ownerSubmitNewSchool()"]');
  if (btn) btn.disabled = true;
  try {
    await apiFetch('/owner/schools', { method: 'POST', body: JSON.stringify({ schoolName, city, state, adminName, adminUsername, adminPassword, licenses, lang: EA.lang }) });
    ['owner-new-school-name', 'owner-new-school-city', 'owner-new-school-state', 'owner-new-admin-name', 'owner-new-admin-username', 'owner-new-admin-password'].forEach(id => { document.getElementById(id).value = ''; });
    showToast('✅ ' + T('Escola cadastrada e registrada na plataforma!'));
    await goToOwnerSchools();
    eaEnviarAcesso({ titulo: T('Acesso master criado'), nome: adminName, escola: schoolName, usuario: adminUsername, senha: adminPassword, papel: T('👑 Master da escola') });
  } catch (err) { showToast('⚠️ ' + (err.message || T('Não foi possível cadastrar a escola.'))); }
  finally { if (btn) btn.disabled = false; }
}

let OWNER_SCHOOL_CACHE = null;
async function reloadOwnerSchoolDetail(){
  const schoolId = OWNER_CURRENT_SCHOOL_ID;
  try {
    const [data] = await Promise.all([apiFetch(`/owner/schools/${schoolId}`), CATALOGO.length ? Promise.resolve() : carregaCatalogo().catch(() => [])]);
    const s = data.school; OWNER_SCHOOL_CACHE = s;
    document.getElementById('owner-school-detail-name').textContent = s.name;
    document.getElementById('owner-school-detail-slug').textContent = s.slug + (s.city ? ' · ' + s.city + (s.state ? '/' + s.state : '') : '');
    document.getElementById('owner-school-status-box').innerHTML = `
      <span class="pill-status ${s.active ? 'ok' : 'blocked'}">${s.active ? '🟢 ' + esc(T('Acesso ativo')) : '🔴 ' + esc(T('Acesso suspenso'))}</span>
      <button class="btn-ghost" style="${s.active ? 'border-color:var(--danger);color:var(--danger);' : 'border-color:var(--green-1);color:var(--green-1);'}" onclick="toggleOwnerSchoolStatus(${s.id}, ${s.active})">${s.active ? '🔒 ' + esc(T('Suspender acesso da escola')) : '🔓 ' + esc(T('Reativar acesso da escola'))}</button>
      <button class="btn-ghost" style="border-color:var(--danger);color:var(--danger);" onclick="ownerDeleteSchool(${s.id}, OWNER_SCHOOL_CACHE.name)">🗑️ ${esc(T('Excluir escola'))}</button>`;
    checksCursos(document.getElementById('owner-school-licenses'), s.licenses || []);
    const masters = s.users.filter(u => u.role === 'admin' && u.active !== false).length;
    document.getElementById('owner-school-users').innerHTML = s.users.map(u => `
      <div class="lesson-row" style="cursor:default;">
        <div class="lesson-num">${u.role === 'admin' ? '👑' : '👤'}</div>
        <div class="lesson-info">
          <h4 data-notr>${esc(u.name || u.username)}</h4>
          <div class="meta"><span>${esc(T('usuário: {u}', { u: u.username }))}</span><span>${esc(papelTxt(u.role))}</span>${u.active === false ? `<span class="ea-badge vermelho">${esc(T('Pausado'))}</span>` : ''}</div>
        </div>
        <div class="ea-acoes">
          <button class="btn-primary mini" onclick="ownerEnviarAcesso(${u.id})">📲 ${esc(T('Enviar acesso (WhatsApp)'))}</button>
          <button class="btn-ghost mini" onclick="openOwnerEditUser(${s.id}, ${u.id}, OWNER_SCHOOL_CACHE.users.find(x=>x.id===${u.id}).username, OWNER_SCHOOL_CACHE.users.find(x=>x.id===${u.id}).name || '')">✏️ ${esc(T('Login/senha'))}</button>
          ${u.role === 'admin'
            ? (masters > 1 ? `<button class="btn-ghost mini" onclick="ownerSetRole(${u.id}, 'coordenacao')">⬇️ ${esc(T('Tirar master'))}</button>` : '')
            : `<button class="btn-ghost mini ouro" onclick="ownerSetRole(${u.id}, 'admin')">👑 ${esc(T('Dar nível master'))}</button>`}
        </div>
      </div>`).join('') || `<div class="soon-box" style="text-align:left;"><p>${esc(T('Nenhum usuário.'))}</p></div>`;
    document.getElementById('owner-school-classes').innerHTML = s.classes.map(c => `
      <div class="lesson-row" style="cursor:default;">
        <div class="lesson-num">🎓</div>
        <div class="lesson-info"><h4 data-notr>${esc(c.name)}</h4><div class="meta"><span>${esc(c.students.length === 1 ? T('1 estudante') : T('{n} estudantes', { n: c.students.length }))}</span></div></div>
      </div>`).join('') || `<div class="soon-box" style="text-align:left;"><p>${esc(T('Nenhuma turma criada ainda.'))}</p></div>`;
  } catch (err) { showToast('⚠️ ' + (err.message || T('Não foi possível carregar o detalhe da escola.'))); }
}
async function ownerSaveLicenses(){
  const licenses = marcadosEm(document.getElementById('owner-school-licenses'));
  try { await apiFetch(`/owner/schools/${OWNER_CURRENT_SCHOOL_ID}/licenses`, { method: 'PUT', body: JSON.stringify({ licenses }) }); showToast('✅ ' + T('Cursos da escola salvos!')); reloadOwnerSchoolDetail(); }
  catch (e) { showToast('⚠️ ' + (e.message || T('Não foi possível salvar.'))); }
}
async function ownerSetRole(userId, role){
  const u = OWNER_SCHOOL_CACHE && OWNER_SCHOOL_CACHE.users.find(x => x.id === userId); if (!u) return;
  const txt = role === 'admin'
    ? T('Dar nível master para {nome}? Essa pessoa passa a criar funcionários, liberar senhas e ligar cursos da escola.', { nome: u.name || u.username })
    : T('Tirar o nível master de {nome}? Ela continua na escola como coordenação.', { nome: u.name || u.username });
  if (!(await eaConfirma(txt, role === 'admin' ? T('Dar nível master') : T('Tirar master'), role !== 'admin'))) return;
  try { await apiFetch(`/owner/schools/${OWNER_CURRENT_SCHOOL_ID}/users/${userId}/role`, { method: 'PUT', body: JSON.stringify({ role }) }); showToast('✅ ' + T('Nível de acesso atualizado!')); reloadOwnerSchoolDetail(); }
  catch (e) { showToast('⚠️ ' + (e.message || T('Não foi possível salvar.'))); }
}
async function ownerNewSchoolUser(){
  const v = await eaForm({ titulo: T('Novo acesso master'), icone: '👑', texto: T('Use para o sócio ou outro responsável da escola. O nível master cuida da equipe, das senhas e dos cursos ligados.'), ok: T('Criar acesso'), campos: [
    { id: 'name', rotulo: T('Nome completo'), obrigatorio: true },
    { id: 'username', rotulo: T('Usuário (login)'), obrigatorio: true, login: true, placeholder: 'ex: joao.socio', max: 40 },
    { id: 'password', rotulo: T('Senha provisória'), tipo: 'password', obrigatorio: true, valor: gerarSenha() },
  ] });
  if (!v) return;
  try {
    await apiFetch(`/owner/schools/${OWNER_CURRENT_SCHOOL_ID}/users`, { method: 'POST', body: JSON.stringify({ ...v, role: 'admin' }) });
    await reloadOwnerSchoolDetail();
    eaEnviarAcesso({ titulo: T('Acesso master criado'), nome: v.name, escola: OWNER_SCHOOL_CACHE && OWNER_SCHOOL_CACHE.name, usuario: v.username, senha: v.password, papel: T('👑 Master da escola') });
  } catch (e) { showToast('⚠️ ' + (e.message || T('Não foi possível salvar.'))); }
}

/* ===================== ESCOLA: módulos liberados ===================== */
const modulosLiberados = () => (CURRENT_SCHOOL && Array.isArray(CURRENT_SCHOOL.modules)) ? CURRENT_SCHOOL.modules : COURSE.modules.map(m => m.id);
const moduloLiberado = (id) => modulosLiberados().includes(id);
async function atualizaModulos(){
  try { const d = await apiFetch('/schools/courses'); if (CURRENT_SCHOOL) CURRENT_SCHOOL.modules = d.modules; return d; } catch (e) { return null; }
}

const _renderCourseOrig = renderCourse;
renderCourse = function(){
  _renderCourseOrig();
  // estrutura: cada nível é um CURSO; dentro dele, o módulo com a seu caminho de aulas
  const st = document.querySelector('#view-course .stats div:first-child');
  if (st) st.innerHTML = `<b>${COURSE.modules.length}</b>${esc(T('Cursos'))}`;
  document.querySelectorAll('#trail-list .trail-item').forEach((item, idx) => {
    const m = COURSE.modules[idx]; if (!m) return;
    const tag = item.querySelector('.lvl-tag'), h4 = item.querySelector('h4');
    if (tag) tag.textContent = T('Curso {n}', { n: idx + 1 }) + ' · ' + m.levelLabel + (m.ageRange ? ' · ' + m.ageRange : '');
    if (h4) h4.textContent = T('Módulo 1') + ' · ' + m.title;
  });
  document.querySelectorAll('#trail-list .trail-item').forEach((item, idx) => {
    const m = COURSE.modules[idx]; if (!m || moduloLiberado(m.id)) return;
    item.classList.add('ea-nao-liberado');
    const tag = item.querySelector('.lvl-tag');
    if (tag && !tag.querySelector('.ea-badge')) tag.insertAdjacentHTML('beforeend', ` <span class="ea-badge cinza">🔒 ${esc(T('Não liberado na escola'))}</span>`);
  });
};
const _goToModuleOrig = goToModule;
goToModule = function(idx){
  const m = COURSE.modules[idx];
  if (API_AVAILABLE && m && !moduloLiberado(m.id)) {
    const admin = CURRENT_USER && CURRENT_USER.role === 'admin';
    showToast('🔒 ' + (admin ? T('Este curso não está ligado na sua escola. Veja em Configurações → Cursos da escola.') : T('Este curso não está liberado na sua escola. Fale com a direção.')));
    return;
  }
  _goToModuleOrig(idx);
};
const _renderHubOrig = renderHub;
renderHub = function(){
  _renderHubOrig();
  const sp = document.querySelector('#course-grid .course-card .course-meta span');
  if (sp) sp.textContent = '📦 ' + T('{n} cursos', { n: COURSE.modules.length });
  const card = document.querySelector('#course-grid .new-course');
  if (card) {
    const admin = CURRENT_USER && CURRENT_USER.role === 'admin';
    card.onclick = () => (admin ? goToConfig().then(() => { const s = document.getElementById('config-courses-section'); if (s) s.scrollIntoView({ behavior: 'smooth' }); }) : showToast('📦 ' + T('Os cursos da escola são escolhidos pela direção.')));
    card.querySelector('b').textContent = T('Cursos da escola');
    card.querySelector('span').textContent = admin ? T('Veja os cursos contratados e ligue os que vai usar') : T('Os cursos da escola são escolhidos pela direção.');
    card.querySelector('.plus').textContent = '📦';
  }
  if (API_AVAILABLE && CURRENT_SCHOOL && Array.isArray(CURRENT_SCHOOL.modules)) {
    const meta = document.querySelector('#course-grid .course-card .course-meta');
    if (meta && !meta.querySelector('.ea-lib')) meta.insertAdjacentHTML('beforeend', `<span class="ea-lib">🔓 ${esc(T('{n} de {t} cursos liberados', { n: CURRENT_SCHOOL.modules.length, t: COURSE.modules.length }))}</span>`);
  }
};

function marcaOpcoesModulo(){
  const sel = document.getElementById('student-form-module'); if (!sel) return;
  [...sel.options].forEach(o => { const ok = !API_AVAILABLE || moduloLiberado(o.value); o.disabled = !ok; o.textContent = o.textContent.replace(/ — 🔒.*$/, '') + (ok ? '' : ' — 🔒 ' + T('não liberado')); });
  if (sel.selectedOptions[0] && sel.selectedOptions[0].disabled) { const p = [...sel.options].find(o => !o.disabled); if (p) sel.value = p.value; }
}
const _openAddOrig = openAddStudentModal;
openAddStudentModal = function(){ _openAddOrig(); marcaOpcoesModulo(); };
const _openEditOrig = openEditStudentModal;
openEditStudentModal = function(...a){ _openEditOrig(...a); marcaOpcoesModulo(); };
const _applyLevOrig = applyLevelingSuggestion;
applyLevelingSuggestion = function(moduleId){
  if (API_AVAILABLE && !moduloLiberado(moduleId)) {
    const lib = modulosLiberados();
    const ordem = COURSE.modules.map(m => m.id);
    const perto = lib.slice().sort((a, b) => Math.abs(ordem.indexOf(a) - ordem.indexOf(moduleId)) - Math.abs(ordem.indexOf(b) - ordem.indexOf(moduleId)))[0];
    showToast('ℹ️ ' + T('O nível sugerido não está liberado na escola. Escolhemos o mais próximo liberado.'));
    if (perto) moduleId = perto;
  }
  _applyLevOrig(moduleId);
};

/* ===================== ESCOLA: permissões no menu ===================== */
const _applyPermsOrig = applyUserPermissionsToUI;
applyUserPermissionsToUI = function(user){
  _applyPermsOrig(user);
  const admin = user && user.role === 'admin';
  const perms = admin ? { treinamento: true } : (user && user.permissions) || {};
  const b = document.querySelector('.sb-item[data-nav="tlt"]');
  if (b) b.style.display = perms.treinamento === false ? 'none' : '';
  const cs = document.getElementById('config-courses-section');
  if (cs) cs.style.display = admin ? '' : 'none';
  // iniciais de verdade no topo (antes ficava "PD" fixo)
  const av = document.querySelector('#app-shell .avatar-pill .av');
  const nome = (user && (user.name || user.username)) || '';
  if (av && nome) av.textContent = nome.split(/[\s.]+/).filter(Boolean).slice(0, 2).map(w => w[0].toUpperCase()).join('');
};

/* ===================== ESCOLA: cursos da escola ===================== */
async function loadSchoolCourses(){
  const el = document.getElementById('school-courses-list'); if (!el) return;
  const d = await atualizaModulos();
  if (!d) { el.innerHTML = ''; return; }
  el.innerHTML = d.courses.map(c => cartazCurso(c,
      c.ready
        ? `<button class="ea-switch ${c.enabled ? 'on' : ''}" role="switch" aria-checked="${c.enabled}" onclick="schoolToggleCourse('${esc(c.id)}', ${!c.enabled})"><i></i><span>${esc(c.enabled ? T('Ligado na escola') : T('Ligar na escola'))}</span></button>${c.enabled ? `<button class="btn-ghost mini" onclick="verConteudoCurso('${esc(c.id)}', '${esc((c.modules || []).join(','))}')">👁 ${esc(T('Ver conteúdo'))}</button>` : ''}`
        : `<span class="ea-dica" style="margin:0;">${esc(T('Contratado. O conteúdo chega em breve.'))}</span>`,
      c.ready ? (c.enabled ? `<span class="ea-badge verde">${esc(T('Ligado'))}</span>` : `<span class="ea-badge cinza">${esc(T('Desligado'))}</span>`) : `<span class="ea-badge ouro">${esc(T('Em preparação'))}</span>`,
      c.enabled && c.ready ? 'ligado' : 'apagado')).join('') || `<p class="ea-dica">${esc(T('Sua escola ainda não tem cursos contratados. Fale com a Evolution America.'))}</p>`;
}
async function schoolToggleCourse(id, ligar){
  if (!ligar && !(await eaConfirma(T('Desligar este curso? Turmas e estudantes deixam de vê-lo agora. O progresso fica guardado e volta quando você ligar de novo.'), T('Desligar'), false))) return;
  try {
    const d = await apiFetch('/schools/courses/' + encodeURIComponent(id), { method: 'PUT', body: JSON.stringify({ enabled: ligar }) });
    if (CURRENT_SCHOOL) CURRENT_SCHOOL.modules = d.modules;
    showToast(ligar ? '✅ ' + T('Curso ligado na escola!') : '⏸ ' + T('Curso desligado.'));
    loadSchoolCourses();
  } catch (e) { showToast('⚠️ ' + (e.message || T('Não foi possível salvar.'))); }
}

const _goToConfigOrig = goToConfig;
goToConfig = async function(){
  await _goToConfigOrig();
  if (CURRENT_USER && CURRENT_USER.role === 'admin') await loadSchoolCourses();
};

/* ===================== ESCOLA: equipe ===================== */
let EQUIPE = [];
function tltResumo(u){
  const t = (u.tlt || {}).equipe || (u.tlt || {}).master;
  if (!t) return `<span class="ea-badge cinza">🎯 ${esc(T('TLT não iniciado'))}</span>`;
  if (t.certAt) return `<span class="ea-badge verde">🏅 ${esc(T('TLT concluído'))}</span>`;
  return `<span class="ea-badge ouro">🎯 ${esc(T('TLT: {n} passos', { n: (t.done || []).length }))}</span>`;
}
renderSchoolTeam = function(users){
  EQUIPE = users;
  const el = document.getElementById('school-team-list');
  el.innerHTML = users.map(u => {
    const admin = u.role === 'admin';
    return `
    <div class="lesson-row ${u.active === false ? 'ea-pausado' : ''}" style="cursor:default;">
      <div class="lesson-num">${admin ? '👑' : '👤'}</div>
      <div class="lesson-info">
        <h4 data-notr>${esc(u.name || u.username)}${u.me ? ' · ' + esc(T('você')) : ''}</h4>
        <div class="meta">
          <span>${esc(T('usuário: {u}', { u: u.username }))}</span>
          <span>${esc(papelTxt(u.role))}</span>
          ${u.active === false ? `<span class="ea-badge vermelho">⏸ ${esc(T('Pausado'))}</span>` : ''}
          ${u.mustChangePassword ? `<span class="ea-badge ouro">🔑 ${esc(T('Senha provisória'))}</span>` : ''}
          ${!admin ? tltResumo(u) : ''}
        </div>
      </div>
      <div class="ea-acoes">
        ${admin ? `<span class="pill-status ok">${esc(T('Acesso total'))}</span>` : `
          <button class="btn-ghost mini" onclick="openSchoolPermissions(${u.id})">🛡️ ${esc(T('Acesso'))}</button>
          <button class="btn-ghost mini" onclick="schoolStaffPassword(${u.id})">🔑 ${esc(T('Liberar senha'))}</button>
          <button class="btn-ghost mini" onclick="schoolStaffRole(${u.id})">🔁 ${esc(T('Função'))}</button>
          <button class="btn-ghost mini" onclick="schoolStaffActive(${u.id}, ${u.active === false})">${u.active === false ? '▶️ ' + esc(T('Reativar')) : '⏸ ' + esc(T('Pausar'))}</button>`}
      </div>
    </div>`;
  }).join('') || `<div class="soon-box" style="text-align:left;"><p>${esc(T('Nenhum outro usuário nesta escola ainda.'))}</p></div>`;
};
const opcoesFuncao = (v) => ['coordenacao', 'professor', 'secretaria'].map(r => ({ v: r, t: papelTxt(r) }));
const PERMS_LISTA = () => [
  { v: 'turmas', t: T('Minhas Turmas') }, { v: 'relatorios', t: T('Relatórios') }, { v: 'evoia', t: T('EVO IA') },
  { v: 'tickets', t: T('Dúvidas dos Estudantes') }, { v: 'treinamento', t: '🎯 ' + T('TLT Fácil (treinamento da plataforma)') },
];
async function schoolNewStaff(){
  const v = await eaForm({ titulo: T('Novo funcionário'), icone: '👥', texto: T('A pessoa entra com a senha provisória e cria a dela no 1º acesso. Você pode mudar tudo depois.'), ok: T('Criar acesso'), campos: [
    { id: 'name', rotulo: T('Nome completo'), obrigatorio: true },
    { id: 'username', rotulo: T('Usuário (login)'), obrigatorio: true, login: true, placeholder: 'ex: paula.silva', max: 40 },
    { id: 'role', rotulo: T('Função'), tipo: 'select', opcoes: opcoesFuncao(), valor: 'professor' },
    { id: 'password', rotulo: T('Senha provisória'), tipo: 'password', obrigatorio: true, valor: gerarSenha() },
    { id: 'perms', rotulo: T('O que esta pessoa pode acessar'), tipo: 'checks', opcoes: PERMS_LISTA().map(p => ({ ...p, on: true })) },
  ] });
  if (!v) return;
  const permissions = Object.fromEntries(PERMS_LISTA().map(p => [p.v, v.perms.includes(p.v)]));
  try {
    await apiFetch('/schools/users', { method: 'POST', body: JSON.stringify({ name: v.name, username: v.username, password: v.password, role: v.role, permissions }) });
    await loadSchoolTeam();
    eaEnviarAcesso({ titulo: T('Funcionário cadastrado'), nome: v.name, escola: CURRENT_SCHOOL && CURRENT_SCHOOL.name, usuario: v.username, senha: v.password, papel: papelTxt(v.role) });
  } catch (e) { showToast('⚠️ ' + (e.message || T('Não foi possível salvar.'))); }
}
// Painel: gera uma senha provisória nova e monta a mensagem pronta (WhatsApp ou copiar)
async function ownerEnviarAcesso(userId){
  const s = OWNER_SCHOOL_CACHE; const u = s && s.users.find(x => x.id === userId); if (!u) return;
  const v = await eaForm({ titulo: T('Enviar acesso'), icone: '📲', texto: T('Para {nome}. Como a senha é guardada em segredo, a plataforma cria uma senha provisória nova; a anterior deixa de valer e, no 1º acesso, a pessoa cria a dela.', { nome: u.name || u.username }), ok: T('Gerar mensagem'), campos: [
    { id: 'password', rotulo: T('Senha provisória'), tipo: 'password', obrigatorio: true, valor: gerarSenha() },
  ] });
  if (!v) return;
  try {
    await apiFetch(`/owner/schools/${OWNER_CURRENT_SCHOOL_ID}/users/${userId}`, { method: 'PUT', body: JSON.stringify({ password: v.password }) });
    eaEnviarAcesso({ titulo: T('Acesso pronto para enviar'), nome: u.name || u.username, escola: s.name, usuario: u.username, senha: v.password });
  } catch (e) { showToast('⚠️ ' + (e.message || T('Não foi possível salvar.'))); }
}
async function schoolStaffPassword(id){
  const u = EQUIPE.find(x => x.id === id); if (!u) return;
  const v = await eaForm({ titulo: T('Liberar nova senha'), icone: '🔑', texto: T('Para {nome}. A senha atual deixa de valer; no próximo acesso a pessoa cria a dela.', { nome: u.name || u.username }), ok: T('Liberar senha'), campos: [
    { id: 'password', rotulo: T('Senha provisória'), tipo: 'password', obrigatorio: true, valor: gerarSenha() },
  ] });
  if (!v) return;
  try {
    await apiFetch(`/schools/users/${id}/password`, { method: 'PUT', body: JSON.stringify({ password: v.password }) });
    await loadSchoolTeam();
    eaEnviarAcesso({ titulo: T('Senha liberada'), nome: u.name || u.username, escola: CURRENT_SCHOOL && CURRENT_SCHOOL.name, usuario: u.username, senha: v.password });
  } catch (e) { showToast('⚠️ ' + (e.message || T('Não foi possível salvar.'))); }
}
async function schoolStaffRole(id){
  const u = EQUIPE.find(x => x.id === id); if (!u) return;
  const v = await eaForm({ titulo: T('Função de {nome}', { nome: u.name || u.username }), icone: '🔁', ok: T('Salvar'), campos: [{ id: 'role', rotulo: T('Função'), tipo: 'select', opcoes: opcoesFuncao(), valor: u.role }] });
  if (!v) return;
  try { await apiFetch(`/schools/users/${id}/role`, { method: 'PUT', body: JSON.stringify({ role: v.role }) }); showToast('✅ ' + T('Função atualizada!')); loadSchoolTeam(); }
  catch (e) { showToast('⚠️ ' + (e.message || T('Não foi possível salvar.'))); }
}
async function schoolStaffActive(id, ativar){
  const u = EQUIPE.find(x => x.id === id); if (!u) return;
  if (!ativar && !(await eaConfirma(T('Pausar o acesso de {nome}? A pessoa não consegue mais entrar até você reativar. Nada é apagado.', { nome: u.name || u.username }), T('Pausar'), true))) return;
  try { await apiFetch(`/schools/users/${id}/active`, { method: 'PUT', body: JSON.stringify({ active: ativar }) }); showToast(ativar ? '▶️ ' + T('Acesso reativado.') : '⏸ ' + T('Acesso pausado.')); loadSchoolTeam(); }
  catch (e) { showToast('⚠️ ' + (e.message || T('Não foi possível salvar.'))); }
}
openSchoolPermissions = function(userId){
  const u = EQUIPE.find(x => x.id === userId); if (!u) return;
  SCHOOL_PERM_USER_ID = userId;
  document.getElementById('perm-user-name').textContent = u.name || u.username;
  ['turmas', 'relatorios', 'evoia', 'tickets', 'treinamento'].forEach(k => { const el = document.getElementById('perm-' + k); if (el) el.checked = (u.permissions || {})[k] !== false; });
  document.getElementById('school-permissions-modal').classList.add('active');
};
confirmSchoolPermissions = async function(){
  const permissions = Object.fromEntries(['turmas', 'relatorios', 'evoia', 'tickets', 'treinamento'].map(k => [k, document.getElementById('perm-' + k).checked]));
  try {
    await apiFetch(`/schools/users/${SCHOOL_PERM_USER_ID}/permissions`, { method: 'PUT', body: JSON.stringify({ permissions }) });
    showToast('✅ ' + T('Acesso atualizado!'));
    closeSchoolPermissions();
    await loadSchoolTeam();
  } catch (err) { showToast('⚠️ ' + (err.message || T('Não foi possível salvar as permissões.'))); }
};

/* ===================== ESTUDANTE: níveis não liberados ===================== */
renderGamePath = function(modules){
  const el = document.getElementById('student-game-path');
  el.innerHTML = modules.map((m, i) => {
    const con = i > 0 ? `<div class="game-connector ${modules[i - 1].status === 'concluido' ? 'done' : ''}"></div>` : '';
    const cls = m.status === 'concluido' ? 'done' : (m.status === 'atual' ? 'current' : (m.status === 'nao_liberado' ? 'locked ea-fora' : 'locked'));
    const icon = m.status === 'concluido' ? '✅' : m.status === 'bloqueado' ? '🔒' : m.status === 'nao_liberado' ? '🚫' : m.status === 'pausado' ? '⏸' : MODULE_ICONS[m.id];
    const dica = m.status === 'nao_liberado' ? ' · ' + T('não liberado pela escola') : m.status === 'pausado' ? ' · ' + T('pausado pela escola') : '';
    return con + `<div class="game-node ${cls}" title="${esc(m.levelLabel + dica)}"><div class="icon">${icon}</div><div class="lbl">${esc(m.levelLabel)}</div></div>`;
  }).join('');
};
const _renderBoxOrig = renderCurrentModuleBox;
renderCurrentModuleBox = function(modules){
  if (modules.some(m => m.status === 'atual')) return _renderBoxOrig(modules);
  const box = document.getElementById('student-current-module-box');
  if (modules.some(m => m.status === 'pausado')) {
    box.innerHTML = `<div class="celebration-box"><div class="big-icon">⏸</div><h2 style="margin:0 0 8px;">${esc(T('Sua fase atual foi pausada pela escola'))}</h2><p style="color:var(--ink-300);">${esc(T('Seu progresso está guardado. Assim que a escola liberar de novo, você continua de onde parou.'))}</p></div>`;
    return;
  }
  if (modules.some(m => m.status === 'nao_liberado')) {
    box.innerHTML = `<div class="celebration-box"><div class="big-icon">🏆</div><h2 style="margin:0 0 8px;">${esc(T('Você concluiu todas as fases liberadas pela sua escola!'))}</h2><p style="color:var(--ink-300);">${esc(T('Quando a escola liberar o próximo nível, ele aparece aqui.'))}</p></div>`;
    return;
  }
  _renderBoxOrig(modules);
};

/* ===================== FOTO DO PERFIL (dono, escola e estudante) ===================== */
function fotoEndpoint(){ return IS_OWNER ? '/owner/avatar' : (IS_STUDENT ? '/students/avatar' : '/auth/avatar'); }
function fotoNaLateral(shell, url){
  const dot = document.querySelector(shell + ' .sb-school .dot'); if (!dot) return;
  if (url) { dot.classList.add('ea-dot-foto'); dot.style.backgroundImage = `url("${url}")`; }
  else { dot.classList.remove('ea-dot-foto'); dot.style.backgroundImage = ''; }
}
function mostraFoto(url){
  const shell = IS_OWNER ? '#view-owner-shell' : (IS_STUDENT ? '#view-student-shell' : '#app-shell');
  fotoNaLateral(shell, url);
  const sel = shell + ' .avatar-pill .av';
  const av = document.querySelector(sel); if (!av) return;
  if (url) { av.style.backgroundImage = `url("${url}")`; av.classList.add('foto'); }
  else { av.style.backgroundImage = ''; av.classList.remove('foto'); }
}
// reduz no próprio aparelho: recorte quadrado no centro, 256 px, JPEG (fica leve e rápido)
function reduzFoto(arquivo){
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(arquivo); const img = new Image();
    img.onload = () => {
      const lado = Math.min(img.naturalWidth, img.naturalHeight), c = document.createElement('canvas'); c.width = c.height = 256;
      c.getContext('2d').drawImage(img, (img.naturalWidth - lado) / 2, (img.naturalHeight - lado) / 2, lado, lado, 0, 0, 256, 256);
      URL.revokeObjectURL(url); resolve(c.toDataURL('image/jpeg', 0.85));
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error(T('Não consegui abrir esta imagem. Tente outra foto.'))); };
    img.src = url;
  });
}
let FOTO_ATUAL = null;
function abrirFotoPerfil(){
  const fundo = document.createElement('div');
  fundo.className = 'modal-overlay active ea-janela';
  fundo.innerHTML = `<div class="modal-card" role="dialog" aria-modal="true" style="text-align:center;">
    <h2 style="margin-bottom:6px;">${esc(T('Foto do perfil'))}</h2>
    <p class="lead">${esc(T('Escolha uma foto do celular ou do computador. Ela aparece no topo da tela.'))}</p>
    <div class="ea-foto-prev" style="${FOTO_ATUAL ? `background-image:url('${FOTO_ATUAL}')` : ''}">${FOTO_ATUAL ? '' : '👤'}</div>
    <input type="file" accept="image/*" hidden>
    <div class="ea-janela-bt" style="justify-content:center;">
      ${FOTO_ATUAL ? `<button type="button" class="btn-ghost" data-a="tirar">🗑 ${esc(T('Remover foto'))}</button>` : ''}
      <button type="button" class="btn-ghost" data-a="fechar">${esc(T('Fechar'))}</button>
      <button type="button" class="btn-primary" data-a="escolher">📷 ${esc(T('Escolher foto'))}</button>
    </div></div>`;
  const fim = () => fundo.remove();
  fundo.addEventListener('click', (e) => { if (e.target === fundo) fim(); });
  fundo.querySelector('[data-a="fechar"]').onclick = fim;
  const inp = fundo.querySelector('input[type=file]');
  fundo.querySelector('[data-a="escolher"]').onclick = () => inp.click();
  inp.onchange = async () => {
    const f = inp.files && inp.files[0]; if (!f) return;
    try {
      const dataUrl = await reduzFoto(f);
      await apiFetch(fotoEndpoint(), { method: 'PUT', body: JSON.stringify({ avatar: dataUrl }) });
      FOTO_ATUAL = dataUrl; mostraFoto(dataUrl); fim(); showToast('✅ ' + T('Foto do perfil atualizada!'));
    } catch (e) { showToast('⚠️ ' + (e.message || T('Não foi possível salvar.'))); }
  };
  const tirar = fundo.querySelector('[data-a="tirar"]');
  if (tirar) tirar.onclick = async () => {
    try { await apiFetch(fotoEndpoint(), { method: 'PUT', body: JSON.stringify({ avatar: null }) }); FOTO_ATUAL = null; mostraFoto(null); fim(); showToast('🗑 ' + T('Foto removida.')); }
    catch (e) { showToast('⚠️ ' + (e.message || T('Não foi possível salvar.'))); }
  };
  document.body.appendChild(fundo);
}
document.querySelectorAll('.avatar-pill').forEach((p) => {
  p.setAttribute('role', 'button'); p.setAttribute('tabindex', '0'); p.setAttribute('title', T('Foto do perfil'));
  p.addEventListener('click', () => { if (AUTH_TOKEN && API_AVAILABLE) abrirFotoPerfil(); });
  p.addEventListener('keydown', (e) => { if (e.key === 'Enter') p.click(); });
});
// carrega a foto de quem entrou
(function(){
  const _ap = applyUserPermissionsToUI;
  applyUserPermissionsToUI = function(user){ _ap(user); FOTO_ATUAL = (user && user.avatar) || null; mostraFoto(FOTO_ATUAL); };
  const _gs = goToOwnerSchools;
  goToOwnerSchools = async function(){
    const r = await _gs.apply(this, arguments);
    if (!goToOwnerSchools._foto) { goToOwnerSchools._foto = true; try { FOTO_ATUAL = (await apiFetch('/owner/me')).user.avatar || null; mostraFoto(FOTO_ATUAL); } catch (_) {} }
    return r;
  };
  const _lp = loadStudentProfile;
  loadStudentProfile = async function(){ const r = await _lp.apply(this, arguments); FOTO_ATUAL = (CURRENT_STUDENT && CURRENT_STUDENT.avatar) || null; mostraFoto(FOTO_ATUAL); return r; };
  const _out = doLogout;
  doLogout = function(){ FOTO_ATUAL = null; goToOwnerSchools._foto = false; ['#app-shell', '#view-owner-shell', '#view-student-shell'].forEach(s => { const av = document.querySelector(s + ' .avatar-pill .av'); if (av) { av.style.backgroundImage = ''; av.classList.remove('foto'); } fotoNaLateral(s, null); }); return _out.apply(this, arguments); };
})();


/* ===================== VER O CONTEÚDO DE UM CURSO ===================== */
// Na escola: abre o nível direto. No Painel Evolution: abre uma prévia só de leitura do conteúdo, com botão para voltar.
let PREVIA_DONO = null;
function verConteudoCurso(id, mods){
  const c = (CATALOGO || []).find(x => x.id === id);
  if (typeof mods === 'string') mods = mods.split(',').filter(Boolean);
  const modulos = (c && c.modules) || mods || [];
  const idx = COURSE.modules.findIndex(m => m.id === modulos[0]);
  if (idx < 0) return showToast('🚧 ' + T('Contratado. O conteúdo chega em breve.'));
  if (!IS_OWNER) { goToModule(idx); return; }
  // prévia do dono: usa as telas de aula da escola, sem dados de nenhuma escola
  PREVIA_DONO = { user: CURRENT_USER, school: CURRENT_SCHOOL };
  CURRENT_SCHOOL = { name: T('Prévia · Painel Evolution'), modules: COURSE.modules.map(m => m.id) };
  document.body.classList.add('ea-previa');
  document.getElementById('sb-school-name').textContent = CURRENT_SCHOOL.name;
  const tu = document.getElementById('topbar-user'), av = document.querySelector('#app-shell .avatar-pill .av');
  PREVIA_DONO.topo = [tu.textContent, av.textContent, av.style.backgroundImage];
  tu.textContent = 'owner.master'; av.textContent = '👑'; av.style.backgroundImage = '';
  if (FOTO_ATUAL) { av.style.backgroundImage = `url("${FOTO_ATUAL}")`; av.classList.add('foto'); }
  fotoNaLateral('#app-shell', FOTO_ATUAL);
  document.querySelectorAll('#app-shell .sb-item').forEach(b => { if (b.dataset.nav !== 'hub') { b.dataset.antes = b.style.display; b.style.display = 'none'; } });
  document.getElementById('view-owner-shell').classList.remove('active');
  document.getElementById('app-shell').classList.add('active');
  let faixa = document.getElementById('ea-faixa-previa');
  if (!faixa) {
    faixa = document.createElement('div'); faixa.id = 'ea-faixa-previa';
    faixa.innerHTML = `<span>👁 ${esc(T('Prévia do conteúdo — é assim que a escola vê.'))}</span><button class="btn-gold mini" onclick="sairPreviaDono()">← ${esc(T('Voltar ao Painel Evolution'))}</button>`;
    document.body.appendChild(faixa);
  }
  goToModule(idx);
}
function sairPreviaDono(){
  if (!PREVIA_DONO) return;
  document.getElementById('ea-faixa-previa')?.remove();
  document.body.classList.remove('ea-previa');
  document.querySelectorAll('#app-shell .sb-item').forEach(b => { if (b.dataset.nav !== 'hub') b.style.display = b.dataset.antes || ''; });
  const tu = document.getElementById('topbar-user'), av = document.querySelector('#app-shell .avatar-pill .av');
  [tu.textContent, av.textContent, av.style.backgroundImage] = PREVIA_DONO.topo || ['', '', ''];
  av.classList.toggle('foto', !!av.style.backgroundImage); fotoNaLateral('#app-shell', null);
  CURRENT_USER = PREVIA_DONO.user; CURRENT_SCHOOL = PREVIA_DONO.school; PREVIA_DONO = null;
  pararLeitura();
  document.getElementById('app-shell').classList.remove('active');
  document.getElementById('view-owner-shell').classList.add('active');
  goToOwnerCourses();
}
(function(){ const _o = doLogout; doLogout = function(){ if (PREVIA_DONO) { document.getElementById('ea-faixa-previa')?.remove(); document.body.classList.remove('ea-previa'); PREVIA_DONO = null; } return _o.apply(this, arguments); }; })();

/* ===================== VÍDEO DE CADA AULA ===================== */
// Sugestões iniciais (português) encontradas no YouTube pelo tema de cada aula — o dono confere e troca quando quiser.
const VIDEO_SUGESTAO = {
  // IA Explorer (7 a 10 anos) fica sem sugestão automática: os vídeos encontrados eram de linguagem adulta; o dono escolhe vídeos infantis por nível
  'm2-l2': '1VDcke66TRE', 'm2-l3': 'oGIKFbjjvXE', 'm3-l1': 'BFsm1OKwkps', 'm3-l3': 'dwQqK2sqbDc',
  'm3-l4': 'E_RvDEfCiYc', 'm5-l1': 'PXChLtAsueU', 'm5-l4': 'DaZDKAax5_c', 'm6-l1': 'HnYiBomo4fA',
};
let VIDEOS = null;
async function carregaVideos(){ try { VIDEOS = (await (await fetch(API_BASE_URL + '/videos', { cache: 'no-store' })).json()).videos || {}; } catch (_) { VIDEOS = VIDEOS || {}; } return VIDEOS; }
function videoDaAula(key){
  const reg = (VIDEOS || {})[key] || {};
  const v = reg[EA.lang] || reg['pt-BR'];
  if (v) return v.tipo === 'nenhum' ? null : { ...v, sugestao: false };
  return VIDEO_SUGESTAO[key] ? { tipo: 'youtube', id: VIDEO_SUGESTAO[key], inicio: 0, sugestao: true } : null;
}
function tituloAula(key){
  const [m, l] = key.split('-l'); const mod = COURSE.modules.find(x => x.id === m);
  return (mod && mod.lessons[+l - 1] && mod.lessons[+l - 1].title) || key;
}
renderVideoPanel = function(key){
  if (!VIDEOS) { carregaVideos().then(() => document.querySelectorAll('.ea-video[data-k="' + key + '"]').forEach(el => { el.outerHTML = renderVideoPanel(key); })); return `<div class="ea-video" data-k="${key}"><div class="tlt-carregando">⏳</div></div>`; }
  const v = videoDaAula(key);
  const src = !v ? '' : v.tipo === 'vimeo' ? `https://player.vimeo.com/video/${v.id}` : `https://www.youtube-nocookie.com/embed/${v.id}?rel=0&modestbranding=1${v.inicio ? '&start=' + v.inicio : ''}`;
  const dono = IS_OWNER && !IS_STUDENT;
  const acoes = dono ? `<div class="ea-aula-voz" data-notr>
      <button type="button" class="btn-primary mini" onclick="escolherVideoAula('${key}')">🎬 ${esc(v ? T('Trocar vídeo') : T('Colocar vídeo'))}</button>
      <a class="btn-ghost mini ea-bt-link" target="_blank" rel="noopener" href="https://www.youtube.com/results?search_query=${encodeURIComponent(tituloAula(key) + (EA.lang === 'en' ? ' AI explained' : EA.lang === 'es' ? ' IA explicado' : ' IA explicado'))}">🔎 ${esc(T('Buscar no YouTube'))}</a>
      ${v ? `<button type="button" class="btn-ghost mini" onclick="salvarVideoAula('${key}', 'nenhum')">🚫 ${esc(T('Sem vídeo nesta aula'))}</button>` : ''}
      ${v && v.sugestao ? `<span class="ea-badge ouro">${esc(T('Sugestão automática — confira o vídeo'))}</span>` : ''}
    </div>` : '';
  if (!v) return `<div class="ea-video" data-k="${key}"><div class="soon-box"><div class="ic">🎬</div><p>${esc(T('O vídeo desta aula ainda não foi publicado.'))}</p></div>${acoes}</div>`;
  return `<div class="ea-video" data-k="${key}">${acoes}<div class="ea-video-moldura"><iframe src="${src}" title="${esc(tituloAula(key))}" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></div></div>`;
};
async function salvarVideoAula(key, url){
  try {
    await apiFetch('/owner/videos/' + key, { method: 'PUT', body: JSON.stringify({ lang: EA.lang, url }) });
    await carregaVideos();
    document.querySelectorAll('.ea-video[data-k="' + key + '"]').forEach(el => { el.outerHTML = renderVideoPanel(key); });
    showToast('✅ ' + T('Vídeo da aula salvo!'));
  } catch (e) { showToast('⚠️ ' + (e.message || T('Não foi possível salvar.'))); }
}
async function escolherVideoAula(key){
  const v = await eaForm({ titulo: T('Vídeo da aula'), icone: '🎬', texto: T('Cole o link do vídeo do YouTube ou do Vimeo. Ele vale para esta aula no idioma em que você está agora.'), ok: T('Salvar'), campos: [
    { id: 'url', rotulo: T('Link do vídeo'), obrigatorio: true, placeholder: 'https://www.youtube.com/watch?v=...', max: 300, login: false },
  ] });
  if (v) salvarVideoAula(key, v.url);
}
