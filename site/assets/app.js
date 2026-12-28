
/* ======================= CONEXÃO COM A API (BACKEND) =======================
   Troque API_BASE_URL pela URL pública do seu backend no Railway, terminada em /api.
   Exemplo: "https://evolution-america-api-production.up.railway.app/api"
   Deixe como está (string vazia) para a plataforma continuar funcionando em
   modo de demonstração local, sem precisar de backend nenhum no ar. */
// Endereço da API: no link curto do Railway, o site e a API moram no mesmo endereço (/api).
const API_BASE_URL = /\.up\.railway\.app$/.test(location.hostname) ? location.origin + "/api" : "https://evolution-america-api-production.up.railway.app/api";

let API_AVAILABLE = false;
let AUTH_TOKEN = null;
let CURRENT_USER = null;
let CURRENT_SCHOOL = null;
let IS_STUDENT = false;
let CURRENT_STUDENT = null;

// link enviado ao estudante/responsável (?entrar=aluno): sempre abre a entrada do Ambiente Virtual do Estudante,
// mesmo que este aparelho já esteja conectado como escola ou Painel (essa sessão fica guardada, só não entra sozinha)
const ENTRAR_ALUNO = new URLSearchParams(location.search).get('entrar') === 'aluno';
try { AUTH_TOKEN = ENTRAR_ALUNO ? null : (localStorage.getItem('evo_token') || null); } catch(e) {}

async function apiFetch(path, options = {}) {
  const res = await fetch(API_BASE_URL + path, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      'X-Lang': (window.EA && EA.lang) || 'pt-BR',
      ...(AUTH_TOKEN ? { 'Authorization': 'Bearer ' + AUTH_TOKEN } : {}),
      ...(options.headers || {}),
    },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    // senha provisória/pública: abre a troca de senha obrigatória
    if (data.code === 'must_change_password' && !path.includes('change-password')) abrirTrocaObrigatoria();
    const e = new Error(data.error || T('Erro') + ' ' + res.status); e.code = data.code; e.status = res.status; throw e;
  }
  return data;
}

/* ===== janelas próprias (no lugar de confirm/prompt do navegador, que travam no celular) ===== */
function eaJanela({ titulo, texto, campo, valor, ok, cancelar, perigo }){
  return new Promise((resolve) => {
    const fundo = document.createElement('div');
    fundo.className = 'modal-overlay active ea-janela';
    fundo.innerHTML = `<div class="modal-card" role="dialog" aria-modal="true">
      <h2 style="margin-bottom:10px;">${escapeHtml(titulo || '')}</h2>
      ${texto ? `<p class="lead">${escapeHtml(texto)}</p>` : ''}
      ${campo ? `<div class="field"><input type="text" class="ea-janela-in" maxlength="100" placeholder="${escapeHtml(campo)}" value="${escapeHtml(valor || '')}"></div>` : ''}
      <div class="ea-janela-bt"><button type="button" class="btn-ghost" data-r="0">${escapeHtml(cancelar || T('Cancelar'))}</button><button type="button" class="${perigo ? 'btn-perigo' : 'btn-primary'}" data-r="1">${escapeHtml(ok || 'OK')}</button></div>
    </div>`;
    const fim = (r) => { fundo.remove(); resolve(r); };
    fundo.addEventListener('click', (e) => { if (e.target === fundo) fim(campo ? null : false); });
    fundo.querySelector('[data-r="0"]').onclick = () => fim(campo ? null : false);
    fundo.querySelector('[data-r="1"]').onclick = () => { if (campo) { const v = fundo.querySelector('.ea-janela-in').value.trim(); if (!v) return; fim(v); } else fim(true); };
    document.body.appendChild(fundo);
    const inp = fundo.querySelector('.ea-janela-in');
    if (inp) { inp.focus(); inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') fundo.querySelector('[data-r="1"]').click(); }); }
  });
}
const eaConfirma = (texto, ok, perigo = true) => eaJanela({ titulo: T('Confirmar'), texto, ok: ok || T('Sim, continuar'), perigo });
const eaPergunta = (titulo, campo) => eaJanela({ titulo, campo, ok: T('Salvar') });

/* ===== troca de senha obrigatória (senha provisória ou publicada) ===== */
let TROCA_OBRIGATORIA = false;
function contextoSenha(){ return IS_OWNER ? 'owner' : (IS_STUDENT ? 'student' : 'school'); }
function abrirTrocaObrigatoria(){
  if (TROCA_OBRIGATORIA) return;
  TROCA_OBRIGATORIA = true;
  openMyPasswordModal(contextoSenha(), true);
}

/* ===== idioma: guarda no servidor para quem está logado ===== */
window.EA_salvarIdioma = (l) => {
  if (!AUTH_TOKEN) return;
  const ep = IS_STUDENT ? '/students/lang' : (IS_OWNER ? null : '/auth/lang');
  if (ep) fetch(API_BASE_URL + ep, { method: 'PUT', keepalive: true, headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + AUTH_TOKEN }, body: JSON.stringify({ lang: l }) }).catch(() => {});
};
function guardaSessao(papel){
  try {
    if (papel === 'school') { localStorage.setItem('evo_token', AUTH_TOKEN); sessionStorage.removeItem('evo_sess'); }
    else sessionStorage.setItem('evo_sess', JSON.stringify({ papel, token: AUTH_TOKEN }));
  } catch(e) {}
}

async function checkApiAvailability() {
  if (!API_BASE_URL) { API_AVAILABLE = false; return; }
  try {
    const ctrl = new AbortController();
    const timeout = setTimeout(() => ctrl.abort(), 2500);
    const res = await fetch(API_BASE_URL + '/health', { signal: ctrl.signal });
    clearTimeout(timeout);
    API_AVAILABLE = res.ok;
  } catch (e) {
    API_AVAILABLE = false;
  }
}

/* ======================= DADOS (modo demonstração — usados quando o backend está OFF) ======================= */
const COURSE = EA_CONTEUDO.COURSE;

const SCHOOLS = {
  "colegio-atlas": "Colégio Atlas",
  "instituto-nova-era": "Instituto Nova Era",
};

/* conteúdo das aulas: arquivo conteudo/<idioma>.js */
const LESSON_CONTENT = EA_CONTEUDO.LESSON_CONTENT;

/* ======================= ESTADO ======================= */
let state = { moduleIdx: 0, lessonIdx: 0 };

/* ======================= LOGIN / LOGOUT ======================= */
async function doLogin(){
  const school = document.getElementById('login-school');
  const username = document.getElementById('login-username').value.trim();
  const password = document.getElementById('login-password').value;
  if (username === 'owner.master' && !STUDENT_LOGIN_MODE) { // o dono não precisa achar o link do rodapé
    toggleOwnerMode();
    document.getElementById('login-username').value = username;
    document.getElementById('login-password').value = password;
    return doOwnerLogin();
  }
  const btn = document.getElementById('login-submit-btn');
  const schoolName = SCHOOLS[school.value] || school.options[school.selectedIndex].text;

  if(API_AVAILABLE){
    btn.disabled = true; btn.textContent = 'Entrando...';
    try{
      const data = await apiFetch('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ schoolSlug: school.value, username, password }),
      });
      window.__ultimoLogin = data;
      AUTH_TOKEN = data.token;
      CURRENT_USER = data.user;
      CURRENT_SCHOOL = data.school;
      guardaSessao('school');
      document.getElementById('sb-school-name').textContent = data.school.name;
      applySchoolLogo(data.school.logoDataUrl);
      document.getElementById('topbar-user').textContent = data.user.username;
      applyUserPermissionsToUI(data.user);
      await loadCourseFromApi();
    }catch(err){
      btn.disabled = false; btn.textContent = 'Entrar na Plataforma Administrativa';
      showToast('⚠️ ' + (err.message || 'Não foi possível entrar. Confira usuário e senha.'));
      return;
    }
    btn.disabled = false; btn.textContent = 'Entrar na Plataforma Administrativa';
  } else {
    document.getElementById('sb-school-name').textContent = schoolName;
  }

  document.getElementById('view-login').classList.remove('active');
  document.getElementById('app-shell').classList.add('active');
  goToHub();
  if (API_AVAILABLE && window.__ultimoLogin && window.__ultimoLogin.mustChangePassword) abrirTrocaObrigatoria();
}
// A diretora (role "admin") sempre vê tudo. Outros papéis (ex: professor)
// têm o menu ajustado conforme o que a diretora liberou em "Equipe da escola".
function applyUserPermissionsToUI(user){
  const perms = (user && user.role === 'admin')
    ? { turmas: true, relatorios: true, evoia: true, tickets: true }
    : (user && user.permissions) || { turmas: true, relatorios: true, evoia: true, tickets: true };
  const map = { turmas: 'turmas', relatorios: 'relatorios', evoia: 'evoia', tickets: 'tickets' };
  Object.keys(map).forEach((key) => {
    const btn = document.querySelector(`.sb-item[data-nav="${map[key]}"]`);
    if (btn) btn.style.display = perms[key] ? '' : 'none';
  });
  const isAdmin = user && user.role === 'admin';
  const teamSection = document.getElementById('config-team-section');
  const brandSection = document.getElementById('config-brand-section');
  [teamSection, brandSection].forEach((el) => { if (el) el.style.display = isAdmin ? '' : 'none'; });
}

function applySchoolLogo(logoDataUrl){
  const el = document.getElementById('sb-brand-logo');
  if(el) el.src = logoDataUrl || 'assets/simbolo-icone.webp?v=3';
}

function doLogout(){
  AUTH_TOKEN = null; CURRENT_USER = null; CURRENT_SCHOOL = null; IS_OWNER = false; IS_STUDENT = false; CURRENT_STUDENT = null;
  try { localStorage.removeItem('evo_token'); sessionStorage.removeItem('evo_sess'); } catch(e) {}
  TROCA_OBRIGATORIA = false; closeMyPasswordModal(); pararLeitura();
  window.__evoiaStarted = false;
  const chat = document.getElementById('evoia-chat');
  if(chat) chat.innerHTML = '';
  document.getElementById('app-shell').classList.remove('active');
  document.getElementById('view-owner-shell').classList.remove('active');
  document.getElementById('view-student-shell').classList.remove('active');
  applySchoolLogo(null);
  if(OWNER_FORM_MODE) toggleOwnerMode();
  if(STUDENT_LOGIN_MODE) toggleStudentMode();
  document.getElementById('view-login').classList.add('active');
  populateSchoolSelects(); // recarrega a lista, caso alguma escola tenha sido renomeada/criada/excluída
}

/* ======================= MODO DONO DA PLATAFORMA ======================= */
let IS_OWNER = false;
let OWNER_FORM_MODE = false;
let STUDENT_LOGIN_MODE = false;

function toggleStudentMode(){
  STUDENT_LOGIN_MODE = !STUDENT_LOGIN_MODE;
  if(OWNER_FORM_MODE){ OWNER_FORM_MODE = false; } // modos são mutuamente exclusivos
  document.getElementById('login-school-field').style.display = 'block';
  document.getElementById('login-forgot-row').style.display = STUDENT_LOGIN_MODE ? 'none' : 'block';
  document.getElementById('login-title').textContent = STUDENT_LOGIN_MODE ? 'Ambiente Virtual do Estudante' : 'Acessar plataforma';
  document.getElementById('login-lead').textContent = STUDENT_LOGIN_MODE ? 'Entre com o usuário e senha que sua escola te deu.' : 'Selecione sua escola e entre com suas credenciais.';
  document.getElementById('login-username-label').textContent = 'Usuário';
  const userInput = document.getElementById('login-username');
  const passInput = document.getElementById('login-password');
  userInput.placeholder = STUDENT_LOGIN_MODE ? 'seu.usuario' : 'seu.usuario';
  userInput.value = '';
  passInput.value = '';
  const btn = document.getElementById('login-submit-btn');
  btn.textContent = STUDENT_LOGIN_MODE ? 'Entrar no Ambiente Virtual do Estudante' : 'Entrar na Plataforma Administrativa';
  btn.onclick = STUDENT_LOGIN_MODE ? doStudentLogin : doLogin;
  document.getElementById('student-mode-toggle').textContent = STUDENT_LOGIN_MODE ? '← Voltar (sou professor/direção)' : '🎓 Ambiente Virtual do Estudante';
}

async function doStudentLogin(){
  const schoolSlug = document.getElementById('login-school').value;
  const username = document.getElementById('login-username').value.trim();
  const password = document.getElementById('login-password').value;
  const btn = document.getElementById('login-submit-btn');
  if(!API_AVAILABLE){ showToast('⚠️ Backend offline — não é possível entrar agora.'); return; }
  btn.disabled = true; btn.textContent = 'Entrando...';
  try{
    const data = await apiFetch('/students/login', { method:'POST', body: JSON.stringify({ schoolSlug, username, password }) });
    AUTH_TOKEN = data.token;
    IS_STUDENT = true;
    CURRENT_STUDENT = data.student;
    CURRENT_SCHOOL = data.school;
    window.__ultimoLogin = data;
    guardaSessao('student');
  }catch(err){
    btn.disabled = false; btn.textContent = 'Entrar no Ambiente Virtual do Estudante';
    showToast('⚠️ ' + (err.message || 'Usuário ou senha inválidos.'));
    return;
  }
  btn.disabled = false; btn.textContent = 'Entrar no Ambiente Virtual do Estudante';
  document.getElementById('view-login').classList.remove('active');
  document.getElementById('view-student-shell').classList.add('active');
  await goToStudentDashboard();
  if (window.__ultimoLogin && window.__ultimoLogin.mustChangePassword) abrirTrocaObrigatoria();
}

function toggleOwnerMode(){
  OWNER_FORM_MODE = !OWNER_FORM_MODE;
  if(STUDENT_LOGIN_MODE){ STUDENT_LOGIN_MODE = false; document.getElementById('student-mode-toggle').textContent = '🎓 Ambiente Virtual do Estudante'; }
  document.getElementById('login-school-field').style.display = OWNER_FORM_MODE ? 'none' : 'block';
  document.getElementById('login-forgot-row').style.display = OWNER_FORM_MODE ? 'none' : 'block';
  document.getElementById('login-title').textContent = OWNER_FORM_MODE ? 'Acesso — Painel Evolution' : 'Acessar plataforma';
  document.getElementById('login-lead').textContent = OWNER_FORM_MODE ? 'Acesso restrito. Toda visita a uma escola fica registrada em log privado.' : 'Selecione sua escola e entre com suas credenciais.';
  document.getElementById('login-username-label').textContent = OWNER_FORM_MODE ? 'Usuário do Painel Evolution' : 'Usuário';
  const userInput = document.getElementById('login-username');
  const passInput = document.getElementById('login-password');
  userInput.placeholder = OWNER_FORM_MODE ? 'owner.master' : 'seu.usuario';
  userInput.value = '';
  passInput.value = '';
  const btn = document.getElementById('login-submit-btn');
  btn.textContent = OWNER_FORM_MODE ? 'Entrar no Painel Evolution' : 'Entrar na Plataforma Administrativa';
  btn.onclick = OWNER_FORM_MODE ? doOwnerLogin : doLogin;
}

async function doOwnerLogin(){
  const username = document.getElementById('login-username').value.trim();
  const password = document.getElementById('login-password').value;
  const btn = document.getElementById('login-submit-btn');
  if(!API_AVAILABLE){ showToast('⚠️ Backend offline — não é possível entrar como dono agora.'); return; }
  btn.disabled = true; btn.textContent = 'Entrando...';
  try{
    const data = await apiFetch('/owner/login', { method:'POST', body: JSON.stringify({ username, password }) });
    AUTH_TOKEN = data.token;
    IS_OWNER = true;
    CURRENT_USER = data.user;
    window.__ultimoLogin = data;
    guardaSessao('owner');
    document.getElementById('owner-sb-name').textContent = data.user.username;
  }catch(err){
    btn.disabled = false; btn.textContent = 'Entrar no Painel Evolution';
    showToast('⚠️ ' + (err.message || 'Usuário ou senha inválidos.'));
    return;
  }
  btn.disabled = false; btn.textContent = 'Entrar no Painel Evolution';
  document.getElementById('view-login').classList.remove('active');
  document.getElementById('view-owner-shell').classList.add('active');
  if (window.__ultimoLogin && window.__ultimoLogin.mustChangePassword) { abrirTrocaObrigatoria(); return; }
  goToOwnerSchools();
}

function ownerShowView(id){
  document.querySelectorAll('#view-owner-shell .subview').forEach(v=>v.style.display='none');
  document.getElementById(id).style.display='block';
  window.scrollTo({top:0, behavior:'smooth'});
}
function ownerSetBreadcrumb(items){
  const el = document.getElementById('owner-breadcrumb');
  el.innerHTML = items.map((it,i)=>{
    const isLast = i === items.length-1;
    const sep = i>0 ? '<span class="sep">/</span>' : '';
    if(isLast){ return sep + `<button class="current" disabled>${it.label}</button>`; }
    return sep + `<button onclick="${it.action}">${it.label}</button>`;
  }).join('');
}
function ownerSetActiveNav(key){
  document.querySelectorAll('#view-owner-shell .sb-item').forEach(i=>i.classList.remove('active'));
  const el = document.querySelector(`#view-owner-shell .sb-item[data-ownernav="${key}"]`);
  if(el) el.classList.add('active');
}

async function goToOwnerSchools(){
  ownerSetActiveNav('schools');
  ownerShowView('owner-view-schools');
  ownerSetBreadcrumb([{label:'Escolas'}]);
  try{
    const data = await apiFetch('/owner/schools');
    const totalSchools = data.schools.length;
    const totalClasses = data.schools.reduce((a,s)=>a+s.totalClasses,0);
    const totalStudents = data.schools.reduce((a,s)=>a+s.totalStudents,0);
    document.getElementById('owner-schools-stats').innerHTML = `
      <div><b>${totalSchools}</b>Escolas</div>
      <div><b>${totalClasses}</b>Turmas</div>
      <div><b>${totalStudents}</b>Estudantes</div>
    `;
    const el = document.getElementById('owner-schools-list');
    el.innerHTML = data.schools.map(s => `
      <div class="lesson-row" onclick="goToOwnerSchoolDetail(${s.id})">
        <div class="lesson-num">🏫</div>
        <div class="lesson-info">
          <h4>${escapeHtml(s.name)}</h4>
          <div class="meta"><span>${escapeHtml(s.slug)}</span><span>${s.totalUsers} usuário${s.totalUsers===1?'':'s'}</span><span>${s.totalClasses} turma${s.totalClasses===1?'':'s'}</span><span>${s.totalStudents} estudante${s.totalStudents===1?'':'s'}</span></div>
        </div>
        <div class="chev">→</div>
      </div>
    `).join('') || `<div class="soon-box" style="text-align:left;"><p>Nenhuma escola cadastrada ainda.</p></div>`;
  }catch(err){
    showToast('⚠️ ' + (err.message || 'Não foi possível carregar as escolas.'));
  }
}

let OWNER_CURRENT_SCHOOL_ID = null;

async function goToOwnerSchoolDetail(schoolId){
  OWNER_CURRENT_SCHOOL_ID = schoolId;
  ownerSetBreadcrumb([{label:'Escolas', action:'goToOwnerSchools()'}, {label:'Detalhe'}]);
  ownerShowView('owner-view-school-detail');
  await reloadOwnerSchoolDetail();
}

async function reloadOwnerSchoolDetail(){
  const schoolId = OWNER_CURRENT_SCHOOL_ID;
  try{
    const data = await apiFetch(`/owner/schools/${schoolId}`);
    const s = data.school;
    document.getElementById('owner-school-detail-name').textContent = s.name;
    document.getElementById('owner-school-detail-slug').textContent = s.slug + (s.city ? ' · ' + s.city + (s.state ? '/'+s.state : '') : '');

    const statusBox = document.getElementById('owner-school-status-box');
    statusBox.innerHTML = `
      <span class="pill-status ${s.active ? 'ok' : 'blocked'}">${s.active ? '🟢 Acesso ativo' : '🔴 Acesso suspenso'}</span>
      <button class="btn-ghost" style="${s.active ? 'border-color:var(--danger);color:var(--danger);' : 'border-color:var(--green-1);color:var(--green-1);'}" onclick="toggleOwnerSchoolStatus(${s.id}, ${s.active})">
        ${s.active ? '🔒 Suspender acesso da escola' : '🔓 Reativar acesso da escola'}
      </button>
      <button class="btn-ghost" style="border-color:var(--danger);color:var(--danger);" onclick="ownerDeleteSchool(${s.id}, '${escapeHtml(s.name).replace(/'/g,"\\'")}')">
        🗑️ Excluir escola
      </button>
    `;

    document.getElementById('owner-school-users').innerHTML = s.users.map(u => `
      <div class="lesson-row" style="cursor:default;">
        <div class="lesson-num">👤</div>
        <div class="lesson-info">
          <h4>${escapeHtml(u.name || u.username)}</h4>
          <div class="meta"><span>usuário: ${escapeHtml(u.username)}</span><span>${escapeHtml(u.role)}</span></div>
        </div>
        <button class="btn-ghost" style="padding:6px 12px;font-size:12px;" onclick="event.stopPropagation(); openOwnerEditUser(${s.id}, ${u.id}, '${escapeHtml(u.username).replace(/'/g,"\\'")}', '${escapeHtml(u.name || '').replace(/'/g,"\\'")}')">✏️ Editar login/senha</button>
      </div>
    `).join('') || `<div class="soon-box" style="text-align:left;"><p>Nenhum usuário.</p></div>`;
    document.getElementById('owner-school-classes').innerHTML = s.classes.map(c => `
      <div class="lesson-row" style="cursor:default;">
        <div class="lesson-num">🎓</div>
        <div class="lesson-info">
          <h4>${escapeHtml(c.name)}</h4>
          <div class="meta"><span>${c.students.length} estudante${c.students.length===1?'':'s'}${c.students.length ? ': ' + c.students.map(st=>escapeHtml(st.name)).join(', ') : ''}</span></div>
        </div>
      </div>
    `).join('') || `<div class="soon-box" style="text-align:left;"><p>Nenhuma turma criada ainda.</p></div>`;
  }catch(err){
    showToast('⚠️ ' + (err.message || 'Não foi possível carregar o detalhe da escola.'));
  }
}

async function toggleOwnerSchoolStatus(schoolId, currentlyActive){
  if(!(await eaConfirma(currentlyActive ? T('Tem certeza que quer suspender o acesso desta escola?') : T('Tem certeza que quer reativar o acesso desta escola?'), currentlyActive ? T('Suspender') : T('Reativar'), currentlyActive))) return;
  try{
    await apiFetch(`/owner/schools/${schoolId}/status`, { method:'PUT', body: JSON.stringify({ active: !currentlyActive }) });
    showToast(currentlyActive ? '🔒 Acesso da escola suspenso.' : '🔓 Acesso da escola reativado.');
    await reloadOwnerSchoolDetail();
  }catch(err){
    showToast('⚠️ ' + (err.message || 'Não foi possível alterar o status da escola.'));
  }
}

async function ownerSubmitNewSchool(){
  const schoolName = document.getElementById('owner-new-school-name').value.trim();
  const city = document.getElementById('owner-new-school-city').value.trim();
  const state = document.getElementById('owner-new-school-state').value.trim();
  const adminName = document.getElementById('owner-new-admin-name').value.trim();
  const adminUsername = document.getElementById('owner-new-admin-username').value.trim();
  const adminPassword = document.getElementById('owner-new-admin-password').value;

  if(!schoolName || !adminName || !adminUsername || !adminPassword){
    showToast('⚠️ Preencha ao menos nome da escola, nome do admin, usuário e senha.');
    return;
  }
  if(adminPassword.length < 6){
    showToast('⚠️ A senha deve ter pelo menos 6 caracteres.');
    return;
  }
  try{
    await apiFetch('/owner/schools', {
      method:'POST',
      body: JSON.stringify({ schoolName, city, state, adminName, adminUsername, adminPassword }),
    });
    showToast('✅ Escola cadastrada com sucesso!');
    ['owner-new-school-name','owner-new-school-city','owner-new-school-state','owner-new-admin-name','owner-new-admin-username','owner-new-admin-password'].forEach(id => {
      document.getElementById(id).value = '';
    });
    await goToOwnerSchools();
  }catch(err){
    showToast('⚠️ ' + (err.message || 'Não foi possível cadastrar a escola.'));
  }
}

async function ownerDeleteSchool(schoolId, schoolName){
  if(!(await eaConfirma(T('Excluir "{nome}" definitivamente? Isso remove todas as turmas, estudantes e usuários dessa escola. Essa ação não pode ser desfeita.', { nome: schoolName }), T('Excluir')))) return;
  try{
    await apiFetch(`/owner/schools/${schoolId}`, { method:'DELETE' });
    showToast('🗑️ Escola excluída.');
    await goToOwnerSchools();
  }catch(err){
    showToast('⚠️ ' + (err.message || 'Não foi possível excluir a escola.'));
  }
}

let OWNER_EDIT_SCHOOL_ID = null;
let OWNER_EDIT_USER_ID = null;

function toggleShowPassword(inputId, btn){
  const input = document.getElementById(inputId);
  const showing = input.type === 'text';
  input.type = showing ? 'password' : 'text';
  const olho = btn.classList.contains('ea-ver-senha');
  btn.textContent = (olho ? (showing ? '👁 ' : '🙈 ') : '') + T(showing ? 'Mostrar' : 'Ocultar');
  btn.setAttribute('aria-label', T(showing ? 'Mostrar senha' : 'Ocultar senha'));
  input.focus();
}

function openOwnerEditUser(schoolId, userId, currentUsername, currentName){
  OWNER_EDIT_SCHOOL_ID = schoolId;
  OWNER_EDIT_USER_ID = userId;
  document.getElementById('owner-edit-name').value = currentName || '';
  document.getElementById('owner-edit-username').value = currentUsername;
  const passInput = document.getElementById('owner-edit-password');
  passInput.value = '';
  passInput.type = 'password';
  document.getElementById('owner-edit-user-modal').classList.add('active');
}
function closeOwnerEditUser(){
  document.getElementById('owner-edit-user-modal').classList.remove('active');
}
async function confirmOwnerEditUser(){
  const name = document.getElementById('owner-edit-name').value.trim();
  const username = document.getElementById('owner-edit-username').value.trim();
  const password = document.getElementById('owner-edit-password').value;
  if(password && password.length < 6){ showToast('⚠️ A nova senha deve ter pelo menos 6 caracteres.'); return; }
  const body = {};
  if(name) body.name = name;
  if(username) body.username = username;
  if(password) body.password = password;
  if(Object.keys(body).length === 0){ showToast('Nada para alterar.'); return; }
  try{
    await apiFetch(`/owner/schools/${OWNER_EDIT_SCHOOL_ID}/users/${OWNER_EDIT_USER_ID}`, { method:'PUT', body: JSON.stringify(body) });
    showToast('✅ Dados do usuário atualizados!');
    closeOwnerEditUser();
    await reloadOwnerSchoolDetail();
  }catch(err){
    showToast('⚠️ ' + (err.message || 'Não foi possível atualizar este usuário.'));
  }
}

async function goToOwnerSuggestions(){
  ownerSetActiveNav('suggestions');
  ownerShowView('owner-view-suggestions');
  ownerSetBreadcrumb([{label:'Sugestões'}]);
  try{
    const data = await apiFetch('/owner/suggestions');
    const el = document.getElementById('owner-suggestions-list');
    el.innerHTML = data.suggestions.map(s => `
      <div class="owner-suggestion-card">
        <div class="head"><b>${escapeHtml(s.schoolName)}</b><span class="when">${new Date(s.createdAt).toLocaleString(EA.locale)}</span></div>
        <div class="msg">${escapeHtml(s.message)}</div>
        <div class="author">Enviado por: ${escapeHtml(s.author)}</div>
      </div>
    `).join('') || `<div class="soon-box" style="text-align:left;"><p>Nenhuma sugestão recebida ainda.</p></div>`;
  }catch(err){
    showToast('⚠️ ' + (err.message || 'Não foi possível carregar as sugestões.'));
  }
}

let MY_PASSWORD_CONTEXT = 'school'; // 'school', 'owner' ou 'student'

function openMyPasswordModal(context, obrigatoria){
  MY_PASSWORD_CONTEXT = context;
  const modal = document.getElementById('my-password-modal');
  modal.classList.toggle('obrigatoria', !!obrigatoria);
  document.getElementById('my-password-lead').textContent = obrigatoria
    ? T('Por segurança, crie a sua senha antes de continuar. Use a senha que você recebeu como "senha atual".')
    : T('Só você pode fazer isso pela sua própria conta. O login (usuário) não muda por aqui.');
  document.getElementById('my-new-password').placeholder = context === 'student' ? T('mínimo 6 caracteres') : T('8+ caracteres, letras e números');
  document.getElementById('my-current-password').value = '';
  document.getElementById('my-new-password').value = '';
  document.getElementById('my-current-password').type = 'password';
  document.getElementById('my-new-password').type = 'password';
  document.getElementById('my-password-modal').classList.add('active');
}
function closeMyPasswordModal(force){
  const modal = document.getElementById('my-password-modal');
  if (TROCA_OBRIGATORIA && !force && modal.classList.contains('active') && AUTH_TOKEN) return; // não fecha sem trocar
  modal.classList.remove('active', 'obrigatoria');
}
async function confirmMyPasswordChange(){
  const currentPassword = document.getElementById('my-current-password').value;
  const newPassword = document.getElementById('my-new-password').value;
  if(!currentPassword || !newPassword){ showToast('⚠️ Preencha a senha atual e a nova senha.'); return; }
  if(MY_PASSWORD_CONTEXT === 'student' ? newPassword.length < 6 : (newPassword.length < 8 || !/[A-Za-z]/.test(newPassword) || !/\d/.test(newPassword))){
    showToast('⚠️ ' + (MY_PASSWORD_CONTEXT === 'student' ? T('A nova senha deve ter pelo menos 6 caracteres.') : T('A senha precisa ter pelo menos 8 caracteres, com letras e números'))); return;
  }
  const endpoint = MY_PASSWORD_CONTEXT === 'owner' ? '/owner/change-password' : (MY_PASSWORD_CONTEXT === 'student' ? '/students/change-password' : '/auth/change-password');
  try{
    await apiFetch(endpoint, { method:'PUT', body: JSON.stringify({ currentPassword, newPassword }) });
    showToast('✅ Senha alterada com sucesso!');
    const eraObrigatoria = TROCA_OBRIGATORIA;
    TROCA_OBRIGATORIA = false;
    closeMyPasswordModal(true);
    if (eraObrigatoria) { if (IS_OWNER) goToOwnerSchools(); else if (IS_STUDENT) goToStudentDashboard(); else goToHub(); }
  }catch(err){
    showToast('⚠️ ' + (err.message || 'Não foi possível trocar a senha.'));
  }
}

async function goToOwnerLog(){
  ownerSetActiveNav('log');
  ownerShowView('owner-view-log');
  ownerSetBreadcrumb([{label:'Log de auditoria'}]);
  try{
    const data = await apiFetch('/owner/visit-log');
    const el = document.getElementById('owner-log-list');
    el.innerHTML = data.log.map(l => `
      <div class="owner-log-item">
        <div class="quando">${new Date(l.quando).toLocaleString(EA.locale)}</div>
        <div><span class="acao">${escapeHtml(l.acao)}</span>${l.escolaNome ? ' · ' + escapeHtml(l.escolaNome) : ''}</div>
        ${l.detalhe ? `<div style="color:var(--ink-300);">${escapeHtml(l.detalhe)}</div>` : ''}
      </div>
    `).join('') || `<div class="soon-box" style="text-align:left;"><p>Nenhum registro ainda.</p></div>`;
  }catch(err){
    showToast('⚠️ ' + (err.message || 'Não foi possível carregar o log.'));
  }
}

/* ======================= ESQUECI MINHA SENHA ======================= */
function openForgotPassword(){
  document.getElementById('forgot-step-form').style.display = 'block';
  document.getElementById('forgot-step-sent').style.display = 'none';
  document.getElementById('forgot-email').value = '';
  document.getElementById('forgot-modal').classList.add('active');
}
function closeForgotPassword(){
  document.getElementById('forgot-modal').classList.remove('active');
}
async function submitForgotPassword(){
  const email = document.getElementById('forgot-email').value.trim();
  const schoolSlug = document.getElementById('forgot-school').value;
  if(!email || !email.includes('@')){
    showToast('⚠️ Digite um e-mail válido para continuar.');
    return;
  }
  if(API_AVAILABLE){
    try{
      await apiFetch('/auth/forgot-password', {
        method: 'POST',
        body: JSON.stringify({ schoolSlug, email }),
      });
    }catch(err){
      showToast('⚠️ ' + (err.message || 'Não foi possível processar o pedido agora.'));
      return;
    }
  }
  document.getElementById('forgot-email-sent').textContent = email;
  document.getElementById('forgot-step-form').style.display = 'none';
  document.getElementById('forgot-step-sent').style.display = 'block';
}

/* ======================= INICIALIZAÇÃO ======================= */
async function initApp(){
  await checkApiAvailability();

  const note = document.getElementById('login-status-note');
  const forgotNote = document.getElementById('forgot-status-note');

  if(API_AVAILABLE){
    note.innerHTML = '🟢 <strong style="color:var(--gold-1)">Conectado ao backend.</strong> Login, progresso e o EVO IA agora usam dados reais, isolados por escola.';
    if(forgotNote) forgotNote.innerHTML = '🟢 <strong style="color:var(--gold-1)">Conectado ao backend.</strong> Um link de redefinição real será enviado (verifique o log do servidor até o envio de e-mail estar configurado).';
    await populateSchoolSelects();

    // se já existir um token salvo de uma sessão anterior, tenta entrar direto
    let sess = null;
    try { sess = JSON.parse(sessionStorage.getItem('evo_sess') || 'null'); } catch(e) {}
    if (sess && sess.token && ((sess.papel === 'owner' && !ENTRAR_ALUNO) || sess.papel === 'student')) {
      AUTH_TOKEN = sess.token;
      try {
        if (sess.papel === 'owner') {
          IS_OWNER = true;
          document.getElementById('view-login').classList.remove('active');
          document.getElementById('view-owner-shell').classList.add('active');
          await goToOwnerSchools();
        } else {
          IS_STUDENT = true;
          const me = await apiFetch('/students/me');
          CURRENT_STUDENT = me.student; CURRENT_SCHOOL = me.school;
          document.getElementById('view-login').classList.remove('active');
          document.getElementById('view-student-shell').classList.add('active');
          await goToStudentDashboard();
          if (me.mustChangePassword) abrirTrocaObrigatoria();
        }
        return;
      } catch(e) { if (e.code !== 'must_change_password') { doLogout(); } else return; }
    }
    if(AUTH_TOKEN){
      try{
        const me = await apiFetch('/auth/me');
        CURRENT_USER = me.user;
        CURRENT_SCHOOL = me.school;
        document.getElementById('sb-school-name').textContent = me.school.name;
        applySchoolLogo(me.school.logoDataUrl);
        document.getElementById('topbar-user').textContent = me.user.username;
        applyUserPermissionsToUI(me.user);
        await loadCourseFromApi();
        document.getElementById('view-login').classList.remove('active');
        document.getElementById('app-shell').classList.add('active');
        goToHub();
        if (me.mustChangePassword) abrirTrocaObrigatoria();
      }catch(err){
        AUTH_TOKEN = null;
        try { localStorage.removeItem('evo_token'); } catch(e) {}
      }
    }
  } else {
    note.innerHTML = '🔎 <strong style="color:var(--gold-1)">Modo demonstração:</strong> este login é apenas visual. Cada escola cadastrada terá seu próprio acesso isolado, sem visibilidade sobre dados de outras instituições.';
  }
}

async function populateSchoolSelects(){
  try{
    const data = await apiFetch('/auth/schools');
    const options = data.schools.map(s => `<option value="${s.slug}">${s.name}${s.city ? ' — '+s.city+(s.state?'/'+s.state:'') : ''}</option>`).join('');
    const loginSelect = document.getElementById('login-school');
    const forgotSelect = document.getElementById('forgot-school');
    if(loginSelect) loginSelect.innerHTML = options;
    if(forgotSelect) forgotSelect.innerHTML = options;
  }catch(err){
    console.warn('Não foi possível carregar lista de escolas da API:', err.message);
  }
}

async function loadCourseFromApi(){
  try{
    const data = await apiFetch('/courses');
    const apiCourse = data.courses[0];
    if(!apiCourse) return;
    COURSE.id = apiCourse.id;
    COURSE.title = apiCourse.title;
    COURSE.desc = apiCourse.description;
    COURSE.modules = apiCourse.modules.map(m => ({
      id: m.id,
      title: m.title,
      level: m.level,
      levelLabel: m.level_label,
      desc: m.description,
      lessons: m.lessons.map(l => ({
        title: l.title,
        duration: l.duration,
        ready: !!l.ready,
        completed: !!l.completed,
        apiId: l.id,
      })),
    }));
  }catch(err){
    console.warn('Não foi possível carregar o catálogo da API, mantendo dados de demonstração:', err.message);
  }
  await loadSavedCourseCover();
}

// Carrega a capa personalizada (título, cor, imagem) que a escola já salvou
// antes, pra ela aparecer certinho assim que a pessoa loga — sem precisar
// abrir o editor de capa de novo.
async function loadSavedCourseCover(){
  try{
    const data = await apiFetch('/schools/me');
    if(data.school && data.school.courseCover){
      applyCourseCover(data.school.courseCover);
    }
  }catch(err){
    console.warn('Não foi possível carregar a capa personalizada:', err.message);
  }
}

initApp();

document.getElementById('login-foot-toggle').addEventListener('click', toggleOwnerMode);

/* ======================= NAVEGAÇÃO LATERAL ======================= */
document.querySelectorAll('.sb-item').forEach(item=>{
  item.addEventListener('click', ()=>{
    document.querySelectorAll('.sb-item').forEach(i=>i.classList.remove('active'));
    item.classList.add('active');
    const nav = item.dataset.nav;
    if(nav === 'hub'){ goToHub(); return; }
    if(nav === 'evoia'){ goToEvoia(); return; }
    if(nav === 'turmas'){ goToTurmas(); return; }
    if(nav === 'relatorios'){ goToRelatorios(); return; }
    if(nav === 'config'){ goToConfig(); return; }
  });
});

function showView(id){
  pararLeitura();
  document.querySelectorAll('.subview').forEach(v=>v.style.display='none');
  document.getElementById(id).style.display='block';
  window.scrollTo({top:0, behavior:'smooth'});
}

function setBreadcrumb(items){
  const el = document.getElementById('breadcrumb');
  el.innerHTML = items.map((it,i)=>{
    const isLast = i === items.length-1;
    const sep = i>0 ? '<span class="sep">/</span>' : '';
    if(isLast){ return sep + `<button class="current" disabled>${it.label}</button>`; }
    return sep + `<button onclick="${it.action}">${it.label}</button>`;
  }).join('');
}

/* ======================= HUB ======================= */
function goToHub(){
  document.querySelectorAll('.sb-item').forEach(i=>i.classList.remove('active'));
  document.querySelector('.sb-item[data-nav="hub"]').classList.add('active');
  renderHub();
  showView('view-hub');
  setBreadcrumb([{label:'HUB Tecnológico'}]);
}

function renderHub(){
  const grid = document.getElementById('course-grid');
  const totalLessons = COURSE.modules.reduce((a,m)=>a+m.lessons.length,0);
  const completedLessons = COURSE.modules.reduce((a,m)=>a+m.lessons.filter(l=>l.completed).length,0);
  const pct = totalLessons ? Math.round((completedLessons/totalLessons)*100) : 0;
  grid.innerHTML = `
    <div class="course-card" onclick="goToCourse(event)">
      <div class="course-cover" style="${COURSE.coverColor ? `background:linear-gradient(135deg, ${COURSE.coverColor}33, rgba(6,49,61,.95));` : ''}">
        <span class="cover-tag" style="${COURSE.coverColor ? `background:${COURSE.coverColor};` : ''}">${COURSE.coverTag || 'Tecnologia'}</span>
        <button class="edit-cover" onclick="openCourseCoverEditor(event)">✏️ Editar capa</button>
        <img class="cover-icon" src="${COURSE.coverImage || 'assets/simbolo-icone.webp?v=3'}" alt="">
      </div>
      <div class="course-body">
        <h3 id="hub-course-title">${COURSE.title}</h3>
        <p>${COURSE.desc}</p>
        <div class="course-meta">
          <span>📦 ${COURSE.modules.length} módulos</span>
          <span>🎬 ${totalLessons} aulas</span>
          <span>⏱ ~9h</span>
        </div>
        <div class="progress-bar"><i style="width:${pct}%"></i></div>
        <button class="course-cta">Acessar caminho →</button>
      </div>
    </div>
    <div class="course-card new-course" onclick="showToast('🚧 Criação de novos cursos chega na próxima etapa da plataforma.')">
      <div class="new-course-inner">
        <div class="plus">+</div>
        <b>Criar novo curso</b>
        <span>Monte outro caminho para o HUB Tecnológico</span>
      </div>
    </div>
  `;
}

let PENDING_COVER_IMAGE = null;
function openCourseCoverEditor(e){
  if(e) e.stopPropagation();
  document.getElementById('cover-edit-title').value = COURSE.title;
  document.getElementById('cover-edit-desc').value = COURSE.desc;
  document.getElementById('cover-edit-tag').value = COURSE.coverTag || 'Caminho completo · IA';
  document.getElementById('cover-edit-color').value = COURSE.coverColor || '#D4AF37';
  PENDING_COVER_IMAGE = null;
  document.getElementById('cover-image-input').value = '';
  renderCoverImagePreview(COURSE.coverImage || null);
  document.getElementById('course-cover-modal').classList.add('active');
}
function closeCourseCoverEditor(){
  document.getElementById('course-cover-modal').classList.remove('active');
}
function renderCoverImagePreview(dataUrl){
  const el = document.getElementById('cover-image-preview');
  el.innerHTML = dataUrl
    ? `<img src="${dataUrl}" style="width:100%;height:100%;object-fit:cover;">`
    : `<span style="font-size:10px;color:var(--ink-400);">sem imagem</span>`;
}
document.getElementById('cover-image-input').addEventListener('change', (e) => {
  const file = e.target.files[0];
  if(!file) return;
  if(file.size > 650000){
    showToast('⚠️ Imagem muito grande. Use um arquivo até ~600KB.');
    e.target.value = '';
    return;
  }
  const reader = new FileReader();
  reader.onload = () => {
    PENDING_COVER_IMAGE = reader.result;
    renderCoverImagePreview(PENDING_COVER_IMAGE);
  };
  reader.readAsDataURL(file);
});

async function saveCourseCover(){
  const title = document.getElementById('cover-edit-title').value.trim();
  const desc = document.getElementById('cover-edit-desc').value.trim();
  const tag = document.getElementById('cover-edit-tag').value.trim();
  const color = document.getElementById('cover-edit-color').value;
  if(!title){ showToast('⚠️ O título não pode ficar em branco.'); return; }

  const body = { title, desc, tag: tag || 'Caminho completo · IA', color };
  if(PENDING_COVER_IMAGE) body.imageDataUrl = PENDING_COVER_IMAGE;

  try{
    const data = await apiFetch('/schools/course-cover', { method:'PUT', body: JSON.stringify(body) });
    applyCourseCover(data.courseCover);
    closeCourseCoverEditor();
    showToast('✅ Capa do caminho salva de verdade!');
  }catch(err){
    showToast('⚠️ ' + (err.message || 'Não foi possível salvar a capa agora.'));
  }
}

// Aplica a capa (título, descrição, cor, imagem) em todas as telas que a mostram,
// e guarda em COURSE pra não precisar recarregar do servidor toda hora.
function applyCourseCover(cover){
  if(!cover) return;
  COURSE.title = cover.title || COURSE.title;
  COURSE.desc = cover.desc || COURSE.desc;
  COURSE.coverTag = cover.tag || COURSE.coverTag;
  COURSE.coverColor = cover.color || COURSE.coverColor;
  COURSE.coverImage = cover.imageDataUrl || null;

  const hubTitle = document.getElementById('hub-course-title');
  if(hubTitle) hubTitle.textContent = COURSE.title;
  const courseTitle = document.getElementById('course-title');
  if(courseTitle) courseTitle.textContent = COURSE.title;
  const courseDesc = document.getElementById('course-desc');
  if(courseDesc) courseDesc.textContent = COURSE.desc;
  const courseTag = document.getElementById('course-tag');
  if(courseTag) courseTag.textContent = COURSE.coverTag;
  document.querySelectorAll('.cover-tag').forEach(el => { el.textContent = COURSE.coverTag; el.style.background = COURSE.coverColor; });
  document.querySelectorAll('.edit-cover').forEach(el => { el.style.borderColor = COURSE.coverColor; });

  // a cor agora também tinge o fundo do quadro da capa (efeito visível de verdade)
  document.querySelectorAll('.course-cover').forEach(el => {
    el.style.background = `linear-gradient(135deg, ${COURSE.coverColor}33, rgba(6,49,61,.95))`;
  });
  // se tiver imagem customizada, ela substitui o ícone padrão (é uma tag <img>, troca o src)
  document.querySelectorAll('.cover-icon').forEach(el => {
    el.src = COURSE.coverImage || 'assets/simbolo-icone.webp?v=3';
  });
}


function goToCourse(e){
  if(e) e.stopPropagation();
  renderCourse();
  showView('view-course');
  setBreadcrumb([{label:'HUB Tecnológico', action:'goToHub()'}, {label: COURSE.title}]);
}

function renderCourse(){
  document.getElementById('course-title').textContent = COURSE.title;
  document.getElementById('course-desc').textContent = COURSE.desc;
  document.getElementById('hub-course-title') && (document.getElementById('hub-course-title').textContent = COURSE.title);

  const trail = document.getElementById('trail-list');
  trail.innerHTML = `<div class="trail-line"></div>` + COURSE.modules.map((m, idx)=>{
    const readyCount = m.lessons.filter(l=>l.ready).length;
    return `
      <div class="trail-item" data-level="${m.level}">
        <div class="trail-node">${idx+1}</div>
        <div class="trail-card" onclick="goToModule(${idx})">
          <div class="lvl-tag">${m.levelLabel}${m.ageRange ? ' · ' + m.ageRange : ''}</div>
          <h4>${m.title}</h4>
          <div class="sub">${m.desc}</div>
          <div class="row">
            <span>🎬 ${m.lessons.length} aulas</span>
            <span>✅ ${readyCount}/${m.lessons.length} prontas</span>
            <span class="chev">→</span>
          </div>
        </div>
      </div>
    `;
  }).join('');
}

/* ======================= MÓDULO ======================= */
function goToModule(idx){
  state.moduleIdx = idx;
  const m = COURSE.modules[idx];
  document.getElementById('module-level').textContent = m.levelLabel + (m.ageRange ? ' · ' + m.ageRange : '') + ' · Módulo ' + (idx+1) + (m.accessKey ? ' · Chave: ' + m.accessKey : '');
  document.getElementById('module-title').textContent = m.title;
  document.getElementById('module-desc').textContent = m.desc;

  const list = document.getElementById('lesson-list');
  list.innerHTML = m.lessons.map((l, li)=>{
    let statusClass = l.ready ? 'ready' : 'soon';
    let statusLabel = l.ready ? 'Disponível' : 'Em breve';
    if(l.completed){ statusClass = 'ready'; statusLabel = '✅ Concluída'; }
    return `
    <div class="lesson-row" onclick="goToLesson(${idx}, ${li})">
      <div class="lesson-num">${li+1}</div>
      <div class="lesson-info">
        <h4>${l.title}</h4>
        <div class="meta">
          <span>⏱ ${l.duration}</span>
          <div class="channels"><i class="v"></i><i class="a"></i><i class="k"></i></div>
        </div>
      </div>
      <div class="lesson-status ${statusClass}">${statusLabel}</div>
      <div class="chev">→</div>
    </div>
  `;}).join('');

  showView('view-module');
  setBreadcrumb([
    {label:'HUB Tecnológico', action:'goToHub()'},
    {label:COURSE.title, action:'goToCourse()'},
    {label:m.title}
  ]);
}

/* ======================= AULA ======================= */
async function goToLesson(moduleIdx, lessonIdx){
  state.moduleIdx = moduleIdx;
  state.lessonIdx = lessonIdx;
  const m = COURSE.modules[moduleIdx];
  const l = m.lessons[lessonIdx];

  document.getElementById('lesson-module-name').textContent = m.title + ' · Aula ' + (lessonIdx+1);
  document.getElementById('lesson-title').textContent = l.title;
  document.getElementById('lesson-duration').textContent = l.duration;

  document.querySelectorAll('.tab-btn').forEach(b=>b.classList.remove('active'));
  document.querySelector('.tab-btn[data-ch="visual"]').classList.add('active');

  showView('view-lesson');
  setBreadcrumb([
    {label:'HUB Tecnológico', action:'goToHub()'},
    {label:COURSE.title, action:'goToCourse()'},
    {label:m.title, action:`goToModule(${moduleIdx})`},
    {label:l.title}
  ]);
  renderCompleteButton(l);

  const contentEl = document.getElementById('lesson-content');

  if(!l.ready){
    contentEl.innerHTML = `
      <div class="soon-wrap" style="min-height:38vh;">
        <div class="soon-box">
          <div class="ic">🚧</div>
          <h2>Conteúdo entra nas próximas rodadas</h2>
          <p>Esta aula já está estruturada nos 3 canais de aprendizagem (visual, auditivo e cinestésico) e receberá conteúdo completo em breve — seguindo o mesmo padrão da Aula 1 do Módulo 1.</p>
        </div>
      </div>
    `;
    return;
  }

  let content = null;

  if(API_AVAILABLE && l.apiId){
    contentEl.innerHTML = `<div class="soon-wrap" style="min-height:38vh;"><div class="soon-box"><div class="ic">⏳</div><p>Carregando conteúdo da aula...</p></div></div>`;
    try{
      const data = await apiFetch(`/courses/${COURSE.id}/lessons/${l.apiId}`);
      content = { visual: data.lesson.content_visual, audio: data.lesson.content_audio, kin: data.lesson.content_kin };
    }catch(err){
      console.warn('Falha ao buscar conteúdo da aula na API, usando cópia local:', err.message);
    }
  }

  if(!content){
    const key = 'm' + (moduleIdx+1) + '-l' + (lessonIdx+1);
    content = LESSON_CONTENT[key];
  }

  if(content){
    const key = 'm' + (moduleIdx+1) + '-l' + (lessonIdx+1);
    contentEl.innerHTML = `
      <div class="tab-panel active" data-ch="visual">${content.visual}</div>
      <div class="tab-panel" data-ch="audio">${content.audio}</div>
      <div class="tab-panel" data-ch="kin">${content.kin}</div>
      <div class="tab-panel" data-ch="video">${renderVideoPanel(key)}</div>
    `;
    buildWaveform();
  }
}

function renderVideoPanel(key){
  return `
    <video controls style="width:100%;max-width:900px;border-radius:14px;display:block;margin:0 auto;background:#000;"
      src="videos/${key}.mp4"
      onerror="this.parentElement.innerHTML='<div class=&quot;soon-box&quot;><div class=&quot;ic&quot;>🎬</div><p>O vídeo desta aula ainda não foi publicado.</p></div>'">
      Seu navegador não suporta vídeo em HTML5.
    </video>
  `;
}

function renderCompleteButton(l){
  const nav = document.querySelector('.lesson-nav');
  let btn = document.getElementById('complete-lesson-btn');
  if(btn) btn.remove();
  if(!l.ready) return;
  btn = document.createElement('button');
  btn.id = 'complete-lesson-btn';
  btn.className = l.completed ? 'btn-ghost' : 'btn-gold';
  btn.textContent = l.completed ? '✅ Aula concluída' : '☑️ Marcar aula como concluída';
  btn.onclick = () => toggleLessonComplete(l, btn);
  const nextBtn = nav.querySelector('button[onclick="nextLesson()"]');
  nav.insertBefore(btn, nextBtn);
}

async function toggleLessonComplete(l, btn){
  const willComplete = !l.completed;
  if(API_AVAILABLE && l.apiId){
    try{
      if(willComplete){
        await apiFetch(`/progress/${l.apiId}`, { method:'POST' });
      } else {
        await apiFetch(`/progress/${l.apiId}`, { method:'DELETE' });
      }
    }catch(err){
      showToast('⚠️ ' + (err.message || 'Não foi possível salvar seu progresso agora.'));
      return;
    }
  }
  l.completed = willComplete;
  btn.className = l.completed ? 'btn-ghost' : 'btn-gold';
  btn.textContent = l.completed ? '✅ Aula concluída' : '☑️ Marcar aula como concluída';
  showToast(l.completed ? '✅ Progresso salvo!' : 'Progresso desmarcado.');
}

document.querySelectorAll('.tab-btn').forEach(btn=>{
  btn.addEventListener('click', ()=>{
    document.querySelectorAll('.tab-btn').forEach(b=>b.classList.remove('active'));
    btn.classList.add('active');
    document.querySelectorAll('.tab-panel').forEach(p=>p.classList.remove('active'));
    const panel = document.querySelector(`.tab-panel[data-ch="${btn.dataset.ch}"]`);
    if(panel) panel.classList.add('active');
  });
});

function nextLesson(){
  const m = COURSE.modules[state.moduleIdx];
  if(state.lessonIdx < m.lessons.length-1){
    goToLesson(state.moduleIdx, state.lessonIdx+1);
  } else if(state.moduleIdx < COURSE.modules.length-1){
    goToLesson(state.moduleIdx+1, 0);
  } else {
    showToast('🎉 Você chegou à última aula do caminho!');
  }
}
function prevLesson(){
  if(state.lessonIdx > 0){
    goToLesson(state.moduleIdx, state.lessonIdx-1);
  } else if(state.moduleIdx > 0){
    const pm = COURSE.modules[state.moduleIdx-1];
    goToLesson(state.moduleIdx-1, pm.lessons.length-1);
  } else {
    showToast('Você está na primeira aula do caminho.');
  }
}

/* waveform decorativa */
function buildWaveform(){
  const wf = document.getElementById('waveform');
  if(!wf) return;
  wf.innerHTML = '';
  for(let i=0;i<70;i++){
    const bar = document.createElement('i');
    const h = 8 + Math.round(Math.random()*38);
    bar.style.height = h+'px';
    if(i < 18) bar.classList.add('played');
    wf.appendChild(bar);
  }
}
/* ======================= PLAYER DE ÁUDIO REAL ======================= */
const AUDIO_ELEMENTS = {}; // cache de <audio> reais, um por chave de aula

function getOrCreateAudio(key){
  if(AUDIO_ELEMENTS[key]) return AUDIO_ELEMENTS[key];
  const audio = new Audio(`audio/${key}.mp3`);
  audio.preload = 'none';
  AUDIO_ELEMENTS[key] = audio;
  return audio;
}

function fmtTime(seconds){
  if(!isFinite(seconds) || seconds < 0) seconds = 0;
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${String(s).padStart(2,'0')}`;
}

/* Inglês e espanhol: a narração é lida pela voz do próprio aparelho (sem custo),
   a partir da transcrição da aula no idioma escolhido. Português usa o áudio gravado. */
let LEITURA = null; // { key, btn, partes, i }
function vozDoIdioma(){
  const vs = (window.speechSynthesis && speechSynthesis.getVoices()) || [];
  const alvo = EA.voz.toLowerCase(), base = alvo.slice(0, 2);
  return vs.find(v => v.lang.toLowerCase() === alvo) || vs.find(v => v.lang.toLowerCase().startsWith(base)) || null;
}
function pararLeitura(){
  if(window.speechSynthesis) speechSynthesis.cancel();
  if(LEITURA && LEITURA.btn) LEITURA.btn.textContent = '▶';
  LEITURA = null;
}
function lerEmVozAlta(btn, player, key){
  if(!('speechSynthesis' in window)){ showToast('⚠️ ' + T('Este aparelho não lê texto em voz alta. Use a transcrição abaixo.')); return; }
  if(LEITURA && LEITURA.key === key){ // pausa / continua
    if(speechSynthesis.paused){ speechSynthesis.resume(); btn.textContent = '❚❚'; }
    else { speechSynthesis.pause(); btn.textContent = '▶'; }
    return;
  }
  pararLeitura();
  const box = player.parentElement.querySelector('.transcript');
  const partes = box ? [...box.querySelectorAll('p')].map(p => p.textContent.replace(/^\s*\d{1,2}:\d{2}/, '').trim()).filter(Boolean) : [];
  if(!partes.length){ showToast('⚠️ ' + T('Áudio desta aula ainda não foi publicado.')); return; }
  LEITURA = { key, btn, partes, i: 0 };
  const total = partes.length, wf = player.querySelector('.waveform'), s1 = player.querySelector('.audio-scrub span:first-child');
  const fala = () => {
    if(!LEITURA || LEITURA.key !== key) return;
    if(LEITURA.i >= total){ pararLeitura(); return; }
    const u = new SpeechSynthesisUtterance(partes[LEITURA.i]);
    u.lang = EA.voz; const v = vozDoIdioma(); if(v) u.voice = v; u.rate = 0.98;
    u.onend = () => { if(!LEITURA) return; LEITURA.i++; if(wf) wf.style.background = `linear-gradient(90deg, var(--gold-2) ${LEITURA.i/total*100}%, rgba(255,255,255,.08) 0%)`; if(s1) s1.textContent = `${LEITURA.i}/${total}`; fala(); };
    u.onerror = () => { if(LEITURA) { LEITURA.i++; fala(); } };
    speechSynthesis.speak(u);
  };
  btn.textContent = '❚❚';
  fala();
}

function toggleAudio(btn){
  const player = btn.closest('.audio-player');
  if(!player){ showToast('⚠️ Player de áudio não encontrado.'); return; }
  const key = player.dataset.audioKey;
  if(!key){ showToast('⚠️ Áudio desta aula ainda não foi publicado.'); return; }
  if(EA.lang !== 'pt-BR'){ lerEmVozAlta(btn, player, key); return; }

  // pausa qualquer outro áudio tocando, pra não sobrepor vozes
  Object.entries(AUDIO_ELEMENTS).forEach(([k, a]) => {
    if(k !== key && !a.paused){
      a.pause();
      const otherBtn = document.querySelector(`.audio-player[data-audio-key="${k}"] .play-btn`);
      if(otherBtn) otherBtn.textContent = '▶';
    }
  });

  const audio = getOrCreateAudio(key);
  const scrubStart = player.querySelector('.audio-scrub span:first-child');
  const scrubEnd = player.querySelector('.audio-scrub span:last-child');
  const waveform = player.querySelector('.waveform');

  if(audio.paused){
    audio.play().catch(() => {
      showToast('⚠️ ' + T('Não foi possível tocar o áudio agora. Tente de novo.'));
    });
    btn.textContent = '❚❚';
  } else {
    audio.pause();
    btn.textContent = '▶';
  }

  // atualiza o relógio e a barra de progresso enquanto toca, sem duplicar listeners
  if(!audio.dataset.wired){
    audio.dataset.wired = '1';
    audio.addEventListener('timeupdate', () => {
      const p = document.querySelector(`.audio-player[data-audio-key="${key}"]`);
      if(!p) return;
      const s1 = p.querySelector('.audio-scrub span:first-child');
      const wf = p.querySelector('.waveform');
      if(s1) s1.textContent = fmtTime(audio.currentTime);
      if(wf && audio.duration) wf.style.background = `linear-gradient(90deg, var(--gold-2) ${(audio.currentTime/audio.duration*100)}%, rgba(255,255,255,.08) 0%)`;
    });
    audio.addEventListener('loadedmetadata', () => {
      const p = document.querySelector(`.audio-player[data-audio-key="${key}"]`);
      const s2 = p && p.querySelector('.audio-scrub span:last-child');
      if(s2) s2.textContent = fmtTime(audio.duration);
    });
    audio.addEventListener('ended', () => {
      const p = document.querySelector(`.audio-player[data-audio-key="${key}"]`);
      const b = p && p.querySelector('.play-btn');
      if(b) b.textContent = '▶';
    });
  }
}

/* checklist cinestésico */
function toggleCheck(el){
  el.classList.toggle('done');
  const all = document.querySelectorAll('#checklist .check-item');
  const done = document.querySelectorAll('#checklist .check-item.done').length;
  document.getElementById('activity-count').textContent = `${done} / ${all.length} concluídas`;
  document.getElementById('activity-bar').style.width = (done/all.length*100)+'%';
  if(done === all.length) showToast('✅ Atividade prática concluída!');
}

/* ======================= EVO IA ======================= */

/* Base de conhecimento: monta um índice de palavras-chave a partir de cada aula da COURSE,
   junto com um pequeno resumo de resposta escrito à mão para cada uma. */
const EVOIA_LESSON_ANSWERS = EA_CONTEUDO.EVOIA_LESSON_ANSWERS;

function buildEvoiaIndex(){
  const index = [];
  COURSE.modules.forEach((m, mi)=>{
    m.lessons.forEach((l, li)=>{
      const key = `m${mi+1}-l${li+1}`;
      const text = (m.title + ' ' + l.title).toLowerCase();
      const words = text.replace(/[^\wà-ú\s]/g,' ').split(/\s+/).filter(w=>w.length>3);
      index.push({ key, moduleIdx:mi, lessonIdx:li, moduleTitle:m.title, lessonTitle:l.title, words: new Set(words), ready:l.ready });
    });
  });
  return index;
}
const EVOIA_INDEX = buildEvoiaIndex();

const EVOIA_FAQ = EA_CONTEUDO.EVOIA_FAQ;

function goToEvoia(){
  document.querySelectorAll('.sb-item').forEach(i=>i.classList.remove('active'));
  const navBtn = document.querySelector('.sb-item[data-nav="evoia"]');
  if(navBtn) navBtn.classList.add('active');
  showView('view-evoia');
  setBreadcrumb([{label:'EVO IA'}]);
  if(!window.__evoiaStarted){
    window.__evoiaStarted = true;
    renderEvoiaChips();
    addEvoiaMessage('bot', T('Oi! 👋 Eu sou o EVO IA, seu assistente de estudos do HUB Tecnológico. Posso te ajudar com qualquer dúvida sobre o caminho "{caminho}" — pergunte sobre um conceito, uma aula específica, ou como usar a plataforma.', { caminho: COURSE.title }));
  }
}

/* ======================= MINHAS TURMAS ======================= */
let CLASSES_CACHE = [];
let CURRENT_CLASS = null;

function requireBackendOrShowSoon(featureLabel, icon){
  if(API_AVAILABLE) return true;
  document.getElementById('soon-icon').textContent = icon;
  document.getElementById('soon-title').textContent = featureLabel;
  document.getElementById('soon-desc').textContent = 'Essa área usa dados reais e precisa do backend conectado. No modo demonstração local ela fica indisponível — publique o backend e configure a API_BASE_URL para ativar.';
  showView('view-soon');
  setBreadcrumb([{label:featureLabel}]);
  return false;
}

async function goToTurmas(){
  document.querySelectorAll('.sb-item').forEach(i=>i.classList.remove('active'));
  document.querySelector('.sb-item[data-nav="turmas"]').classList.add('active');
  if(!requireBackendOrShowSoon('Minhas Turmas', '🎓')) return;
  showView('view-turmas');
  setBreadcrumb([{label:'Minhas Turmas'}]);
  document.getElementById('turmas-list-view').style.display = 'block';
  document.getElementById('turma-detail-view').style.display = 'none';
  await loadClasses();
}

async function loadClasses(){
  try{
    const data = await apiFetch('/classes');
    CLASSES_CACHE = data.classes;
    renderClassesList();
  }catch(err){
    showToast('⚠️ ' + (err.message || 'Não foi possível carregar as turmas.'));
  }
}

function renderClassesList(){
  const el = document.getElementById('classes-list');
  if(CLASSES_CACHE.length === 0){
    el.innerHTML = `<div class="soon-box" style="text-align:left;"><p>Nenhuma turma criada ainda. Clique em "+ Criar nova turma" para começar.</p></div>`;
    return;
  }
  el.innerHTML = CLASSES_CACHE.map(c => `
    <div class="lesson-row" onclick="openClassDetail(${c.id})">
      <div class="lesson-num">🎓</div>
      <div class="lesson-info">
        <h4>${escapeHtml(c.name)}</h4>
        <div class="meta"><span>${c.studentCount} estudante${c.studentCount === 1 ? '' : 's'}</span></div>
      </div>
      <div class="chev">→</div>
    </div>
  `).join('');
}

async function openNewClassModal(){
  const name = await eaPergunta(T('Nova turma'), T('Nome da nova turma (ex: Turma A - Manhã)'));
  if(!name || !name.trim()) return;
  createClass(name.trim());
}
async function createClass(name){
  try{
    await apiFetch('/classes', { method:'POST', body: JSON.stringify({ name }) });
    showToast('✅ Turma criada!');
    await loadClasses();
  }catch(err){
    showToast('⚠️ ' + (err.message || 'Não foi possível criar a turma.'));
  }
}

async function openClassDetail(classId){
  CURRENT_CLASS = CLASSES_CACHE.find(c => c.id === classId);
  if(!CURRENT_CLASS) return;
  document.getElementById('turmas-list-view').style.display = 'none';
  document.getElementById('turma-detail-view').style.display = 'block';
  document.getElementById('turma-detail-name').textContent = CURRENT_CLASS.name;
  setBreadcrumb([{label:'Minhas Turmas', action:'goToTurmas()'}, {label:CURRENT_CLASS.name}]);
  await loadStudents(classId);
}

function backToClassesList(){
  document.getElementById('turmas-list-view').style.display = 'block';
  document.getElementById('turma-detail-view').style.display = 'none';
  setBreadcrumb([{label:'Minhas Turmas'}]);
}

async function loadStudents(classId){
  try{
    const data = await apiFetch(`/classes/${classId}/students`);
    renderStudentsList(data.students);
  }catch(err){
    showToast('⚠️ ' + (err.message || 'Não foi possível carregar os estudantes.'));
  }
}

const PAYMENT_LABELS = {
  em_dia: { text: '🟢 Em dia', color: 'var(--green-1)' },
  atrasado: { text: '🔴 Atrasado', color: 'var(--danger)' },
  isento: { text: '⚪ Isento', color: 'var(--ink-400)' },
};

function renderStudentsList(students){
  document.getElementById('turma-detail-count').textContent = `${students.length} estudante${students.length === 1 ? '' : 's'} matriculado${students.length === 1 ? '' : 's'}`;
  const el = document.getElementById('students-list');
  if(students.length === 0){
    el.innerHTML = `<div class="soon-box" style="text-align:left;"><p>Nenhum estudante matriculado ainda. Clique em "+ Adicionar estudante".</p></div>`;
    return;
  }
  el.innerHTML = students.map(s => {
    const payment = PAYMENT_LABELS[s.paymentStatus || 'em_dia'];
    const pct = s.overallPercent != null ? s.overallPercent : 0;
    return `
    <div class="lesson-row" style="cursor:pointer;" onclick="openStudentProfile(${s.id})">
      <div class="lesson-num">👤</div>
      <div class="lesson-info">
        <h4>${escapeHtml(s.name)}</h4>
        <div class="meta">
          <span>usuário: ${escapeHtml(s.username)}</span>
          <span>${escapeHtml(MODULE_LABELS[s.enrolledModule] || s.enrolledModule)}</span>
          <span>${pct}% concluído</span>
          <span style="color:${payment.color};">${payment.text}</span>
          ${s.certificateIssuedAt ? '<span>🏅 Certificado emitido</span>' : (s.certificateEligible ? '<span style="color:var(--gold-2);">🏅 Elegível ao certificado</span>' : '')}
        </div>
      </div>
      <button class="btn-ghost" style="padding:6px 12px;font-size:12px;margin-right:8px;" onclick="event.stopPropagation(); openStudentProfile(${s.id})">📊 Perfil</button>
      <button class="btn-ghost" style="padding:6px 12px;font-size:12px;margin-right:8px;" onclick="event.stopPropagation(); openEditStudentModal(${s.id}, '${escapeHtml(s.name).replace(/'/g,"\\'")}', '${escapeHtml(s.username).replace(/'/g,"\\'")}', '${s.enrolledModule}')">✏️ Editar</button>
      <button class="btn-ghost" style="padding:6px 12px;font-size:12px;border-color:var(--danger);color:var(--danger);" onclick="event.stopPropagation(); removeStudent(${s.id})">Remover</button>
    </div>
  `;
  }).join('');
}

let STUDENT_PROFILE_ID = null;

async function openStudentProfile(studentId){
  if(!CURRENT_CLASS){ showToast('⚠️ Abra uma turma antes.'); return; }
  STUDENT_PROFILE_ID = studentId;
  try{
    const data = await apiFetch(`/classes/${CURRENT_CLASS.id}/students/${studentId}`);
    renderStudentProfile(data.student, data.className);
    document.getElementById('student-profile-modal').classList.add('active');
  }catch(err){
    showToast('⚠️ ' + (err.message || 'Não foi possível carregar o perfil do estudante.'));
  }
}
function closeStudentProfile(){
  document.getElementById('student-profile-modal').classList.remove('active');
}

function renderStudentProfile(s, className){
  document.getElementById('sp-name').textContent = s.name;
  document.getElementById('sp-subtitle').textContent = `${className} · usuário: ${s.username}`;
  document.getElementById('sp-percent').textContent = s.overallPercent + '%';
  document.getElementById('sp-level').textContent = s.enrolledModuleLabel;
  document.getElementById('sp-lessons').textContent = `${s.completedLessons}/${s.totalLessons}`;
  document.getElementById('sp-payment-status').value = s.paymentStatus || 'em_dia';

  document.getElementById('sp-assessments').innerHTML = s.assessments.map(a => `
    <div class="lesson-row" style="cursor:default;">
      <div class="lesson-num">${a.passed ? '✅' : (a.done ? '❌' : '⏳')}</div>
      <div class="lesson-info">
        <h4>${escapeHtml(a.levelLabel)}</h4>
        <div class="meta"><span>${a.done ? (a.passed ? `Aprovado com ${a.score}%` : `Reprovado com ${a.score}%`) : 'Ainda não fez a avaliação'}</span></div>
      </div>
    </div>
  `).join('');

  const certBox = document.getElementById('sp-certificate');
  if(s.certificateIssuedAt){
    certBox.innerHTML = `
      <div class="celebration-box" style="padding:18px;text-align:left;">
        <p style="margin:0 0 10px;">🏅 Certificado emitido em ${new Date(s.certificateIssuedAt).toLocaleDateString(EA.locale)}.</p>
        <button class="btn-gold" onclick="downloadStudentCertificate('${escapeHtml(s.name).replace(/'/g,"\\'")}', '${s.certificateIssuedAt}')">📄 Baixar certificado (PDF)</button>
      </div>
    `;
  } else if(s.certificateEligible){
    certBox.innerHTML = `
      <div class="celebration-box" style="padding:18px;text-align:left;">
        <p style="margin:0 0 10px;">🎉 Este estudante já concluiu todo o caminho e está elegível ao certificado!</p>
        <button class="btn-primary" onclick="issueCertificate()">Emitir certificado</button>
      </div>
    `;
  } else {
    certBox.innerHTML = `<div class="soon-box" style="text-align:left;"><p>Ainda não elegível — falta concluir todos os módulos e passar em todas as avaliações.</p></div>`;
  }
}

async function saveStudentPaymentStatus(){
  const paymentStatus = document.getElementById('sp-payment-status').value;
  try{
    await apiFetch(`/classes/${CURRENT_CLASS.id}/students/${STUDENT_PROFILE_ID}`, { method:'PUT', body: JSON.stringify({ paymentStatus }) });
    showToast('✅ Status de pagamento salvo!');
    await loadStudents(CURRENT_CLASS.id);
  }catch(err){
    showToast('⚠️ ' + (err.message || 'Não foi possível salvar.'));
  }
}

async function issueCertificate(){
  try{
    const data = await apiFetch(`/classes/${CURRENT_CLASS.id}/students/${STUDENT_PROFILE_ID}/issue-certificate`, { method:'POST' });
    showToast('🏅 Certificado emitido!');
    renderStudentProfile(data.student, document.getElementById('sp-subtitle').textContent.split(' · ')[0]);
    await loadStudents(CURRENT_CLASS.id);
  }catch(err){
    showToast('⚠️ ' + (err.message || 'Não foi possível emitir o certificado.'));
  }
}

function downloadStudentCertificate(studentName, issuedAt){
  const { jsPDF } = window.jspdf;
  const doc = eaPdf(new jsPDF({ orientation: 'landscape' }));
  const w = doc.internal.pageSize.getWidth();
  const h = doc.internal.pageSize.getHeight();

  doc.setFillColor(6, 49, 61);
  doc.rect(0, 0, w, h, 'F');
  doc.setDrawColor(212, 175, 55);
  doc.setLineWidth(1.5);
  doc.rect(10, 10, w - 20, h - 20);

  doc.setTextColor(212, 175, 55);
  doc.setFontSize(28);
  doc.text('Evolution America', w / 2, 40, { align: 'center' });

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(16);
  doc.text('Certificado de Conclusão', w / 2, 55, { align: 'center' });

  doc.setFontSize(13);
  doc.text('Certificamos que', w / 2, 75, { align: 'center' });

  doc.setTextColor(212, 175, 55);
  doc.setFontSize(24);
  doc.text(studentName, w / 2, 90, { align: 'center' });

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(13);
  doc.text('concluiu com êxito a caminho completo de Inteligência Artificial da Evolution America,', w / 2, 105, { align: 'center' });
  doc.text('do nível IA Explorer ao IA Master & Trainer.', w / 2, 113, { align: 'center' });

  doc.setFontSize(11);
  doc.setTextColor(180, 200, 200);
  doc.text(`Emitido em ${new Date(issuedAt).toLocaleDateString(EA.locale)}`, w / 2, 130, { align: 'center' });

  doc.save(`certificado-${studentName.replace(/\s+/g,'-').toLowerCase()}.pdf`);
}

const MODULE_LABELS = Object.fromEntries(COURSE.modules.map(m => [m.id, m.levelLabel])); // no idioma do conteúdo

let STUDENT_FORM_MODE = 'add'; // 'add' ou 'edit'
let STUDENT_FORM_EDIT_ID = null;

/* ======================= TESTE DE NIVELAMENTO ======================= */
/* ======================= TESTE DE NIVELAMENTO (versão robusta, com quiz objetivo) ======================= */
// Banco de perguntas de diagnóstico — cobre do conceito mais básico ao mais
// avançado, pra diferenciar de verdade o nível de conhecimento de quem está
// respondendo (não é só "auto-avaliação", tem certo e errado de fato).
const LEVELING_QUIZ = EA_CONTEUDO.LEVELING_QUIZ;

function openLevelingTest(){
  document.getElementById('lvl-age').value = '';
  document.getElementById('lvl-goal').value = 'curioso';
  document.getElementById('leveling-result').innerHTML = '';
  document.getElementById('lvl-quiz-questions').innerHTML = LEVELING_QUIZ.map((q, i) => `
    <div class="field" style="background:rgba(255,255,255,.02);border:1px solid var(--petrol-line);border-radius:10px;padding:14px 16px;">
      <label style="margin-bottom:10px;">${i+1}. ${escapeHtml(q.q)}</label>
      ${q.options.map((opt, oi) => `
        <label style="display:flex;align-items:center;gap:8px;font-size:13.5px;color:var(--ink-200);text-transform:none;letter-spacing:normal;font-weight:400;margin-bottom:6px;cursor:pointer;">
          <input type="radio" name="lvl-quiz-${i}" value="${oi}" style="width:auto;"> ${escapeHtml(opt)}
        </label>
      `).join('')}
    </div>
  `).join('');
  document.getElementById('leveling-test-modal').classList.add('active');
}
function closeLevelingTest(){
  document.getElementById('leveling-test-modal').classList.remove('active');
}

// Sugere um nível cruzando idade + pontuação real do quiz + objetivo — mais
// assertivo que uma auto-avaliação, porque mede conhecimento demonstrado.
function suggestLevel(age, quizScore, maxQuizScore, goal){
  let baseModule;
  if(age <= 10) baseModule = 'm1';
  else if(age <= 14) baseModule = 'm2';
  else if(age <= 16) baseModule = 'm3';
  else baseModule = 'm4'; // 17+ começa em Professional por padrão

  const order = ['m1','m2','m3','m4','m5','m6'];
  let idx = order.indexOf(baseModule);
  const scorePercent = maxQuizScore ? (quizScore / maxQuizScore) : 0; // 0 a 1

  if(age >= 17){
    // Adultos: objetivo declarado + desempenho real no quiz definem o nível
    if(goal === 'formador' && scorePercent >= 0.6) idx = order.indexOf('m6');
    else if(goal === 'profissional' && scorePercent >= 0.75) idx = order.indexOf('m5');
    else if(scorePercent >= 0.9) idx = order.indexOf('m5'); // domínio muito alto, mesmo sem declarar objetivo profissional
    else if(scorePercent < 0.3) idx = order.indexOf('m4');
  } else if(scorePercent >= 0.8 && idx < order.length - 1){
    // Estudante mais jovem com quiz muito bem respondido: sobe só UM nível
    // acima da própria faixa etária (nunca pula mais de um de uma vez).
    idx = idx + 1;
  } else if(scorePercent <= 0.2 && idx > 0 && age > 10){
    // Desempenho muito baixo no quiz: sugere começar um nível abaixo da
    // faixa etária padrão, pra reforçar a base antes de avançar.
    idx = Math.max(idx - 1, 0);
  }

  return order[Math.max(0, Math.min(idx, order.length - 1))];
}

function calculateLevelingResult(){
  const age = parseInt(document.getElementById('lvl-age').value, 10);
  if(!age || age < 5 || age > 99){
    document.getElementById('leveling-result').innerHTML = `<p style="color:var(--danger);font-size:13px;">⚠️ Informe uma idade válida.</p>`;
    return;
  }

  let quizScore = 0;
  const maxQuizScore = LEVELING_QUIZ.reduce((a, q) => a + q.weight, 0);
  let answeredAll = true;
  let correctCount = 0;
  LEVELING_QUIZ.forEach((q, i) => {
    const checked = document.querySelector(`input[name="lvl-quiz-${i}"]:checked`);
    if(!checked){ answeredAll = false; return; }
    if(Number(checked.value) === q.correct){ quizScore += q.weight; correctCount++; }
  });
  if(!answeredAll){
    document.getElementById('leveling-result').innerHTML = `<p style="color:var(--danger);font-size:13px;">⚠️ Responda todas as 5 perguntas antes de ver a sugestão.</p>`;
    return;
  }

  const goal = document.getElementById('lvl-goal').value;
  const suggested = suggestLevel(age, quizScore, maxQuizScore, goal);
  const label = MODULE_LABELS[suggested] || suggested;
  const scorePercent = Math.round((quizScore / maxQuizScore) * 100);

  document.getElementById('leveling-result').innerHTML = `
    <div class="celebration-box" style="padding:22px;">
      <div style="font-size:13px;color:var(--ink-300);margin-bottom:6px;">Nível sugerido:</div>
      <h3 style="margin:0 0 10px;color:var(--gold-1);">${escapeHtml(label)}</h3>
      <p style="font-size:12.5px;color:var(--ink-300);margin-bottom:14px;">Baseado na idade (${age} anos) e no conhecimento demonstrado (${correctCount} de ${LEVELING_QUIZ.length} perguntas certas, ${scorePercent}% de aproveitamento no quiz).</p>
      <button class="btn-primary" onclick="applyLevelingSuggestion('${suggested}')">Usar esta sugestão</button>
    </div>
  `;
}

function applyLevelingSuggestion(moduleId){
  document.getElementById('student-form-module').value = moduleId;
  closeLevelingTest();
  showToast('✅ Nível preenchido com a sugestão do teste!');
}

function openAddStudentModal(){
  STUDENT_FORM_MODE = 'add';
  STUDENT_FORM_EDIT_ID = null;
  document.getElementById('student-modal-title').textContent = 'Matricular estudante';
  document.getElementById('student-form-password-label').textContent = 'Senha inicial';
  document.getElementById('student-form-name').value = '';
  document.getElementById('student-form-username').value = '';
  document.getElementById('student-form-password').value = '';
  document.getElementById('student-form-password').type = 'password';
  document.getElementById('student-form-module').value = 'm1';
  document.getElementById('student-modal').classList.add('active');
}

function openEditStudentModal(id, name, username, enrolledModule){
  STUDENT_FORM_MODE = 'edit';
  STUDENT_FORM_EDIT_ID = id;
  document.getElementById('student-modal-title').textContent = 'Editar estudante';
  document.getElementById('student-form-password-label').textContent = 'Nova senha (deixe em branco para não alterar)';
  document.getElementById('student-form-name').value = name;
  document.getElementById('student-form-username').value = username;
  document.getElementById('student-form-password').value = '';
  document.getElementById('student-form-password').type = 'password';
  document.getElementById('student-form-module').value = enrolledModule || 'm1';
  document.getElementById('student-modal').classList.add('active');
}

function closeStudentModal(){
  document.getElementById('student-modal').classList.remove('active');
}

async function confirmStudentForm(){
  const name = document.getElementById('student-form-name').value.trim();
  const username = document.getElementById('student-form-username').value.trim();
  const password = document.getElementById('student-form-password').value;
  const enrolledModule = document.getElementById('student-form-module').value;

  if(!name || !username){ showToast('⚠️ Preencha nome e usuário.'); return; }
  if(STUDENT_FORM_MODE === 'add' && (!password || password.length < 6)){
    showToast('⚠️ Defina uma senha inicial com pelo menos 6 caracteres.'); return;
  }
  if(password && password.length > 0 && password.length < 6){
    showToast('⚠️ A senha deve ter pelo menos 6 caracteres.'); return;
  }

  if(STUDENT_FORM_MODE === 'add'){
    await addStudent(name, username, password, enrolledModule);
  } else {
    await editStudent(STUDENT_FORM_EDIT_ID, name, username, password, enrolledModule);
  }
}

async function editStudent(studentId, name, username, password, enrolledModule){
  const body = { name, username, enrolledModule };
  if(password) body.password = password;
  try{
    await apiFetch(`/classes/${CURRENT_CLASS.id}/students/${studentId}`, { method:'PUT', body: JSON.stringify(body) });
    showToast('✅ Estudante atualizado!');
    closeStudentModal();
    await loadStudents(CURRENT_CLASS.id);
  }catch(err){
    showToast('⚠️ ' + (err.message || 'Não foi possível atualizar o estudante.'));
  }
}
async function addStudent(name, username, password, enrolledModule){
  try{
    await apiFetch(`/classes/${CURRENT_CLASS.id}/students`, {
      method:'POST', body: JSON.stringify({ name, username, password, enrolledModule }),
    });
    showToast('✅ Estudante matriculado!');
    closeStudentModal();
    await loadStudents(CURRENT_CLASS.id);
    await loadClasses();
  }catch(err){
    showToast('⚠️ ' + (err.message || 'Não foi possível adicionar o estudante.'));
  }
}
async function removeStudent(studentId){
  if(!(await eaConfirma(T('Remover este estudante da turma?'), T('Remover')))) return;
  try{
    await apiFetch(`/classes/${CURRENT_CLASS.id}/students/${studentId}`, { method:'DELETE' });
    showToast('Estudante removido.');
    await loadStudents(CURRENT_CLASS.id);
    await loadClasses();
  }catch(err){
    showToast('⚠️ ' + (err.message || 'Não foi possível remover.'));
  }
}
async function confirmDeleteClass(){
  if(!(await eaConfirma(T('Excluir a turma "{nome}"? Isso remove todas as matrículas dela.', { nome: CURRENT_CLASS.name }), T('Excluir')))) return;
  try{
    await apiFetch(`/classes/${CURRENT_CLASS.id}`, { method:'DELETE' });
    showToast('Turma excluída.');
    backToClassesList();
    await loadClasses();
  }catch(err){
    showToast('⚠️ ' + (err.message || 'Não foi possível excluir a turma.'));
  }
}

/* ======================= RELATÓRIOS ======================= */
async function goToTickets(){
  document.querySelectorAll('.sb-item').forEach(i=>i.classList.remove('active'));
  document.querySelector('.sb-item[data-nav="tickets"]').classList.add('active');
  if(!requireBackendOrShowSoon('Dúvidas dos Estudantes', '🎫')) return;
  showView('view-tickets');
  setBreadcrumb([{label:'Dúvidas dos Estudantes'}]);
  await loadTickets();
}

async function loadTickets(){
  try{
    const data = await apiFetch('/tickets');
    renderTickets(data.tickets);
  }catch(err){
    showToast('⚠️ ' + (err.message || 'Não foi possível carregar as dúvidas.'));
  }
}

const TICKET_STATUS_LABEL = {
  aguardando_professor: '🟡 Aguardando você',
  respondido_pela_ia: '🤖 Respondido pela EVO IA',
  respondido_pelo_professor: '✅ Você já respondeu',
};

function renderTickets(tickets){
  const el = document.getElementById('tickets-list');
  if(tickets.length === 0){
    el.innerHTML = `<div class="soon-box" style="text-align:left;"><p>Nenhuma dúvida enviada pelos estudantes ainda.</p></div>`;
    return;
  }
  el.innerHTML = tickets.map(t => `
    <div class="course-hero" style="align-items:flex-start;margin-bottom:16px;">
      <div class="info" style="width:100%;">
        <div class="flex-between" style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
          <h3 style="margin:0;">${escapeHtml(t.subject)}</h3>
          <span class="pill-status ${t.status === 'respondido_pelo_professor' ? 'ok' : ''}">${TICKET_STATUS_LABEL[t.status] || t.status}</span>
        </div>
        <div class="meta" style="font-size:12px;color:var(--ink-400);margin:6px 0 12px;">${escapeHtml(t.studentName)} · ${escapeHtml(t.className || '')} · ${new Date(t.createdAt).toLocaleString(EA.locale)}</div>
        <p style="color:var(--ink-200);font-size:14px;margin-bottom:10px;"><strong>Pergunta:</strong> ${escapeHtml(t.message)}</p>
        <div style="background:rgba(255,255,255,.03);border:1px solid var(--petrol-line);border-radius:10px;padding:12px 14px;margin-bottom:12px;">
          <div style="font-size:11.5px;color:var(--gold-2);font-weight:700;margin-bottom:4px;">🤖 EVO IA respondeu automaticamente:</div>
          <div style="font-size:13.5px;color:var(--ink-200);">${escapeHtml(t.aiReply)}</div>
        </div>
        ${t.professorReply ? `
          <div style="background:rgba(63,174,122,.08);border:1px solid rgba(63,174,122,.3);border-radius:10px;padding:12px 14px;">
            <div style="font-size:11.5px;color:#3FAE7A;font-weight:700;margin-bottom:4px;">✅ Sua resposta:</div>
            <div style="font-size:13.5px;color:var(--ink-200);">${escapeHtml(t.professorReply)}</div>
          </div>
        ` : `
          <div style="display:flex;gap:8px;">
            <input type="text" id="ticket-reply-${t.id}" placeholder="Escreva uma resposta pro estudante (opcional)..." style="flex:1;">
            <button class="btn-gold" onclick="replyTicket(${t.id})">Responder</button>
          </div>
        `}
      </div>
    </div>
  `).join('');
}

async function replyTicket(ticketId){
  const input = document.getElementById(`ticket-reply-${ticketId}`);
  const reply = input.value.trim();
  if(!reply){ showToast('⚠️ Escreva uma resposta antes de enviar.'); return; }
  try{
    await apiFetch(`/tickets/${ticketId}/reply`, { method:'PUT', body: JSON.stringify({ reply }) });
    showToast('✅ Resposta enviada ao estudante!');
    await loadTickets();
  }catch(err){
    showToast('⚠️ ' + (err.message || 'Não foi possível enviar a resposta.'));
  }
}

async function goToRelatorios(){
  document.querySelectorAll('.sb-item').forEach(i=>i.classList.remove('active'));
  document.querySelector('.sb-item[data-nav="relatorios"]').classList.add('active');
  if(!requireBackendOrShowSoon('Relatórios', '📊')) return;
  showView('view-relatorios');
  setBreadcrumb([{label:'Relatórios'}]);
  try{
    const report = await apiFetch('/reports/school');
    renderReport(report);
  }catch(err){
    showToast('⚠️ ' + (err.message || 'Não foi possível carregar o relatório.'));
  }
}

function renderReport(report){
  document.getElementById('report-summary-stats').innerHTML = `
    <div><b>${report.totalClasses}</b>Turmas</div>
    <div><b>${report.totalLessons}</b>Aulas no caminho</div>
    <div><b>${report.totalCompletions}</b>Aulas concluídas (total)</div>
  `;
  const el = document.getElementById('report-classes');
  if(report.classReports.length === 0){
    el.innerHTML = `<div class="soon-box" style="text-align:left;"><p>Nenhuma turma com dados ainda. Crie turmas e matricule estudantes em "Minhas Turmas" para ver relatórios aqui.</p></div>`;
    return;
  }
  el.innerHTML = report.classReports.map(c => `
    <div class="trail-card" style="margin-bottom:16px;cursor:default;">
      <h4>${escapeHtml(c.className)}</h4>
      <div class="sub">${c.studentCount} estudante${c.studentCount === 1 ? '' : 's'} · progresso médio da turma: ${c.avgPct}%</div>
      <div class="progress-bar" style="margin:12px 0;"><i style="width:${c.avgPct}%"></i></div>
      ${c.students.map(s => `
        <div style="display:flex;justify-content:space-between;align-items:center;font-size:12.5px;color:var(--ink-300);padding:6px 0;border-top:1px solid var(--petrol-line);">
          <span>${escapeHtml(s.name)}</span>
          <span>${s.completed}/${s.totalLessons} aulas · ${s.pct}%</span>
        </div>
      `).join('')}
    </div>
  `).join('');
}

let REPORT_SEARCH_TIMER = null;
function debouncedReportSearch(){
  clearTimeout(REPORT_SEARCH_TIMER);
  REPORT_SEARCH_TIMER = setTimeout(runReportSearch, 300);
}
async function runReportSearch(){
  const q = document.getElementById('report-search-input').value.trim();
  const el = document.getElementById('report-search-results');
  if(!q){ el.innerHTML = ''; return; }
  try{
    const data = await apiFetch('/reports/search?q=' + encodeURIComponent(q));
    if(data.results.length === 0){
      el.innerHTML = `<div class="soon-box" style="text-align:left;padding:16px;"><p>Nenhum estudante encontrado para "${escapeHtml(q)}".</p></div>`;
      return;
    }
    el.innerHTML = data.results.map(s => `
      <div class="lesson-row" style="cursor:default;">
        <div class="lesson-num">👤</div>
        <div class="lesson-info">
          <h4>${escapeHtml(s.name)}</h4>
          <div class="meta"><span>${escapeHtml(s.className)}</span><span>${escapeHtml(s.enrolledModuleLabel)}</span><span>${s.completed}/${s.totalLessons} aulas · ${s.pct}%</span></div>
        </div>
      </div>
    `).join('');
  }catch(err){
    showToast('⚠️ ' + (err.message || 'Não foi possível buscar.'));
  }
}

async function printReport(){
  try{
    const report = await apiFetch('/reports/school');
    const { jsPDF } = window.jspdf;
    const doc = eaPdf(new jsPDF());
    const margin = 15;
    let y = 20;

    doc.setFontSize(18);
    doc.text('Evolution America — Relatório de Progresso', margin, y);
    y += 8;
    doc.setFontSize(10);
    doc.setTextColor(120);
    doc.text(`Escola: ${CURRENT_SCHOOL ? CURRENT_SCHOOL.name : ''}  ·  Gerado em ${new Date().toLocaleString(EA.locale)}`, margin, y);
    y += 10;

    doc.setTextColor(0);
    doc.setFontSize(11);
    doc.text(`Turmas: ${report.totalClasses}   |   Aulas no caminho: ${report.totalLessons}   |   Aulas concluídas: ${report.totalCompletions}`, margin, y);
    y += 10;

    report.classReports.forEach(c => {
      if(y > 260){ doc.addPage(); y = 20; }
      doc.setFontSize(13);
      doc.setFont(undefined, 'bold');
      doc.text(`${c.className}  —  ${c.studentCount} estudante(s)  —  média ${c.avgPct}%`, margin, y);
      y += 7;
      doc.setFont(undefined, 'normal');
      doc.setFontSize(10);
      c.students.forEach(s => {
        if(y > 275){ doc.addPage(); y = 20; }
        doc.text(`• ${s.name}  —  ${s.enrolledModuleLabel}  —  ${s.completed}/${s.totalLessons} aulas (${s.pct}%)`, margin + 4, y);
        y += 6;
      });
      y += 4;
    });

    doc.save(`relatorio-evolution-america-${new Date().toISOString().slice(0,10)}.pdf`);
  }catch(err){
    showToast('⚠️ ' + (err.message || 'Não foi possível gerar o PDF.'));
  }
}

/* ======================= CONFIGURAÇÕES (cadastro de escolas) ======================= */
async function goToConfig(){
  document.querySelectorAll('.sb-item').forEach(i=>i.classList.remove('active'));
  document.querySelector('.sb-item[data-nav="config"]').classList.add('active');
  if(!requireBackendOrShowSoon('Configurações', '⚙️')) return;
  showView('view-config');
  setBreadcrumb([{label:'Configurações'}]);
  const isAdmin = CURRENT_USER && CURRENT_USER.role === 'admin';
  if(isAdmin){
    await loadMyBranding();
    await loadSchoolTeam();
  }
}

async function loadSchoolTeam(){
  try{
    const data = await apiFetch('/schools/users');
    renderSchoolTeam(data.users);
  }catch(err){
    console.warn('Não foi possível carregar a equipe da escola:', err.message);
  }
}

function renderSchoolTeam(users){
  const el = document.getElementById('school-team-list');
  el.innerHTML = users.map(u => `
    <div class="lesson-row" style="cursor:default;">
      <div class="lesson-num">${u.role === 'admin' ? '👑' : '👤'}</div>
      <div class="lesson-info">
        <h4>${escapeHtml(u.name || u.username)}</h4>
        <div class="meta"><span>usuário: ${escapeHtml(u.username)}</span><span>${u.role === 'admin' ? 'Direção (acesso total)' : 'Professor(a)'}</span></div>
      </div>
      ${u.role === 'admin'
        ? `<span class="pill-status ok">Acesso total</span>`
        : `<button class="btn-ghost" style="padding:6px 12px;font-size:12px;" onclick="openSchoolPermissions(${u.id}, '${escapeHtml(u.name || u.username).replace(/'/g,"\\'")}', ${JSON.stringify(u.permissions).replace(/"/g,'&quot;')})">🛡️ Definir acesso</button>`
      }
    </div>
  `).join('') || `<div class="soon-box" style="text-align:left;"><p>Nenhum outro usuário nesta escola ainda.</p></div>`;
}

let SCHOOL_PERM_USER_ID = null;
function openSchoolPermissions(userId, userName, permissions){
  SCHOOL_PERM_USER_ID = userId;
  document.getElementById('perm-user-name').textContent = userName;
  document.getElementById('perm-turmas').checked = !!permissions.turmas;
  document.getElementById('perm-relatorios').checked = !!permissions.relatorios;
  document.getElementById('perm-evoia').checked = !!permissions.evoia;
  document.getElementById('perm-tickets').checked = !!permissions.tickets;
  document.getElementById('school-permissions-modal').classList.add('active');
}
function closeSchoolPermissions(){
  document.getElementById('school-permissions-modal').classList.remove('active');
}
async function confirmSchoolPermissions(){
  const permissions = {
    turmas: document.getElementById('perm-turmas').checked,
    relatorios: document.getElementById('perm-relatorios').checked,
    evoia: document.getElementById('perm-evoia').checked,
    tickets: document.getElementById('perm-tickets').checked,
  };
  try{
    await apiFetch(`/schools/users/${SCHOOL_PERM_USER_ID}/permissions`, { method:'PUT', body: JSON.stringify({ permissions }) });
    showToast('✅ Acesso atualizado!');
    closeSchoolPermissions();
    await loadSchoolTeam();
  }catch(err){
    showToast('⚠️ ' + (err.message || 'Não foi possível salvar as permissões.'));
  }
}

async function loadMyBranding(){
  try{
    const data = await apiFetch('/schools/me');
    const s = data.school;
    document.getElementById('brand-name').value = s.name || '';
    document.getElementById('brand-city').value = s.city || '';
    document.getElementById('brand-state').value = s.state || '';
    document.getElementById('brand-email').value = s.email || '';
    document.getElementById('brand-phone').value = s.phone || '';
    document.getElementById('brand-cpf').value = s.taxId || s.cpfCnpj || '';
    document.getElementById('brand-zip').value = s.zip || '';
    renderBrandLogoPreview(s.logoDataUrl);
  }catch(err){
    console.warn('Não foi possível carregar a marca da escola:', err.message);
  }
}

function renderBrandLogoPreview(logoDataUrl){
  const el = document.getElementById('brand-logo-preview');
  el.innerHTML = logoDataUrl
    ? `<img src="${logoDataUrl}" style="width:100%;height:100%;object-fit:contain;">`
    : `<span style="font-size:11px;color:var(--ink-400);">sem logo</span>`;
}

let PENDING_LOGO_DATA_URL = null;
document.getElementById('brand-logo-input').addEventListener('change', (e)=>{
  const file = e.target.files[0];
  if(!file) return;
  if(file.size > 550000){
    showToast('⚠️ Imagem muito grande. Use um arquivo até ~500KB.');
    e.target.value = '';
    return;
  }
  const reader = new FileReader();
  reader.onload = () => {
    PENDING_LOGO_DATA_URL = reader.result;
    renderBrandLogoPreview(PENDING_LOGO_DATA_URL);
  };
  reader.readAsDataURL(file);
});

async function submitBranding(){
  const name = document.getElementById('brand-name').value.trim();
  const city = document.getElementById('brand-city').value.trim();
  const state = document.getElementById('brand-state').value.trim();
  const email = document.getElementById('brand-email').value.trim();
  const phone = document.getElementById('brand-phone').value.trim();
  const cpfCnpj = document.getElementById('brand-cpf').value.trim();
  const zip = document.getElementById('brand-zip').value.trim();
  if(!name){ showToast('⚠️ O nome da escola não pode ficar em branco.'); return; }
  const body = { name, city, state, email, phone, cpfCnpj, taxId: cpfCnpj, zip };
  if(PENDING_LOGO_DATA_URL) body.logoDataUrl = PENDING_LOGO_DATA_URL;
  try{
    const data = await apiFetch('/schools/branding', { method:'PUT', body: JSON.stringify(body) });
    showToast('✅ Marca e contato salvos!');
    if(data.school.logoDataUrl){
      const sbLogo = document.getElementById('sb-brand-logo');
      if(sbLogo) sbLogo.src = data.school.logoDataUrl;
    }
    if(data.school.name){
      const sbSchoolName = document.getElementById('sb-school-name');
      if(sbSchoolName) sbSchoolName.textContent = data.school.name;
      if(CURRENT_SCHOOL) CURRENT_SCHOOL.name = data.school.name;
    }
    PENDING_LOGO_DATA_URL = null;
  }catch(err){
    showToast('⚠️ ' + (err.message || 'Não foi possível salvar agora.'));
  }
}

function renderEvoiaChips(){
  const chips = [
    "O que é Inteligência Artificial?",
    "Como escrever um bom prompt?",
    "O que são agentes de IA?",
    "Como funciona o certificado?",
    "Como gero a apostila em PDF?",
  ];
  document.getElementById('evoia-chips').innerHTML = chips.map(c=>
    `<button class="evoia-chip" onclick='askEvoia(${JSON.stringify(c)})'>${c}</button>`
  ).join('');
}

function addEvoiaMessage(role, html){
  const chat = document.getElementById('evoia-chat');
  const msg = document.createElement('div');
  msg.className = 'evoia-msg ' + role;
  const avatar = role === 'bot'
    ? `<div class="evoia-avatar"><img src="logo-evoia.png" alt=""></div>`
    : `<div class="evoia-avatar">PD</div>`;
  msg.innerHTML = `${avatar}<div class="evoia-bubble">${html}</div>`;
  chat.appendChild(msg);
  chat.scrollTop = chat.scrollHeight;
  return msg;
}

function askEvoia(question){
  document.getElementById('evoia-input').value = question;
  sendEvoiaMessage();
}

async function sendEvoiaMessage(){
  const input = document.getElementById('evoia-input');
  const question = input.value.trim();
  if(!question) return;
  addEvoiaMessage('user', escapeHtml(question));
  input.value = '';

  const chat = document.getElementById('evoia-chat');
  const typing = document.createElement('div');
  typing.className = 'evoia-msg bot';
  typing.innerHTML = `<div class="evoia-avatar"><img src="logo-evoia.png" alt=""></div><div class="evoia-bubble"><div class="evoia-typing"><i></i><i></i><i></i></div></div>`;
  chat.appendChild(typing);
  chat.scrollTop = chat.scrollHeight;

  if(API_AVAILABLE){
    try{
      const data = await apiFetch('/evoia/chat', { method:'POST', body: JSON.stringify({ message: question }) });
      typing.remove();
      // resposta do provedor de IA real vem como texto puro (precisa escapar); a resposta
      // local do backend já vem em HTML seguro (montada por nós, não pelo usuário).
      let html = (data.source && data.source.startsWith('ai')) ? mdBold(escapeHtml(data.reply)) : data.reply;
      if(data.lessonRef){
        html += `<br><button class="go-lesson" onclick="goToLesson(${data.lessonRef.moduleIdx},${data.lessonRef.lessonIdx})">Ir para a aula: ${escapeHtml(data.lessonRef.title)} →</button>`;
      }
      addEvoiaMessage('bot', html);
    }catch(err){
      typing.remove();
      addEvoiaMessage('bot', answerEvoiaQuestion(question));
    }
    return;
  }

  setTimeout(()=>{
    typing.remove();
    const result = answerEvoiaQuestion(question);
    addEvoiaMessage('bot', result);
  }, 650 + Math.random()*500);
}

/* ======================= ÁREA DO ESTUDANTE ======================= */
const MODULE_ICONS = { m1: '🌱', m2: '🔧', m3: '🎨', m4: '💼', m5: '🚀', m6: '👑' };
let STUDENT_MODULES_CACHE = [];
let STUDENT_LESSON_KEY = null;
let STUDENT_LESSON_TAB = 'visual';

async function goToStudentDashboard(){
  document.getElementById('student-sb-name').textContent = CURRENT_STUDENT.name;
  document.getElementById('student-sb-school').textContent = CURRENT_SCHOOL.name;
  document.getElementById('student-topbar-name').textContent = CURRENT_STUDENT.name;
  const logo = document.getElementById('student-sb-logo');
  if(logo) logo.src = (CURRENT_SCHOOL && CURRENT_SCHOOL.logoDataUrl) || 'assets/simbolo-icone.webp?v=3';
  studentSetActiveNav('dashboard');
  studentShowView('student-view-dashboard');
  await loadStudentProfile();
}

function studentSetActiveNav(key){
  document.querySelectorAll('#view-student-shell .sb-item').forEach(i => i.classList.remove('active'));
  const btn = document.querySelector(`#view-student-shell .sb-item[data-snav="${key}"]`);
  if(btn) btn.classList.add('active');
}

function studentShowView(id){
  pararLeitura();
  document.querySelectorAll('#view-student-shell .subview').forEach(v => v.style.display = 'none');
  document.getElementById(id).style.display = 'block';
  window.scrollTo({top:0, behavior:'smooth'});
}

function backToStudentDashboard(){
  studentSetActiveNav('dashboard');
  studentShowView('student-view-dashboard');
  loadStudentProfile();
}

async function goToStudentTickets(){
  studentSetActiveNav('tickets');
  studentShowView('student-view-tickets');
  await loadStudentTickets();
}

async function loadStudentTickets(){
  try{
    const data = await apiFetch('/students/tickets/mine');
    renderStudentTickets(data.tickets);
  }catch(err){
    showToast('⚠️ ' + (err.message || 'Não foi possível carregar suas dúvidas.'));
  }
}

function buildWhatsAppLink(ticket){
  let phone = (CURRENT_SCHOOL && CURRENT_SCHOOL.phone || '').replace(/\D/g, '');
  if(!phone) return null;
  if(phone.length <= 11) phone = '55' + phone; // assume Brasil se não tiver código do país
  const text = encodeURIComponent(
    T('Olá! Sou {nome}, estudante da Evolution America.\n\nMinha dúvida: "{assunto}"\n{mensagem}\n\n(A EVO IA já tentou ajudar, mas ainda preciso de suporte.)', { nome: CURRENT_STUDENT.name, assunto: ticket.subject, mensagem: ticket.message })
  );
  return `https://wa.me/${phone}?text=${text}`;
}

function renderStudentTickets(tickets){
  const el = document.getElementById('student-tickets-list');
  if(tickets.length === 0){
    el.innerHTML = `<div class="soon-box" style="text-align:left;"><p>Você ainda não enviou nenhuma dúvida.</p></div>`;
    return;
  }
  el.innerHTML = tickets.map(t => {
    const waLink = !t.professorReply ? buildWhatsAppLink(t) : null;
    return `
    <div class="course-hero" style="align-items:flex-start;margin-bottom:16px;">
      <div class="info" style="width:100%;">
        <h3 style="margin:0 0 4px;">${escapeHtml(t.subject)}</h3>
        <div class="meta" style="font-size:12px;color:var(--ink-400);margin-bottom:10px;">${new Date(t.createdAt).toLocaleString(EA.locale)}</div>
        <p style="color:var(--ink-200);font-size:14px;margin-bottom:10px;"><strong>Você perguntou:</strong> ${escapeHtml(t.message)}</p>
        <div style="background:rgba(255,255,255,.03);border:1px solid var(--petrol-line);border-radius:10px;padding:12px 14px;margin-bottom:${t.professorReply ? '12px' : '12px'};">
          <div style="font-size:11.5px;color:var(--gold-2);font-weight:700;margin-bottom:4px;">🤖 ${escapeHtml(t.professorAckMessage)}</div>
          <div style="font-size:13.5px;color:var(--ink-200);">${escapeHtml(t.aiReply)}</div>
        </div>
        ${t.professorReply ? `
          <div style="background:rgba(63,174,122,.08);border:1px solid rgba(63,174,122,.3);border-radius:10px;padding:12px 14px;">
            <div style="font-size:11.5px;color:#3FAE7A;font-weight:700;margin-bottom:4px;">✅ Resposta da sua escola:</div>
            <div style="font-size:13.5px;color:var(--ink-200);">${escapeHtml(t.professorReply)}</div>
          </div>
        ` : `
          <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
            <span style="font-size:12.5px;color:var(--ink-300);">Ainda com dúvida? Sua escola vai responder em breve, ou fale agora:</span>
            ${waLink
              ? `<a href="${waLink}" target="_blank" rel="noopener" class="btn-gold" style="text-decoration:none;display:inline-flex;">📱 Falar no WhatsApp da escola</a>`
              : `<span style="font-size:11.5px;color:var(--ink-400);">(sua escola ainda não cadastrou um WhatsApp de contato)</span>`
            }
          </div>
        `}
      </div>
    </div>
  `;
  }).join('');
}

async function submitStudentTicket(){
  const subject = document.getElementById('new-ticket-subject').value.trim();
  const message = document.getElementById('new-ticket-message').value.trim();
  if(!subject || !message){ showToast('⚠️ Preencha o assunto e a pergunta.'); return; }
  try{
    await apiFetch('/students/tickets', { method:'POST', body: JSON.stringify({ subject, message }) });
    showToast('✅ Pergunta enviada! A EVO IA já respondeu.');
    document.getElementById('new-ticket-subject').value = '';
    document.getElementById('new-ticket-message').value = '';
    await loadStudentTickets();
  }catch(err){
    showToast('⚠️ ' + (err.message || 'Não foi possível enviar sua pergunta.'));
  }
}

async function loadStudentProfile(){
  try{
    const data = await apiFetch('/students/me');
    CURRENT_STUDENT = { ...CURRENT_STUDENT, ...data.student };
    CURRENT_SCHOOL = { ...CURRENT_SCHOOL, ...data.school };
    STUDENT_MODULES_CACHE = data.modules;

    document.getElementById('student-progress-summary').innerHTML = `
      <div><b>${data.student.overallPercent}%</b>Aproveitamento geral</div>
      <div><b>${MODULE_LABELS[data.student.enrolledModule]}</b>Curso atual</div>
    `;

    renderGamePath(data.modules);
    renderCurrentModuleBox(data.modules);
  }catch(err){
    showToast('⚠️ ' + (err.message || 'Não foi possível carregar seu caminho.'));
  }
}

function renderGamePath(modules){
  const el = document.getElementById('student-game-path');
  let html = '';
  modules.forEach((m, i) => {
    if(i > 0){
      html += `<div class="game-connector ${modules[i-1].status === 'concluido' ? 'done' : ''}"></div>`;
    }
    const cls = m.status === 'concluido' ? 'done' : (m.status === 'atual' ? 'current' : 'locked');
    const icon = m.status === 'concluido' ? '✅' : (m.status === 'bloqueado' ? '🔒' : MODULE_ICONS[m.id]);
    html += `
      <div class="game-node ${cls}" title="${escapeHtml(m.levelLabel)}">
        <div class="icon">${icon}</div>
        <div class="lbl">${escapeHtml(m.levelLabel)}</div>
      </div>
    `;
  });
  el.innerHTML = html;
}

function renderCurrentModuleBox(modules){
  const box = document.getElementById('student-current-module-box');
  const current = modules.find(m => m.status === 'atual');
  if(!current){
    box.innerHTML = `
      <div class="celebration-box">
        <div class="big-icon">🏆</div>
        <h2 style="margin:0 0 8px;">Você concluiu todo o caminho!</h2>
        <p style="color:var(--ink-300);">Parabéns por chegar até o fim da jornada Evolution America.</p>
      </div>
    `;
    return;
  }
  const lessonKeys = Array.from({length: current.totalLessons}, (_, i) => `${current.id}-l${i+1}`);
  const chips = lessonKeys.map((key, i) => {
    const done = current.lessonsDone[i];
    const priorDone = i === 0 || current.lessonsDone[i-1];
    const locked = !done && !priorDone;
    const lesson = LESSON_CONTENT[key];
    const title = STUDENT_LESSON_TITLES[key] || `Aula ${i+1}`;
    const icon = done ? '✅' : (locked ? '🔒' : '▶️');
    return `
      <div class="lesson-chip ${done ? 'done' : ''} ${locked ? 'locked' : ''}" ${locked ? '' : `onclick="openStudentLesson('${key}')"`}>
        <div class="chip-icon">${icon}</div>
        <div class="chip-title">${escapeHtml(title)}</div>
      </div>
    `;
  }).join('');

  const allDone = current.completedLessons === current.totalLessons;
  const assessment = current.assessment;

  box.innerHTML = `
    <div class="page-head" style="margin-bottom:8px;">
      <div class="eyebrow">Fase atual</div>
      <h1>${escapeHtml(current.levelLabel)}</h1>
      <div class="desc">${current.completedLessons} de ${current.totalLessons} aulas concluídas nesta fase.</div>
    </div>
    <div class="lesson-chip-row">${chips}</div>
    ${allDone ? `
      <div style="margin-top:24px;">
        ${assessment && assessment.passed
          ? `<div class="celebration-box"><div class="big-icon">🎉</div><h3 style="margin:0 0 6px;">Checkpoint concluído!</h3><p style="color:var(--ink-300);">Você já passou nesta avaliação com ${assessment.score}%. A próxima fase foi liberada.</p></div>`
          : `<button class="btn-primary" onclick="openStudentQuiz('${current.id}')">🏁 Fazer avaliação e desbloquear a próxima fase</button>`
        }
      </div>
    ` : ''}
  `;
}

// Títulos das aulas (mesma ordem usada no catálogo do frontend) — usados só
// para exibição amigável nos chips do caminho do estudante.
const STUDENT_LESSON_TITLES = {};
(function buildStudentLessonTitles(){
  if(typeof COURSE === 'undefined' || !COURSE.modules) return;
  COURSE.modules.forEach(m => {
    m.lessons.forEach((l, i) => { STUDENT_LESSON_TITLES[`${m.id}-l${i+1}`] = l.title; });
  });
})();

function openStudentLesson(key){
  STUDENT_LESSON_KEY = key;
  STUDENT_LESSON_TAB = 'visual';
  const content = LESSON_CONTENT[key];
  const [moduleId] = key.split('-l');
  document.getElementById('student-lesson-module-name').textContent = MODULE_LABELS[moduleId] || moduleId;
  document.getElementById('student-lesson-title').textContent = STUDENT_LESSON_TITLES[key] || key;
  document.querySelectorAll('#student-view-lesson .tab-btn').forEach(b => b.classList.toggle('active', b.dataset.ch === 'visual'));
  renderStudentLessonTab(content);
  studentShowView('student-view-lesson');
}

function switchStudentTab(ch){
  STUDENT_LESSON_TAB = ch;
  document.querySelectorAll('#student-view-lesson .tab-btn').forEach(b => b.classList.toggle('active', b.dataset.ch === ch));
  renderStudentLessonTab(LESSON_CONTENT[STUDENT_LESSON_KEY]);
}

function renderStudentLessonTab(content){
  const el = document.getElementById('student-lesson-content');
  if(STUDENT_LESSON_TAB === 'video'){
    el.innerHTML = renderVideoPanel(STUDENT_LESSON_KEY);
    return;
  }
  el.innerHTML = content ? (content[STUDENT_LESSON_TAB] || '<p>Conteúdo em breve.</p>') : '<p>Conteúdo em breve.</p>';
}

async function completeCurrentLesson(){
  const btn = document.getElementById('student-complete-lesson-btn');
  btn.disabled = true;
  try{
    await apiFetch(`/students/lessons/${STUDENT_LESSON_KEY}/complete`, { method:'POST' });
    showToast('✅ Aula concluída!');
    backToStudentDashboard();
  }catch(err){
    showToast('⚠️ ' + (err.message || 'Não foi possível concluir a aula.'));
  }
  btn.disabled = false;
}

let STUDENT_QUIZ_MODULE_ID = null;
async function openStudentQuiz(moduleId){
  STUDENT_QUIZ_MODULE_ID = moduleId;
  try{
    const quiz = await apiFetch(`/students/assessment/${moduleId}`);
    document.getElementById('student-quiz-title').textContent = quiz.title;
    document.getElementById('student-quiz-result').innerHTML = '';
    document.getElementById('student-quiz-questions').innerHTML = quiz.questions.map(q => `
      <div class="quiz-question">
        <h4>${q.index + 1}. ${escapeHtml(q.q)}</h4>
        ${q.options.map((opt, oi) => `
          <label class="quiz-option">
            <input type="radio" name="quiz-q-${q.index}" value="${oi}">
            ${escapeHtml(opt)}
          </label>
        `).join('')}
      </div>
    `).join('');
    studentShowView('student-view-quiz');
  }catch(err){
    showToast('⚠️ ' + (err.message || 'Não foi possível carregar a avaliação.'));
  }
}

async function submitStudentQuiz(){
  const questions = document.querySelectorAll('#student-quiz-questions .quiz-question');
  const answers = [];
  for(let i = 0; i < questions.length; i++){
    const checked = document.querySelector(`input[name="quiz-q-${i}"]:checked`);
    if(!checked){ showToast('⚠️ Responda todas as perguntas antes de enviar.'); return; }
    answers.push(Number(checked.value));
  }
  try{
    const result = await apiFetch(`/students/assessment/${STUDENT_QUIZ_MODULE_ID}/submit`, {
      method:'POST', body: JSON.stringify({ answers }),
    });
    const box = document.getElementById('student-quiz-result');
    if(result.passed){
      box.innerHTML = `
        <div class="celebration-box">
          <div class="big-icon">🎉</div>
          <h2 style="margin:0 0 8px;">Parabéns! Você passou!</h2>
          <p style="color:var(--ink-300);">Acertou ${result.correctCount} de ${result.total} (${result.score}%). Nova fase desbloqueada!</p>
          <button class="btn-primary" style="margin-top:16px;" onclick="backToStudentDashboard()">Ver meu caminho →</button>
        </div>
      `;
    } else {
      box.innerHTML = `
        <div class="celebration-box" style="border-color:var(--danger);">
          <div class="big-icon">💪</div>
          <h2 style="margin:0 0 8px;">Quase lá!</h2>
          <p style="color:var(--ink-300);">Você acertou ${result.correctCount} de ${result.total} (${result.score}%). É preciso 70% para avançar. Revise as aulas e tente de novo!</p>
          <button class="btn-ghost" style="margin-top:16px;" onclick="openStudentQuiz('${STUDENT_QUIZ_MODULE_ID}')">Tentar novamente</button>
        </div>
      `;
    }
  }catch(err){
    showToast('⚠️ ' + (err.message || 'Não foi possível enviar a avaliação.'));
  }
}

function escapeHtml(str){
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

function mdBold(str){
  return str.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
}

function answerEvoiaQuestion(question){
  const qWords = question.toLowerCase().replace(/[^\wà-ú\s]/g,' ').split(/\s+/).filter(w=>w.length>3);
  if(qWords.length === 0){
    return 'Pode reformular sua pergunta? Quero entender melhor o que você precisa saber sobre o caminho.';
  }

  // 1) tenta bater com FAQ da plataforma
  let bestFaq = null, bestFaqScore = 0;
  EVOIA_FAQ.forEach(f=>{
    const score = qWords.filter(w=> f.words.some(fw=> w.includes(fw) || fw.includes(w))).length;
    if(score > bestFaqScore){ bestFaqScore = score; bestFaq = f; }
  });

  // 2) tenta bater com uma aula específica do caminho
  let bestLesson = null, bestLessonScore = 0;
  EVOIA_INDEX.forEach(entry=>{
    const score = qWords.filter(w=> [...entry.words].some(ew => ew.includes(w) || w.includes(ew))).length;
    if(score > bestLessonScore){ bestLessonScore = score; bestLesson = entry; }
  });

  if(bestLesson && bestLessonScore >= 2 && bestLessonScore >= bestFaqScore){
    const answer = EVOIA_LESSON_ANSWERS[bestLesson.key] || 'Essa é uma ótima pergunta para explorar na aula correspondente do caminho.';
    const readyNote = bestLesson.ready ? '' : ' <em style="color:var(--ink-400);">(conteúdo completo desta aula chega em breve)</em>';
    return `${mdBold(answer)}${readyNote}<br><button class="go-lesson" onclick="goToLesson(${bestLesson.moduleIdx},${bestLesson.lessonIdx})">Ir para a aula: ${bestLesson.lessonTitle} →</button>`;
  }

  if(bestFaq && bestFaqScore > 0){
    return mdBold(bestFaq.answer);
  }

  if(bestLesson && bestLessonScore > 0){
    const answer = EVOIA_LESSON_ANSWERS[bestLesson.key] || '';
    return `Não encontrei uma resposta exata, mas isso parece relacionado à aula <strong>"${bestLesson.lessonTitle}"</strong>. ${mdBold(answer)}<br><button class="go-lesson" onclick="goToLesson(${bestLesson.moduleIdx},${bestLesson.lessonIdx})">Ir para a aula →</button>`;
  }

  return 'Ainda não tenho uma resposta direta para isso no conteúdo publicado. Tente perguntar sobre um dos temas do caminho — como prompts, agentes de IA, ética ou automações — ou navegue pelo HUB Tecnológico para explorar os módulos.';
}

/* ======================= TOAST ======================= */
function showToast(msg){
  const c = document.getElementById('toast-container');
  const t = document.createElement('div');
  t.className = 'toast';
  t.textContent = msg;
  c.appendChild(t);
  setTimeout(()=>{ t.style.opacity='0'; t.style.transition='opacity .3s'; setTimeout(()=>t.remove(),300); }, 4200);
}

/* ======================= PDF — APOSTILA ======================= */
function gerarApostila(){
  const { jsPDF } = window.jspdf;
  const doc = eaPdf(new jsPDF({unit:'pt', format:'a4'}));
  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();
  const margin = 56;
  let y = 0;

  // capa
  doc.setFillColor(6,49,61);
  doc.rect(0,0,pageW,pageH,'F');
  doc.setTextColor(212,175,55);
  doc.setFont('helvetica','bold');
  doc.setFontSize(13);
  doc.text('HUB TECNOLÓGICO — EVOLUTION AMERICA', margin, 110);
  doc.setTextColor(255,255,255);
  doc.setFontSize(28);
  doc.text(doc.splitTextToSize(COURSE.title, pageW - margin*2), margin, 160);
  doc.setFontSize(12);
  doc.setTextColor(203,222,220);
  doc.setFont('helvetica','normal');
  doc.text(doc.splitTextToSize(COURSE.desc, pageW - margin*2), margin, 230);
  doc.setFontSize(10.5);
  doc.setTextColor(159,189,188);
  doc.text('Apostila de apoio — 6 módulos · 24 aulas · 3 canais de aprendizagem por aula', margin, pageH-90);
  doc.text('Material gerado pelo HUB Tecnológico · Evolution America', margin, pageH-72);
  doc.text('Mantido pelo Instituto Profissional do Futuro', margin, pageH-56);

  // sumário + módulos
  COURSE.modules.forEach((m, mi)=>{
    doc.addPage();
    doc.setFillColor(255,255,255);
    doc.rect(0,0,pageW,pageH,'F');
    y = margin;
    doc.setTextColor(6,49,61);
    doc.setFont('helvetica','bold');
    doc.setFontSize(10);
    doc.text(`MÓDULO ${mi+1} · ${m.levelLabel.toUpperCase()}`, margin, y);
    y += 24;
    doc.setFontSize(19);
    doc.text(doc.splitTextToSize(m.title, pageW - margin*2), margin, y);
    y += 30;
    doc.setFont('helvetica','normal');
    doc.setFontSize(11);
    doc.setTextColor(80,100,102);
    const descLines = doc.splitTextToSize(m.desc, pageW - margin*2);
    doc.text(descLines, margin, y);
    y += descLines.length*14 + 18;

    doc.setDrawColor(212,175,55);
    doc.line(margin, y, pageW-margin, y);
    y += 22;

    m.lessons.forEach((l, li)=>{
      if(y > pageH - 90){ doc.addPage(); doc.setFillColor(255,255,255); doc.rect(0,0,pageW,pageH,'F'); y = margin; }
      doc.setFont('helvetica','bold');
      doc.setFontSize(12.5);
      doc.setTextColor(6,49,61);
      doc.text(`${mi+1}.${li+1}  ${l.title}`, margin, y);
      y += 16;
      doc.setFont('helvetica','normal');
      doc.setFontSize(10);
      doc.setTextColor(120,140,142);
      doc.text(`Duração estimada: ${l.duration}  ·  Canais: Visual · Auditivo · Cinestésico  ·  Status: ${l.ready ? 'Conteúdo completo' : 'Em desenvolvimento'}`, margin, y);
      y += 26;
    });
  });

  // encerramento
  doc.addPage();
  doc.setFillColor(6,49,61);
  doc.rect(0,0,pageW,pageH,'F');
  doc.setTextColor(212,175,55);
  doc.setFontSize(16);
  doc.setFont('helvetica','bold');
  doc.text('Evolution America', margin, pageH/2 - 20);
  doc.setTextColor(203,222,220);
  doc.setFontSize(11);
  doc.setFont('helvetica','normal');
  doc.text('Hub Tecnológico — formando quem vai construir o que vem depois.', margin, pageH/2 + 6);
  doc.setFontSize(9.5);
  doc.setTextColor(159,189,188);
  doc.text('Mantido pelo Instituto Profissional do Futuro', margin, pageH/2 + 28);

  doc.save('apostila-' + COURSE.id + '.pdf');
  showToast('📘 Apostila em PDF gerada com sucesso!');
}


/* ===== dono: baixa a cópia completa dos dados (JSON) ===== */
async function baixarBackup(){
  try {
    const res = await fetch(API_BASE_URL + '/owner/backup', { headers: { 'Authorization': 'Bearer ' + AUTH_TOKEN, 'X-Lang': EA.lang } });
    if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error || '');
    const blob = await res.blob();
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob);
    a.download = 'evolution-america-backup-' + new Date().toISOString().slice(0, 10) + '.json';
    document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
    showToast('✅ ' + T('Cópia de segurança baixada.'));
  } catch (e) { showToast('⚠️ ' + (e.message || T('Não foi possível baixar a cópia de segurança.'))); }
}

/* ===== PDF no idioma escolhido: todo texto passa pela tradução ===== */
function eaPdf(doc){
  const orig = doc.text.bind(doc);
  doc.text = (txt, ...resto) => orig(Array.isArray(txt) ? txt.map(x => T(x)) : T(txt), ...resto);
  const split = doc.splitTextToSize.bind(doc);
  doc.splitTextToSize = (txt, ...resto) => split(T(txt), ...resto);
  return doc;
}

/* ===== menu no celular: a barra lateral abre como gaveta ===== */
function eaMenu(btn){
  const fundo = document.querySelector('.ea-fundo-menu');
  const aberta = document.querySelector('.sidebar.aberta');
  if (aberta || !btn) { if (aberta) aberta.classList.remove('aberta'); fundo.classList.remove('aberto'); return; }
  const sb = btn.closest('.view').querySelector('.sidebar');
  if (!sb) return;
  sb.classList.add('aberta'); fundo.classList.add('aberto');
}
document.addEventListener('click', (e) => {
  const item = e.target.closest('.sidebar.aberta .sb-item, .sidebar.aberta .sb-logout');
  if (item) setTimeout(() => eaMenu(), 0);
});
