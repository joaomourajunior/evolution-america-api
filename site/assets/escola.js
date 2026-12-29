/* Evolution America — ambiente da escola: Secretaria, Conversas, área do responsável e link de inscrição.
   Cadeia de liberação: Painel libera o curso para a escola → a escola liga no ambiente dela → a escola
   libera para a turma (e pode liberar/pausar para um estudante só) → o estudante vê só o que é dele.
   Conversas: escola↔estudante, avisos da turma, responsáveis, equipe interna e escola↔Evolution.
   O Painel Evolution vê apenas o canal de suporte de cada escola. */
'use strict';
(function () {
  const L = (window.EA && EA.lang) || 'pt-BR';
  const D = {
    secretaria: ['Secretaria', 'Front office', 'Secretaría'],
    editar: ['✏️ Editar', '✏️ Edit', '✏️ Editar'], editarDica: ['Corrija o nome e, se precisar, o login. A senha continua a mesma.', 'Fix the name and, if needed, the login. The password stays the same.', 'Corrige el nombre y, si hace falta, el usuario. La contraseña sigue igual.'], loginEst: ['Login (usuário)', 'Login (username)', 'Usuario'],
    cancelarMat: ['🗑 Cancelar matrícula', '🗑 Cancel enrollment', '🗑 Cancelar matrícula'], cancelarQ: ['Cancelar a matrícula de {n}? O acesso dele e do responsável deixa de funcionar e as notas e conversas dele são apagadas. Isso não pode ser desfeito.', 'Cancel {n}’s enrollment? Their access and the guardian’s stop working and their grades and messages are deleted. This cannot be undone.', '¿Cancelar la matrícula de {n}? El acceso del estudiante y del responsable deja de funcionar y sus notas y conversaciones se borran. No se puede deshacer.'],
    renomear: ['✏️ Renomear', '✏️ Rename', '✏️ Renombrar'], excluirTurma: ['🗑 Excluir turma', '🗑 Delete class', '🗑 Eliminar grupo'], excluirTurmaQ: ['Excluir a turma {n}? Ela está vazia.', 'Delete the class {n}? It is empty.', '¿Eliminar el grupo {n}? Está vacío.'],
    comoMat: ['Como matricular e dar o acesso (passo a passo)', 'How to enroll and give access (step by step)', 'Cómo matricular y dar el acceso (paso a paso)'],
    g1: ['Crie a turma (uma vez só). Ex.: 5º ano A · Manhã.', 'Create the class (only once). E.g. "Grade 5 A · Morning".', 'Crea el grupo (una sola vez). Ej.: "5º A · Mañana".'],
    g2: ['Em ➕ Matricular, preencha o nome do estudante, a turma e, se quiser, o responsável com o WhatsApp.', 'In ➕ Enroll, fill in the student name, the class and, if you want, the guardian with WhatsApp.', 'En ➕ Matricular, completa el nombre del estudiante, el grupo y, si quieres, el responsable con WhatsApp.'],
    g3: ['Toque em "Matricular e gerar acesso": a plataforma cria o login e uma senha provisória e monta a mensagem pronta.', 'Tap “Enroll and create access”: the platform creates the login and a temporary password and writes the message.', 'Toca “Matricular y generar acceso”: la plataforma crea el usuario y una contraseña provisional y arma el mensaje.'],
    g4: ['Envie pelo 💬 WhatsApp (ou copie). O estudante entra no Ambiente Virtual do Estudante e, no 1º acesso, cria a própria senha.', 'Send it via 💬 WhatsApp (or copy). The student enters the Student Virtual Environment and creates their own password on first sign-in.', 'Envíalo por 💬 WhatsApp (o cópialo). El estudiante entra al Entorno Virtual del Estudiante y, en el 1er acceso, crea su contraseña.'],
    g5: ['Esqueceu a senha? Em 👥 Estudantes, toque em 🔑 Nova senha: a escola gera outra provisória e envia de novo.', 'Forgot the password? In 👥 Students, tap 🔑 New password: the school creates another temporary one and sends it again.', '¿Olvidó la contraseña? En 👥 Estudiantes, toca 🔑 Nueva contraseña: la escuela genera otra provisional y la envía de nuevo.'],
    g6: ['Precisa corrigir? Em 👥 Estudantes use ✏️ Editar (nome e login), 🔁 Turma ou 📚 Cursos. Em 🏫 Turmas e cursos use ✏️ Renomear.', 'Need to fix something? In 👥 Students use ✏️ Edit (name and login), 🔁 Class or 📚 Courses. In 🏫 Classes and courses use ✏️ Rename.', '¿Hay que corregir? En 👥 Estudiantes usa ✏️ Editar (nombre y usuario), 🔁 Grupo o 📚 Cursos. En 🏫 Grupos y cursos usa ✏️ Renombrar.'],
    passo1: ['Primeiro passo: criar a turma', 'First step: create the class', 'Primer paso: crear el grupo'], turmaPadrao1: ['Turma 1', 'Class 1', 'Grupo 1'], criarSeguir: ['Criar turma e seguir', 'Create class and continue', 'Crear grupo y seguir'],
    conversas: ['Conversas', 'Messages', 'Conversaciones'],
    secLead: ['Matrículas, responsáveis, cursos de cada turma e de cada estudante, e o link de inscrição da escola.', 'Enrollments, guardians, courses per class and per student, and the school sign-up link.', 'Matrículas, responsables, cursos de cada grupo y de cada estudiante, y el enlace de inscripción de la escuela.'],
    abaMat: ['➕ Matricular', '➕ Enroll', '➕ Matricular'], abaEst: ['👥 Estudantes', '👥 Students', '👥 Estudiantes'], abaIns: ['📝 Inscrições', '📝 Sign-ups', '📝 Inscripciones'], abaTur: ['🏫 Turmas e cursos', '🏫 Classes and courses', '🏫 Grupos y cursos'],
    nomeEst: ['Nome do estudante', 'Student name', 'Nombre del estudiante'], turma: ['Turma', 'Class', 'Grupo'], cursos: ['Cursos liberados para ele', 'Courses enabled for this student', 'Cursos habilitados para él'],
    cursosDica: ['Já vêm marcados os cursos da turma. Desmarque ou marque para este estudante.', 'The class courses come pre-checked. Check or uncheck for this student.', 'Ya vienen marcados los cursos del grupo. Marca o desmarca para este estudiante.'],
    resp: ['Responsável (pai, mãe ou tutor)', 'Guardian (parent or tutor)', 'Responsable (padre, madre o tutor)'], respNome: ['Nome do responsável', 'Guardian name', 'Nombre del responsable'], tel: ['WhatsApp / telefone', 'WhatsApp / phone', 'WhatsApp / teléfono'], email: ['E-mail', 'Email', 'Correo'],
    acessoResp: ['Criar acesso do responsável (acompanha o boletim, recebe avisos e conversa com a escola)', 'Create guardian access (follows the report card, gets notices and talks to the school)', 'Crear acceso del responsable (sigue el boletín, recibe avisos y conversa con la escuela)'],
    matricular: ['Matricular e gerar acesso', 'Enroll and create access', 'Matricular y generar acceso'],
    novaTurma: ['+ Nova turma', '+ New class', '+ Nuevo grupo'], nomeTurma: ['Nome da turma', 'Class name', 'Nombre del grupo'], semTurma: ['Crie a primeira turma para matricular.', 'Create the first class to enroll students.', 'Crea el primer grupo para matricular.'],
    buscar: ['Buscar por nome, usuário ou turma', 'Search by name, username or class', 'Buscar por nombre, usuario o grupo'], nenhumEst: ['Nenhum estudante ainda.', 'No students yet.', 'Ningún estudiante todavía.'],
    novaSenha: ['🔑 Nova senha', '🔑 New password', '🔑 Nueva contraseña'], cursosBt: ['📚 Cursos', '📚 Courses', '📚 Cursos'], trocarTurma: ['🔁 Turma', '🔁 Class', '🔁 Grupo'], respBt: ['👪 Responsável', '👪 Guardian', '👪 Responsable'], conversar: ['💬 Conversar', '💬 Message', '💬 Conversar'],
    semResp: ['sem responsável', 'no guardian', 'sin responsable'], trocaPend: ['1º acesso pendente', 'first sign-in pending', '1er acceso pendiente'],
    linkTit: ['Link de inscrição da escola', 'School sign-up link', 'Enlace de inscripción de la escuela'],
    linkLead: ['Envie para as famílias. O pedido chega aqui e só vira matrícula quando a secretaria aprovar.', 'Send it to families. Requests arrive here and only become enrollments when the front office approves.', 'Envíalo a las familias. El pedido llega aquí y solo se vuelve matrícula cuando la secretaría lo aprueba.'],
    ligado: ['Link ligado', 'Link on', 'Enlace activo'], desligado: ['Link desligado', 'Link off', 'Enlace inactivo'], ligar: ['Ligar link', 'Turn link on', 'Activar enlace'], desligar: ['Desligar link', 'Turn link off', 'Desactivar enlace'],
    turmaPadrao: ['Turma sugerida', 'Suggested class', 'Grupo sugerido'], qualquer: ['A secretaria escolhe', 'Front office chooses', 'La secretaría elige'], copiar: ['📋 Copiar', '📋 Copy', '📋 Copiar'], novoLink: ['↺ Novo link', '↺ New link', '↺ Nuevo enlace'],
    pendentes: ['Aguardando aprovação', 'Waiting for approval', 'Esperando aprobación'], semPend: ['Nenhum pedido aguardando.', 'No pending requests.', 'Ningún pedido pendiente.'], historico: ['Já decididos', 'Already decided', 'Ya decididos'],
    aprovar: ['✅ Aprovar', '✅ Approve', '✅ Aprobar'], recusar: ['Recusar', 'Decline', 'Rechazar'], idade: ['Idade', 'Age', 'Edad'], obs: ['Observação', 'Note', 'Observación'], aprovada: ['aprovada', 'approved', 'aprobada'], recusada: ['recusada', 'declined', 'rechazada'],
    recusarQ: ['Recusar o pedido de {n}? A família não recebe aviso automático.', 'Decline the request from {n}? The family is not notified automatically.', '¿Rechazar el pedido de {n}? La familia no recibe aviso automático.'],
    profs: ['Professores da turma', 'Class teachers', 'Profesores del grupo'], profsDica: ['Professor vê só as turmas em que está. Turma sem professor marcado fica visível para toda a equipe.', 'Teachers only see their own classes. A class with no teacher selected is visible to the whole team.', 'El profesor ve solo sus grupos. Un grupo sin profesor marcado es visible para todo el equipo.'],
    cursosTurma: ['Cursos da turma', 'Class courses', 'Cursos del grupo'], salvar: ['Salvar', 'Save', 'Guardar'], salvo: ['Salvo!', 'Saved!', '¡Guardado!'], alunos: ['estudantes', 'students', 'estudiantes'], semProf: ['Nenhum professor cadastrado na equipe.', 'No teachers in the team yet.', 'Ningún profesor en el equipo.'],
    acessoPronto: ['Acesso pronto para enviar', 'Access ready to send', 'Acceso listo para enviar'], paraAluno: ['Para o estudante', 'For the student', 'Para el estudiante'], paraResp: ['Para o responsável', 'For the guardian', 'Para el responsable'],
    whats: ['💬 WhatsApp', '💬 WhatsApp', '💬 WhatsApp'], copiarMsg: ['📋 Copiar mensagem', '📋 Copy message', '📋 Copiar mensaje'], pronto: ['Pronto', 'Done', 'Listo'], copiado: ['Copiado!', 'Copied!', '¡Copiado!'],
    msgAluno: ['Olá, {nome}! Sua matrícula na {escola} está pronta na plataforma Evolution America.\n\n🎓 Ambiente Virtual do Estudante: {link}\n👤 Usuário: {u}\n🔑 Senha provisória: {s}\n\nNo 1º acesso você cria a sua própria senha. Se esquecer, a escola gera uma nova. Bons estudos! 🚀', 'Hi, {nome}! Your enrollment at {escola} is ready on the Evolution America platform.\n\n🎓 Student Virtual Environment: {link}\n👤 Username: {u}\n🔑 Temporary password: {s}\n\nOn your first sign-in you create your own password. If you forget it, the school creates a new one. Enjoy learning! 🚀', '¡Hola, {nome}! Tu matrícula en {escola} está lista en la plataforma Evolution America.\n\n🎓 Entorno Virtual del Estudiante: {link}\n👤 Usuario: {u}\n🔑 Contraseña provisional: {s}\n\nEn el 1er acceso creas tu propia contraseña. Si la olvidas, la escuela genera una nueva. ¡Buenos estudios! 🚀'],
    msgResp: ['Olá, {nome}! Este é o seu acesso de responsável por {aluno} na {escola} (plataforma Evolution America).\n\n🎓 Entrada do responsável, no Ambiente Virtual do Estudante: {link}\n👤 Usuário: {u}\n🔑 Senha provisória: {s}\n\nLá você acompanha o boletim, recebe os avisos da turma e conversa com a escola. No 1º acesso você cria a sua senha.', 'Hi, {nome}! This is your guardian access for {aluno} at {escola} (Evolution America platform).\n\n🎓 Guardian sign-in, in the Student Virtual Environment: {link}\n👤 Username: {u}\n🔑 Temporary password: {s}\n\nThere you follow the report card, get class notices and talk to the school. On your first sign-in you create your password.', '¡Hola, {nome}! Este es tu acceso de responsable de {aluno} en {escola} (plataforma Evolution America).\n\n🎓 Entrada del responsable, en el Entorno Virtual del Estudiante: {link}\n👤 Usuario: {u}\n🔑 Contraseña provisional: {s}\n\nAllí sigues el boletín, recibes los avisos del grupo y conversas con la escuela. En el 1er acceso creas tu contraseña.'],
    msgLink: ['Olá! Faça aqui o pedido de matrícula na {escola} (plataforma Evolution America): {link}', 'Hi! Request enrollment at {escola} here (Evolution America platform): {link}', '¡Hola! Haz aquí el pedido de matrícula en {escola} (plataforma Evolution America): {link}'],
    senhaQ: ['Gerar uma senha provisória nova para {n}? A anterior deixa de valer.', 'Create a new temporary password for {n}? The old one stops working.', '¿Generar una contraseña provisional nueva para {n}? La anterior deja de valer.'], gerar: ['Gerar', 'Create', 'Generar'],
    quem: ['De quem é a senha?', 'Whose password?', '¿De quién es la contraseña?'], doAluno: ['Do estudante', 'The student’s', 'Del estudiante'], doResp: ['Do responsável', 'The guardian’s', 'Del responsable'],
    respSalvar: ['Salvar responsável', 'Save guardian', 'Guardar responsable'], criarAcesso: ['Salvar e criar/gerar acesso do responsável', 'Save and create guardian access', 'Guardar y crear acceso del responsable'],
    // conversas
    convLead: ['Converse com estudantes, responsáveis, a equipe e a Evolution. Cada pessoa vê só as conversas dela.', 'Talk to students, guardians, the team and Evolution. Each person only sees their own conversations.', 'Conversa con estudiantes, responsables, el equipo y Evolution. Cada persona ve solo sus conversaciones.'],
    nova: ['+ Nova conversa', '+ New conversation', '+ Nueva conversación'], escrever: ['Escreva sua mensagem…', 'Write your message…', 'Escribe tu mensaje…'], enviar: ['Enviar', 'Send', 'Enviar'],
    escolha: ['Escolha uma conversa ao lado.', 'Choose a conversation.', 'Elige una conversación.'], vazio: ['Nenhuma mensagem ainda. Comece a conversa!', 'No messages yet. Start the conversation!', 'Ningún mensaje todavía. ¡Empieza la conversación!'],
    soLeitura: ['Avisos da turma: só a escola escreve aqui.', 'Class notices: only the school writes here.', 'Avisos del grupo: solo la escuela escribe aquí.'], voltar: ['← Conversas', '← Conversations', '← Conversaciones'],
    comAluno: ['Com um estudante', 'With a student', 'Con un estudiante'], comResp: ['Com um responsável', 'With a guardian', 'Con un responsable'], aviso: ['Aviso para uma turma', 'Notice to a class', 'Aviso para un grupo'], comEquipe: ['Equipe da escola', 'School team', 'Equipo de la escuela'], comEvo: ['Evolution America (suporte)', 'Evolution America (support)', 'Evolution America (soporte)'],
    quemConv: ['Com quem você quer conversar?', 'Who do you want to talk to?', '¿Con quién quieres conversar?'], tipoConv: ['Tipo', 'Type', 'Tipo'], pessoa: ['Pessoa ou turma', 'Person or class', 'Persona o grupo'], abrir: ['Abrir conversa', 'Open conversation', 'Abrir conversación'],
    ninguem: ['Ninguém disponível para esse tipo.', 'Nobody available for this type.', 'Nadie disponible para este tipo.'], hoje: ['hoje', 'today', 'hoy'], ontem: ['ontem', 'yesterday', 'ayer'],
    equipe: ['Equipe da escola', 'School team', 'Equipo de la escuela'], evolution: ['Evolution America (suporte)', 'Evolution America (support)', 'Evolution America (soporte)'],
    painelLead: ['Suporte às escolas. Você vê só este canal: as conversas da escola com estudantes e famílias ficam só com a escola.', 'School support. You only see this channel: the school’s conversations with students and families stay with the school.', 'Soporte a las escuelas. Ves solo este canal: las conversaciones de la escuela con estudiantes y familias quedan solo con la escuela.'],
    // responsável
    boletimDe: ['Boletim de {n}', '{n}’s report card', 'Boletín de {n}'], boletimResp: ['Notas, tentativas, medalhas e o caminho até o diploma. Dúvidas? Use Conversas para falar com a escola.', 'Grades, attempts, medals and the path to the diploma. Questions? Use Messages to talk to the school.', 'Notas, intentos, medallas y el camino al diploma. ¿Dudas? Usa Conversaciones para hablar con la escuela.'],
    areaResp: ['Área do responsável', 'Guardian area', 'Área del responsable'], respPor: ['Responsável por {n}', 'Guardian of {n}', 'Responsable de {n}'],
    // inscrição pública
    insTit: ['Pedido de matrícula', 'Enrollment request', 'Pedido de matrícula'], insLead: ['Preencha os dados abaixo. A escola confere e envia o acesso pelo contato informado.', 'Fill in the details below. The school reviews it and sends the access to the contact provided.', 'Completa los datos abajo. La escuela los revisa y envía el acceso al contacto informado.'],
    aceite: ['Concordo que a escola use estes dados só para a matrícula e o contato com a família.', 'I agree that the school uses this data only for enrollment and contact with the family.', 'Acepto que la escuela use estos datos solo para la matrícula y el contacto con la familia.'],
    enviarPedido: ['Enviar pedido', 'Send request', 'Enviar pedido'], insOk: ['Pedido enviado! A escola vai conferir e mandar o acesso pelo contato informado.', 'Request sent! The school will review it and send the access to the contact provided.', '¡Pedido enviado! La escuela lo revisará y enviará el acceso al contacto informado.'],
    insErro: ['Este link de inscrição não está ativo. Fale com a escola.', 'This sign-up link is not active. Contact the school.', 'Este enlace de inscripción no está activo. Habla con la escuela.'], fechar: ['Fechar', 'Close', 'Cerrar'], obrig: ['Preencha os campos obrigatórios.', 'Fill in the required fields.', 'Completa los campos obligatorios.'],
    turmaOpc: ['Turma (opcional)', 'Class (optional)', 'Grupo (opcional)'],
  };
  const I = { 'pt-BR': 0, en: 1, es: 2 }[L] || 0;
  const t = (k, v) => { let s = (D[k] || [k])[I] || D[k][0]; if (v) Object.keys(v).forEach((n) => { s = s.split('{' + n + '}').join(v[n]); }); return s; };
  const e = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const LINK = (typeof LINK_PLATAFORMA !== 'undefined' ? LINK_PLATAFORMA : 'https://evolution-america.up.railway.app').replace(/\/$/, '');
  const erro = (err) => showToast('⚠️ ' + ((err && err.message) || T('Não foi possível salvar.')));
  const quando = (iso) => {
    if (!iso) return ''; const d = new Date(iso), h = new Date(), on = new Date(Date.now() - 864e5);
    const hora = d.toLocaleTimeString(L, { hour: '2-digit', minute: '2-digit' });
    if (d.toDateString() === h.toDateString()) return hora;
    if (d.toDateString() === on.toDateString()) return t('ontem') + ' ' + hora;
    return d.toLocaleDateString(L, { day: '2-digit', month: '2-digit' }) + ' ' + hora;
  };

  /* ---------- mensagem de acesso (WhatsApp direto para o número, se houver) ---------- */
  function janelaAcesso(itens) {
    const fundo = document.createElement('div');
    fundo.className = 'modal-overlay active ea-janela'; fundo.setAttribute('data-notr', '');
    fundo.innerHTML = `<div class="modal-card ea-form-card" role="dialog" aria-modal="true"><div class="modal-icon">📨</div><h2 style="margin-bottom:10px;">${e(t('acessoPronto'))}</h2>
      ${itens.map((it, i) => { const num = String(it.telefone || '').replace(/\D/g, ''); return `<div class="es-acesso"><b>${e(it.titulo)}</b><textarea class="ea-msg" rows="8" readonly>${e(it.msg)}</textarea>
        <div class="ea-janela-bt" style="margin-top:8px;"><button type="button" class="btn-ghost" data-c="${i}">${e(t('copiarMsg'))}</button><a class="btn-primary ea-bt-link" target="_blank" rel="noopener" href="https://wa.me/${num.length >= 10 ? num : ''}?text=${encodeURIComponent(it.msg)}">${e(t('whats'))}</a></div></div>`; }).join('')}
      <div class="ea-janela-bt"><button type="button" class="btn-ghost" data-a="ok">${e(t('pronto'))}</button></div></div>`;
    fundo.querySelector('[data-a="ok"]').onclick = () => fundo.remove();
    fundo.querySelectorAll('[data-c]').forEach((b) => { b.onclick = async () => { const m = itens[+b.dataset.c].msg; try { await navigator.clipboard.writeText(m); } catch (_) { const ta = b.closest('.es-acesso').querySelector('textarea'); ta.select(); try { document.execCommand('copy'); } catch (__) {} } showToast('📋 ' + t('copiado')); }; });
    document.body.appendChild(fundo);
  }
  const linkAluno = (slug) => LINK + '/?entrar=aluno' + (slug ? '&escola=' + encodeURIComponent(slug) : '');
  function mostraAcessos(r, aluno, escola, slug) {
    const itens = [];
    if (r.acesso) itens.push({ titulo: t('paraAluno') + ' · ' + aluno.nome, msg: t('msgAluno', { nome: aluno.nome.split(' ')[0], escola, link: linkAluno(slug), u: r.acesso.usuario, s: r.acesso.senha }) });
    if (r.acessoResp) { const rp = aluno.resp || r.contato || {}; itens.push({ titulo: t('paraResp') + ' · ' + (rp.nome || ''), telefone: rp.telefone, msg: t('msgResp', { nome: (rp.nome || '').split(' ')[0], aluno: aluno.nome, escola, link: linkAluno(slug), u: r.acessoResp.usuario, s: r.acessoResp.senha }) }); }
    if (itens.length) janelaAcesso(itens);
  }

  /* =====================================================================
     SECRETARIA
     ===================================================================== */
  let SEC = null, ABA = 'mat', BUSCA = '';
  async function carregaSec() { SEC = await apiFetch('/secretaria'); return SEC; }
  window.goToSecretaria = async function (aba) {
    document.querySelectorAll('#app-shell .sb-item').forEach((i) => i.classList.remove('active'));
    const b = document.querySelector('#app-shell .sb-item[data-nav="secretaria"]'); if (b) b.classList.add('active');
    showView('view-secretaria'); setBreadcrumb([{ label: t('secretaria') }]);
    if (aba) ABA = aba;
    const v = document.getElementById('view-secretaria'); v.setAttribute('data-notr', '');
    if (!SEC) v.innerHTML = '<div class="tlt-carregando">⏳</div>';
    try { await carregaSec(); } catch (err) { v.innerHTML = ''; return erro(err); }
    desenhaSec();
  };
  function desenhaSec() {
    const v = document.getElementById('view-secretaria'), s = SEC;
    const abas = [['mat', t('abaMat')], ['est', t('abaEst') + ` <span class="es-n">${s.estudantes.length}</span>`], ['ins', t('abaIns') + (s.pendentes ? ` <span class="es-n alerta">${s.pendentes}</span>` : '')], ['tur', t('abaTur')]];
    v.innerHTML = `<div class="es-cab"><div class="tag">🗂️ ${e(s.escola.nome)}</div><h1>${e(t('secretaria'))}</h1><p>${e(t('secLead'))}</p></div>
      <div class="es-abas" role="tablist">${abas.map(([k, r]) => `<button type="button" role="tab" class="${ABA === k ? 'on' : ''}" data-aba="${k}">${r}</button>`).join('')}</div>
      <div id="es-corpo"></div>`;
    v.querySelectorAll('[data-aba]').forEach((b) => { b.onclick = () => { ABA = b.dataset.aba; desenhaSec(); }; });
    ({ mat: abaMat, est: abaEst, ins: abaIns, tur: abaTur })[ABA]();
  }
  const optsTurma = (sel, vazio) => (vazio ? `<option value="">${e(vazio)}</option>` : '') + SEC.turmas.map((k) => `<option value="${k.id}" ${String(k.id) === String(sel) ? 'selected' : ''}>${e(k.nome)} (${k.alunos})</option>`).join('');
  const checksCursos = (marcados, nome) => `<div class="ea-checks es-cursos">${SEC.cursos.map((c) => `<label class="ea-check"><input type="checkbox" name="${nome}" value="${c.id}" ${marcados.includes(c.id) ? 'checked' : ''}> <span>${e(c.nome)}</span></label>`).join('')}</div>`;
  async function novaTurma() {
    const r = await eaForm({ titulo: t('novaTurma').replace('+ ', ''), icone: '🏫', campos: [{ id: 'nome', rotulo: t('nomeTurma'), obrigatorio: true, placeholder: 'Ex: 5º ano A · Manhã' }], ok: t('salvar') });
    if (!r) return null;
    try { const x = await apiFetch('/secretaria/turmas', { method: 'POST', body: JSON.stringify({ nome: r.nome }) }); await carregaSec(); return x.turma; } catch (err) { erro(err); return null; }
  }
  // passo a passo curto, sempre à vista na hora de matricular
  function guia() {
    return `<details class="es-card es-guia" ${SEC.estudantes.length ? '' : 'open'}><summary>📘 ${e(t('comoMat'))}</summary><ol>
      <li>${e(t('g1'))}</li><li>${e(t('g2'))}</li><li>${e(t('g3'))}</li><li>${e(t('g4'))}</li><li>${e(t('g5'))}</li><li>${e(t('g6'))}</li></ol></details>`;
  }
  function abaMat() {
    const c = document.getElementById('es-corpo');
    if (!SEC.turmas.length) {
      c.innerHTML = guia() + `<form class="es-card es-form" data-a="t1"><h3 style="margin:0 0 6px;">1️⃣ ${e(t('passo1'))}</h3><p class="ea-dica" style="margin:0 0 10px;">${e(t('semTurma'))}</p>
        <div class="es-linha"><div class="field"><label>${e(t('nomeTurma'))} *</label><input name="nome" maxlength="100" value="${e(t('turmaPadrao1'))}"></div><button type="submit" class="btn-primary">${e(t('criarSeguir'))}</button></div></form>`;
      c.querySelector('[data-a="t1"]').onsubmit = async (ev) => { ev.preventDefault(); const n = ev.target.nome.value.trim(); if (!n) return; try { await apiFetch('/secretaria/turmas', { method: 'POST', body: JSON.stringify({ nome: n }) }); await carregaSec(); desenhaSec(); showToast('✅ ' + n); } catch (err) { erro(err); } };
      return;
    }
    const t0 = SEC.turmas[0];
    c.innerHTML = guia() + `<form class="es-card es-form" autocomplete="off">
      <div class="field"><label>${e(t('nomeEst'))} *</label><input name="nome" maxlength="120" required></div>
      <div class="es-linha"><div class="field"><label>${e(t('turma'))} *</label><select name="turma">${optsTurma(t0.id)}</select></div><button type="button" class="btn-ghost mini" data-a="nt">${e(t('novaTurma'))}</button></div>
      <div class="field"><label>${e(t('cursos'))}</label>${checksCursos(t0.cursos, 'curso')}<div class="ea-dica">${e(t('cursosDica'))}</div></div>
      <fieldset class="es-resp"><legend>👪 ${e(t('resp'))}</legend>
        <div class="field"><label>${e(t('respNome'))}</label><input name="rnome" maxlength="120"></div>
        <div class="es-linha"><div class="field"><label>${e(t('tel'))}</label><input name="rtel" inputmode="tel" maxlength="30" placeholder="+1 407 555 0101"></div><div class="field"><label>${e(t('email'))}</label><input name="remail" type="email" maxlength="120"></div></div>
        <label class="ea-check"><input type="checkbox" name="racesso" checked> <span>${e(t('acessoResp'))}</span></label>
      </fieldset>
      <button type="submit" class="btn-primary es-grande">${e(t('matricular'))}</button></form>`;
    const f = c.querySelector('form');
    f.turma.onchange = () => { const k = SEC.turmas.find((x) => String(x.id) === f.turma.value); f.querySelectorAll('[name="curso"]').forEach((i) => { i.checked = k.cursos.includes(i.value); }); };
    c.querySelector('[data-a="nt"]').onclick = async () => { const k = await novaTurma(); if (k) { abaMat(); const ff = document.querySelector('#es-corpo form'); ff.turma.value = k.id; ff.turma.onchange(); } };
    f.onsubmit = async (ev) => {
      ev.preventDefault();
      const nome = f.nome.value.trim(); if (!nome) { f.nome.focus(); return showToast('⚠️ ' + t('obrig')); }
      const rnome = f.rnome.value.trim();
      const corpo = { nome, turmaId: +f.turma.value, cursos: [...f.querySelectorAll('[name="curso"]:checked')].map((i) => i.value), lang: L,
        resp: rnome ? { nome: rnome, telefone: f.rtel.value.trim(), email: f.remail.value.trim() } : null, acessoResp: !!rnome && f.racesso.checked };
      const bt = f.querySelector('[type="submit"]'); bt.disabled = true;
      try {
        const r = await apiFetch('/secretaria/matriculas', { method: 'POST', body: JSON.stringify(corpo) });
        showToast('✅ ' + r.estudante.nome); await carregaSec(); f.reset(); f.turma.onchange();
        mostraAcessos(r, r.estudante, SEC.escola.nome, SEC.escola.slug);
      } catch (err) { erro(err); } finally { bt.disabled = false; }
    };
  }
  function abaEst() {
    const c = document.getElementById('es-corpo');
    const q = BUSCA.toLowerCase();
    const lista = SEC.estudantes.filter((x) => !q || (x.nome + ' ' + x.usuario + ' ' + x.turma).toLowerCase().includes(q));
    const nomeC = (id) => (SEC.cursos.find((c2) => c2.id === id) || {}).nome || id;
    c.innerHTML = `<div class="es-busca"><input type="search" placeholder="🔎 ${e(t('buscar'))}" value="${e(BUSCA)}"></div>
      <div class="es-lista">${lista.map((x) => `<div class="es-est" data-id="${x.id}">
        <div class="es-est-tx"><b>${e(x.nome)}</b><small>👤 ${e(x.usuario)} · 🏫 ${e(x.turma)}${x.precisaTrocarSenha ? ` · <span class="es-pend">${e(t('trocaPend'))}</span>` : ''}</small>
          <div class="es-chips">${x.cursos.map((m) => `<span class="${x.individual[m] === true ? 'ind' : ''}">${e(nomeC(m))}</span>`).join('') || '—'}</div>
          <small>👪 ${x.resp ? e(x.resp.nome) + (x.resp.telefone ? ' · ' + e(x.resp.telefone) : '') + (x.resp.usuario ? ' · 🔐 ' + e(x.resp.usuario) : '') : e(t('semResp'))}</small></div>
        <div class="es-est-bt"><button type="button" class="btn-ghost mini" data-a="editar">${e(t('editar'))}</button><button type="button" class="btn-ghost mini" data-a="senha">${e(t('novaSenha'))}</button><button type="button" class="btn-ghost mini" data-a="cursos">${e(t('cursosBt'))}</button><button type="button" class="btn-ghost mini" data-a="turma">${e(t('trocarTurma'))}</button><button type="button" class="btn-ghost mini" data-a="resp">${e(t('respBt'))}</button><button type="button" class="btn-primary mini" data-a="conv">${e(t('conversar'))}</button><button type="button" class="btn-ghost mini es-perigo" data-a="del">${e(t('cancelarMat'))}</button></div>
      </div>`).join('') || `<p class="ea-dica">${e(t('nenhumEst'))}</p>`}</div>`;
    const inp = c.querySelector('input[type="search"]');
    inp.oninput = () => { BUSCA = inp.value; clearTimeout(inp._t); inp._t = setTimeout(() => { abaEst(); const n = document.querySelector('#es-corpo input[type="search"]'); n.focus(); n.setSelectionRange(n.value.length, n.value.length); }, 250); };
    c.querySelectorAll('.es-est').forEach((row) => {
      const x = SEC.estudantes.find((y) => y.id === +row.dataset.id);
      row.querySelector('[data-a="editar"]').onclick = () => editarAluno(x);
      row.querySelector('[data-a="del"]').onclick = () => cancelarAluno(x);
      row.querySelector('[data-a="senha"]').onclick = () => novaSenha(x);
      row.querySelector('[data-a="cursos"]').onclick = () => cursosAluno(x);
      row.querySelector('[data-a="turma"]').onclick = () => turmaAluno(x);
      row.querySelector('[data-a="resp"]').onclick = () => respAluno(x);
      row.querySelector('[data-a="conv"]').onclick = () => window.goToConversas('aluno:' + x.id);
    });
  }
  async function editarAluno(x) {
    const r = await eaForm({ titulo: t('editar').replace('✏️ ', ''), icone: '✏️', texto: t('editarDica'), campos: [
      { id: 'nome', rotulo: t('nomeEst'), obrigatorio: true, valor: x.nome, max: 120 },
      { id: 'usuario', rotulo: t('loginEst'), obrigatorio: true, valor: x.usuario, login: true, max: 40 }], ok: t('salvar') });
    if (!r) return;
    try { await apiFetch('/secretaria/estudantes/' + x.id, { method: 'PUT', body: JSON.stringify({ nome: r.nome, usuario: r.usuario }) }); showToast('✅ ' + t('salvo')); await carregaSec(); desenhaSec(); } catch (err) { erro(err); }
  }
  async function cancelarAluno(x) {
    if (!(await eaConfirma(t('cancelarQ', { n: x.nome }), t('cancelarMat'), true))) return;
    try { await apiFetch('/secretaria/estudantes/' + x.id, { method: 'DELETE' }); showToast('🗑 ' + x.nome); await carregaSec(); desenhaSec(); } catch (err) { erro(err); }
  }
  async function novaSenha(x) {
    const campos = x.resp ? [{ id: 'quem', rotulo: t('quem'), tipo: 'select', valor: 'aluno', opcoes: [{ v: 'aluno', t: t('doAluno') + ' · ' + x.nome }, { v: 'resp', t: t('doResp') + ' · ' + x.resp.nome }] }] : [];
    const r = await eaForm({ titulo: t('novaSenha').replace('🔑 ', ''), icone: '🔑', texto: t('senhaQ', { n: x.nome }), campos, ok: t('gerar') });
    if (!r) return;
    try {
      const quem = r.quem || 'aluno';
      const a = await apiFetch(`/secretaria/estudantes/${x.id}/nova-senha`, { method: 'POST', body: JSON.stringify({ quem }) });
      await carregaSec(); desenhaSec();
      mostraAcessos(quem === 'resp' ? { acessoResp: a.acesso } : { acesso: a.acesso }, x, SEC.escola.nome, SEC.escola.slug);
    } catch (err) { erro(err); }
  }
  async function cursosAluno(x) {
    const r = await eaForm({ titulo: t('cursos'), icone: '📚', texto: x.nome + ' · ' + x.turma, campos: [{ id: 'c', rotulo: t('cursos'), tipo: 'checks', opcoes: SEC.cursos.map((c) => ({ v: c.id, t: c.nome + (x.cursosTurma.includes(c.id) ? ' · ' + t('turma').toLowerCase() : ''), on: x.cursos.includes(c.id) })), dica: t('cursosDica') }], ok: t('salvar') });
    if (!r) return;
    try { await apiFetch(`/secretaria/estudantes/${x.id}/cursos`, { method: 'PUT', body: JSON.stringify({ cursos: r.c }) }); showToast('✅ ' + t('salvo')); await carregaSec(); desenhaSec(); } catch (err) { erro(err); }
  }
  async function turmaAluno(x) {
    const r = await eaForm({ titulo: t('trocarTurma').replace('🔁 ', ''), icone: '🔁', texto: x.nome, campos: [{ id: 'k', rotulo: t('turma'), tipo: 'select', valor: String(x.turmaId), opcoes: SEC.turmas.map((k) => ({ v: String(k.id), t: k.nome })) }], ok: t('salvar') });
    if (!r) return;
    try { await apiFetch(`/secretaria/estudantes/${x.id}/turma`, { method: 'PUT', body: JSON.stringify({ turmaId: +r.k }) }); showToast('✅ ' + t('salvo')); await carregaSec(); desenhaSec(); } catch (err) { erro(err); }
  }
  async function respAluno(x) {
    const rp = x.resp || {};
    const r = await eaForm({ titulo: t('resp'), icone: '👪', texto: x.nome, campos: [
      { id: 'nome', rotulo: t('respNome'), obrigatorio: true, valor: rp.nome || '' }, { id: 'tel', rotulo: t('tel'), valor: rp.telefone || '' }, { id: 'email', rotulo: t('email'), valor: rp.email || '' },
      { id: 'ac', rotulo: '', tipo: 'checks', opcoes: [{ v: 'sim', t: t('acessoResp'), on: !rp.usuario }] }], ok: t('respSalvar') });
    if (!r) return;
    try {
      await apiFetch(`/secretaria/estudantes/${x.id}/responsavel`, { method: 'PUT', body: JSON.stringify({ nome: r.nome, telefone: r.tel, email: r.email }) });
      await carregaSec();
      const atual = SEC.estudantes.find((y) => y.id === x.id);
      if ((r.ac || []).includes('sim')) { const a = await apiFetch(`/secretaria/estudantes/${x.id}/nova-senha`, { method: 'POST', body: JSON.stringify({ quem: 'resp' }) }); await carregaSec(); mostraAcessos({ acessoResp: a.acesso }, atual, SEC.escola.nome, SEC.escola.slug); }
      else showToast('✅ ' + t('salvo'));
      desenhaSec();
    } catch (err) { erro(err); }
  }
  async function abaIns() {
    const c = document.getElementById('es-corpo');
    let ins = [];
    try { ins = (await apiFetch('/secretaria/inscricoes')).inscricoes; } catch (err) { erro(err); }
    const cfg = SEC.inscricao, link = cfg.codigo ? LINK + '/?inscricao=' + cfg.codigo : '';
    const pend = ins.filter((i) => i.status === 'pendente'), feitos = ins.filter((i) => i.status !== 'pendente').slice(0, 30);
    c.innerHTML = `<div class="es-card es-link"><h3>🔗 ${e(t('linkTit'))} <span class="ea-badge ${cfg.ativo ? 'verde' : 'cinza'}">${e(cfg.ativo ? t('ligado') : t('desligado'))}</span></h3><p class="ea-dica">${e(t('linkLead'))}</p>
        ${cfg.ativo && link ? `<div class="es-linkbox" data-notr>${e(link)}</div>` : ''}
        <div class="es-linha"><div class="field"><label>${e(t('turmaPadrao'))}</label><select data-a="tp">${optsTurma(cfg.turmaId, t('qualquer'))}</select></div></div>
        <div class="ea-janela-bt" style="justify-content:flex-start;flex-wrap:wrap;">
          <button type="button" class="${cfg.ativo ? 'btn-ghost' : 'btn-primary'}" data-a="on">${e(cfg.ativo ? t('desligar') : t('ligar'))}</button>
          ${cfg.ativo && link ? `<button type="button" class="btn-ghost" data-a="cp">${e(t('copiar'))}</button><a class="btn-primary ea-bt-link" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(t('msgLink', { escola: SEC.escola.nome, link }))}">${e(t('whats'))}</a><button type="button" class="btn-ghost" data-a="novo">${e(t('novoLink'))}</button>` : ''}
        </div></div>
      <h3 class="es-sub">⏳ ${e(t('pendentes'))} (${pend.length})</h3>
      <div class="es-lista">${pend.map((i) => `<div class="es-est" data-id="${i.id}"><div class="es-est-tx"><b>${e(i.nome)}</b><small>${i.idade ? e(t('idade')) + ': ' + i.idade + ' · ' : ''}${e(quando(i.criadoEm))}${i.turmaId ? ' · 🏫 ' + e((SEC.turmas.find((k) => k.id === i.turmaId) || {}).nome || '') : ''}</small>
          <small>👪 ${e(i.resp.nome)}${i.resp.telefone ? ' · 📞 ' + e(i.resp.telefone) : ''}${i.resp.email ? ' · ✉️ ' + e(i.resp.email) : ''}</small>${i.obs ? `<small>📝 ${e(i.obs)}</small>` : ''}</div>
          <div class="es-est-bt"><button type="button" class="btn-primary mini" data-a="ap">${e(t('aprovar'))}</button><button type="button" class="btn-ghost mini" data-a="rc">${e(t('recusar'))}</button></div></div>`).join('') || `<p class="ea-dica">${e(t('semPend'))}</p>`}</div>
      ${feitos.length ? `<details class="es-hist"><summary>${e(t('historico'))} (${feitos.length})</summary>${feitos.map((i) => `<div class="es-hist-l">${i.status === 'aprovada' ? '✅' : '✖️'} ${e(i.nome)} · ${e(t(i.status))} · ${e(quando(i.decididoEm))}</div>`).join('')}</details>` : ''}`;
    const salvaCfg = async (corpo) => { try { const r = await apiFetch('/secretaria/inscricao', { method: 'PUT', body: JSON.stringify(corpo) }); SEC.inscricao = r.inscricao; abaIns(); } catch (err) { erro(err); } };
    c.querySelector('[data-a="on"]').onclick = () => salvaCfg({ ativo: !cfg.ativo });
    c.querySelector('[data-a="tp"]').onchange = (ev) => salvaCfg({ turmaId: ev.target.value ? +ev.target.value : null });
    const cp = c.querySelector('[data-a="cp"]'); if (cp) cp.onclick = async () => { try { await navigator.clipboard.writeText(link); } catch (_) {} showToast('📋 ' + t('copiado')); };
    const nv = c.querySelector('[data-a="novo"]'); if (nv) nv.onclick = () => salvaCfg({ novoCodigo: true });
    c.querySelectorAll('.es-est').forEach((row) => {
      const i = pend.find((y) => y.id === +row.dataset.id);
      row.querySelector('[data-a="ap"]').onclick = async () => {
        if (!SEC.turmas.length) { if (!(await novaTurma())) return; }
        const k0 = SEC.turmas.find((k) => k.id === i.turmaId) || SEC.turmas[0];
        const r = await eaForm({ titulo: t('aprovar').replace('✅ ', ''), icone: '✅', texto: i.nome + ' · 👪 ' + i.resp.nome, campos: [
          { id: 'k', rotulo: t('turma'), tipo: 'select', valor: String(k0.id), opcoes: SEC.turmas.map((k) => ({ v: String(k.id), t: k.nome })) },
          { id: 'c', rotulo: t('cursos'), tipo: 'checks', opcoes: SEC.cursos.map((c2) => ({ v: c2.id, t: c2.nome, on: k0.cursos.includes(c2.id) })) },
          { id: 'ac', rotulo: '', tipo: 'checks', opcoes: [{ v: 'sim', t: t('acessoResp'), on: true }] }], ok: t('matricular') });
        if (!r) return;
        try {
          const a = await apiFetch(`/secretaria/inscricoes/${i.id}/aprovar`, { method: 'POST', body: JSON.stringify({ turmaId: +r.k, cursos: r.c, acessoResp: (r.ac || []).includes('sim') }) });
          await carregaSec(); desenhaSec(); mostraAcessos(a, { nome: a.estudante.nome, resp: a.contato }, SEC.escola.nome, SEC.escola.slug);
        } catch (err) { erro(err); }
      };
      row.querySelector('[data-a="rc"]').onclick = async () => {
        if (!(await eaConfirma(t('recusarQ', { n: i.nome }), t('recusar'), true))) return;
        try { await apiFetch(`/secretaria/inscricoes/${i.id}/recusar`, { method: 'POST' }); await carregaSec(); desenhaSec(); } catch (err) { erro(err); }
      };
    });
  }
  function abaTur() {
    const c = document.getElementById('es-corpo');
    c.innerHTML = `<button type="button" class="btn-primary" data-a="nt" style="margin-bottom:14px;">${e(t('novaTurma'))}</button>
      <div class="es-turmas">${SEC.turmas.map((k) => `<div class="es-card es-turma" data-id="${k.id}"><h3>🏫 ${e(k.nome)} <small>· ${k.alunos} ${e(t('alunos'))}</small></h3>
        <div class="field"><label>${e(t('cursosTurma'))}</label>${checksCursos(k.cursos, 'c' + k.id)}</div>
        <div class="field"><label>${e(t('profs'))}</label>${SEC.professores.length ? `<div class="ea-checks">${SEC.professores.map((p) => `<label class="ea-check"><input type="checkbox" name="p${k.id}" value="${p.id}" ${k.professores.includes(p.id) ? 'checked' : ''}> <span>${e(p.nome)}</span></label>`).join('')}</div>` : `<div class="ea-dica">${e(t('semProf'))}</div>`}<div class="ea-dica">${e(t('profsDica'))}</div></div>
        <div class="es-linha"><button type="button" class="btn-primary mini" data-a="sv">${e(t('salvar'))}</button><button type="button" class="btn-ghost mini" data-a="ren">${e(t('renomear'))}</button>${k.alunos ? '' : `<button type="button" class="btn-ghost mini es-perigo" data-a="exc">${e(t('excluirTurma'))}</button>`}</div></div>`).join('') || `<p class="ea-dica">${e(t('semTurma'))}</p>`}</div>`;
    c.querySelector('[data-a="nt"]').onclick = async () => { if (await novaTurma()) desenhaSec(); };
    c.querySelectorAll('.es-turma').forEach((box) => {
      const id = +box.dataset.id;
      const k = SEC.turmas.find((z) => z.id === id);
      box.querySelector('[data-a="ren"]').onclick = async () => {
        const r = await eaForm({ titulo: t('renomear').replace('✏️ ', ''), icone: '🏫', campos: [{ id: 'nome', rotulo: t('nomeTurma'), obrigatorio: true, valor: k.nome, max: 100 }], ok: t('salvar') });
        if (!r) return;
        try { await apiFetch('/secretaria/turmas/' + id, { method: 'PUT', body: JSON.stringify({ nome: r.nome }) }); showToast('✅ ' + t('salvo')); await carregaSec(); desenhaSec(); } catch (err) { erro(err); }
      };
      const ex = box.querySelector('[data-a="exc"]');
      if (ex) ex.onclick = async () => { if (!(await eaConfirma(t('excluirTurmaQ', { n: k.nome }), t('excluirTurma'), true))) return; try { await apiFetch('/secretaria/turmas/' + id, { method: 'DELETE' }); await carregaSec(); desenhaSec(); } catch (err) { erro(err); } };
      box.querySelector('[data-a="sv"]').onclick = async () => {
        const cursos = [...box.querySelectorAll(`[name="c${id}"]:checked`)].map((i) => i.value), professores = [...box.querySelectorAll(`[name="p${id}"]:checked`)].map((i) => +i.value);
        try { await apiFetch('/secretaria/turmas/' + id, { method: 'PUT', body: JSON.stringify({ cursos, professores }) }); showToast('✅ ' + t('salvo')); await carregaSec(); } catch (err) { erro(err); }
      };
    });
  }

  /* =====================================================================
     CONVERSAS no padrão do EVO CRM (escola, estudante/responsável e Painel)
     Abas: Abertas · ⏳ Aguardando solução · Minhas · Resolvidas · 📢 Turmas. Tudo registrado:
     respostas citadas, anexos (imagem/PDF) e cada pendência, resolução e reabertura.
     ===================================================================== */
  const CV = {
    abertas: ['Abertas', 'Open', 'Abiertas'], aguardando: ['⏳ Aguardando solução', '⏳ Waiting for solution', '⏳ Esperando solución'], minhas: ['Minhas', 'Mine', 'Mías'], resolvidas: ['Resolvidas', 'Resolved', 'Resueltas'], turmas: ['📢 Turmas', '📢 Classes', '📢 Grupos'],
    buscar: ['🔎 Buscar conversa', '🔎 Search conversation', '🔎 Buscar conversación'], nada: ['Nenhuma conversa nesta aba.', 'No conversations in this tab.', 'Ninguna conversación en esta pestaña.'],
    resolver: ['✓ Resolver', '✓ Resolve', '✓ Resolver'], pend: ['⏳ Pendência', '⏳ Pending', '⏳ Pendiente'], reabrir: ['↺ Reabrir', '↺ Reopen', '↺ Reabrir'],
    pendTit: ['O que está faltando?', 'What is missing?', '¿Qué falta?'], pendTx: ['A conversa vai para ⏳ Aguardando solução, com o seu nome e a hora. Quando o estudante ou a família escrever de novo, ela volta para Abertas sozinha.', 'The conversation goes to ⏳ Waiting for solution, with your name and the time. When the student or family writes again, it returns to Open by itself.', 'La conversación va a ⏳ Esperando solución, con tu nombre y la hora. Cuando el estudiante o la familia escriba de nuevo, vuelve sola a Abiertas.'],
    marcar: ['Marcar pendência', 'Mark as pending', 'Marcar pendiente'], motivoPh: ['Escreva o que falta…', 'Write what is missing…', 'Escribe lo que falta…'],
    semResp: ['⏰ sem resposta há {m}', '⏰ no reply for {m}', '⏰ sin respuesta hace {m}'], pendPor: ['⏳ {motivo} · {por} · {quando}', '⏳ {motivo} · {por} · {quando}', '⏳ {motivo} · {por} · {quando}'], resolvidaPor: ['✓ Resolvida por {por} · {quando}', '✓ Resolved by {por} · {quando}', '✓ Resuelta por {por} · {quando}'],
    responder: ['↩ Responder', '↩ Reply', '↩ Responder'], respondendo: ['Respondendo a {n}', 'Replying to {n}', 'Respondiendo a {n}'], anexar: ['📎 Anexar imagem ou PDF', '📎 Attach image or PDF', '📎 Adjuntar imagen o PDF'],
    abrirArq: ['Abrir arquivo', 'Open file', 'Abrir archivo'], arqGrande: ['Arquivo muito grande. Use até 4 MB.', 'File too large. Use up to 4 MB.', 'Archivo muy grande. Usa hasta 4 MB.'], arqTipo: ['Envie imagem (JPG, PNG, WEBP) ou PDF.', 'Send an image (JPG, PNG, WEBP) or PDF.', 'Envía imagen (JPG, PNG, WEBP) o PDF.'],
    min: ['{n} min', '{n} min', '{n} min'], h: ['{n} h', '{n} h', '{n} h'], historico: ['Tudo nesta conversa fica registrado.', 'Everything in this conversation is recorded.', 'Todo en esta conversación queda registrado.'],
  };
  const cv = (k, v) => { let s2 = CV[k][I] || CV[k][0]; if (v) Object.keys(v).forEach((n) => { s2 = s2.split('{' + n + '}').join(v[n]); }); return s2; };
  const tempo = (m) => (m < 60 ? cv('min', { n: m }) : cv('h', { n: Math.floor(m / 60) }));
  function api(modo) {
    const enc = encodeURIComponent;
    if (modo === 'painel') return { base: '/owner/conversas/', lista: () => apiFetch('/owner/conversas'), abre: (k, d) => apiFetch('/owner/conversas/' + k + (d ? '?depois=' + d : '')), envia: (k, b) => apiFetch('/owner/conversas/' + k, { method: 'POST', body: JSON.stringify(b) }), status: (k, b) => apiFetch('/owner/conversas/' + k + '/status', { method: 'POST', body: JSON.stringify(b) }), chave: (c) => String(c.schoolId) };
    if (modo === 'aluno') return { base: '/students/conversas/', lista: () => apiFetch('/students/conversas'), abre: (k, d) => apiFetch('/students/conversas/' + enc(k) + (d ? '?depois=' + d : '')), envia: (k, b) => apiFetch('/students/conversas/' + enc(k), { method: 'POST', body: JSON.stringify(b) }), chave: (c) => c.chave };
    return { base: '/conversas/', lista: () => apiFetch('/conversas'), abre: (k, d) => apiFetch('/conversas/' + enc(k) + (d ? '?depois=' + d : '')), envia: (k, b) => apiFetch('/conversas/' + enc(k), { method: 'POST', body: JSON.stringify(b) }), status: (k, b) => apiFetch('/conversas/' + enc(k) + '/status', { method: 'POST', body: JSON.stringify(b) }), chave: (c) => c.chave };
  }
  const ICONE = { aluno: '🎓', resp: '👪', turma: '📢', equipe: '👥', evolution: '⭐' };
  const CHAT = { modo: null, el: null, atual: null, ultimo: 0, timer: null, lista: [], aba: 'abertas', busca: '', cita: null, anexo: null, motivos: [], info: null };
  function pararChat() { clearInterval(CHAT.timer); CHAT.timer = null; }
  async function montaChat(el, modo, abrir) {
    pararChat();
    Object.assign(CHAT, { modo, el, atual: null, ultimo: 0, lista: [], cita: null, anexo: null, info: null, busca: '' });
    if (modo === 'aluno') CHAT.aba = 'todas'; else if (CHAT.aba === 'todas' || (modo === 'painel' && CHAT.aba === 'turmas')) CHAT.aba = 'abertas';
    el.setAttribute('data-notr', '');
    const lead = modo === 'painel' ? t('painelLead') : t('convLead');
    el.innerHTML = `<div class="es-cab"><div class="tag">💬 ${e(t('conversas'))}</div><h1>${e(t('conversas'))}</h1>${modo !== 'aluno' ? `<p>${e(lead)}</p>` : ''}</div>
      <div class="cv-caixa"><aside class="cv-lista">
        ${modo === 'escola' ? `<button type="button" class="btn-primary cv-nova">${e(t('nova'))}</button>` : ''}
        ${modo !== 'aluno' ? `<div class="cv-abas"></div><input type="search" class="cv-busca" placeholder="${e(cv('buscar'))}">` : ''}
        <div class="cv-itens"></div></aside>
      <section class="cv-fio"><div class="cv-vazio">💬 ${e(t('escolha'))}</div></section></div>`;
    const nb = el.querySelector('.cv-nova'); if (nb) nb.onclick = novaConversa;
    const bu = el.querySelector('.cv-busca'); if (bu) bu.oninput = () => { CHAT.busca = bu.value.toLowerCase(); desenhaLista(); };
    await atualizaLista();
    if (abrir) abreConversa(abrir);
    else if (window.innerWidth > 820) { const f = filtrada()[0]; if (f) abreConversa(api(modo).chave(f)); }
    CHAT.timer = setInterval(() => { if (!document.body.contains(el) || !el.offsetParent) return pararChat(); tick(); }, 6000);
  }
  const AVISOS = { 'pt-BR': ['Avisos da turma · ', 'Avisos · '], en: ['Class notices · ', 'Notices · '], es: ['Avisos del grupo · ', 'Avisos · '] }[(window.EA && EA.lang) || 'pt-BR'] || ['Avisos da turma · ', 'Avisos · '];
  const trTit = (s) => String(s || '').replace(/^Avisos da turma · /, AVISOS[0]).replace(/^Avisos · /, AVISOS[1]);
  function filtrada() {
    const A = CHAT.aba, q = CHAT.busca;
    return CHAT.lista.filter((c) => {
      const tit = (CHAT.modo === 'painel' ? c.escola : c.titulo) || '';
      if (q && !(tit + ' ' + (c.sub || '') + ' ' + (c.ultima ? c.ultima.texto : '')).toLowerCase().includes(q)) return false;
      if (A === 'todas') return true;
      if (CHAT.modo === 'painel' && !c.ultima && A !== 'abertas') return false;
      if (A === 'turmas') return c.tipo === 'turma';
      if (A === 'aguardando') return c.aguardando;
      if (A === 'minhas') return c.minha && c.status !== 'resolvida';
      if (A === 'resolvidas') return c.status === 'resolvida';
      return c.tipo !== 'turma' && c.status === 'aberta';
    });
  }
  async function atualizaLista() {
    let r; try { r = await api(CHAT.modo).lista(); } catch (err) { return erro(err); }
    CHAT.lista = r.conversas; CHAT.motivos = r.motivos || CHAT.motivos; CHAT.contas = r.contas || null;
    desenhaLista(); atualizaSelos();
  }
  function desenhaLista() {
    if (!CHAT.el) return;
    const abasEl = CHAT.el.querySelector('.cv-abas');
    if (abasEl && CHAT.contas) {
      const abas = ['abertas', 'aguardando', 'minhas', 'resolvidas'].concat(CHAT.modo === 'escola' ? ['turmas'] : []);
      abasEl.innerHTML = abas.map((a) => `<button type="button" class="${CHAT.aba === a ? 'on' : ''} ${a === 'aguardando' && CHAT.contas[a] ? 'alerta' : ''}" data-aba="${a}">${e(cv(a))}${CHAT.contas[a] ? ` <b>${CHAT.contas[a]}</b>` : ''}</button>`).join('');
      abasEl.querySelectorAll('[data-aba]').forEach((b) => { b.onclick = () => { CHAT.aba = b.dataset.aba; desenhaLista(); }; });
    }
    const box = CHAT.el.querySelector('.cv-itens'), A = api(CHAT.modo), itens = filtrada();
    box.innerHTML = itens.map((c) => {
      const k = A.chave(c), tipo = CHAT.modo === 'painel' ? 'evolution' : c.tipo;
      const tit = CHAT.modo === 'painel' ? c.escola : (c.chave === 'equipe' ? t('equipe') : c.chave === 'evolution' ? t('evolution') : trTit(c.titulo));
      const sub = CHAT.modo === 'painel' ? c.cidade : (c.sub || '');
      const selo = c.status === 'pendente' ? `<span class="cv-st pend">⏳ ${e((c.pend && c.pend.motivo) || '')}</span>` : c.semResposta ? `<span class="cv-st alerta">${e(cv('semResp', { m: tempo(c.esperaMin) }))}</span>` : c.status === 'resolvida' ? `<span class="cv-st ok">✓</span>` : '';
      return `<button type="button" class="cv-item ${String(CHAT.atual) === String(k) ? 'on' : ''}" data-k="${e(k)}"><span class="cv-ic">${ICONE[tipo] || '💬'}</span>
        <span class="cv-tx"><b>${e(tit)}</b><small>${c.ultima ? e(c.ultima.autor + ': ' + c.ultima.texto) : e(sub)}</small>${selo}</span>
        <span class="cv-meta">${c.ultima ? `<i>${e(quando(c.ultima.em))}</i>` : ''}${c.naoLidas ? `<em>${c.naoLidas}</em>` : ''}</span></button>`;
    }).join('') || `<p class="ea-dica" style="padding:14px;">${e(cv('nada'))}</p>`;
    box.querySelectorAll('.cv-item').forEach((b) => { b.onclick = () => abreConversa(b.dataset.k); });
  }
  // anexos protegidos: baixa com o login de quem está vendo
  async function blobAnexo(k, id) {
    const r = await fetch(API_BASE_URL + api(CHAT.modo).base + (CHAT.modo === 'painel' ? k : encodeURIComponent(k)) + '/anexo/' + id, { headers: { Authorization: 'Bearer ' + AUTH_TOKEN } });
    if (!r.ok) throw new Error(); return URL.createObjectURL(await r.blob());
  }
  function bolha(m) {
    if (m.sistema) return `<div class="cv-evento" data-id="${m.id}"><span>${e(m.texto)} · ${e(m.autor.nome)} · ${e(quando(m.em))}</span></div>`;
    const cita = m.cita ? `<div class="cv-cita"><b>${e(m.cita.autor)}</b><span>${e(m.cita.texto)}</span></div>` : '';
    const an = m.anexo ? (/^image\//.test(m.anexo.tipo) ? `<button type="button" class="cv-anx-img" data-anx="${m.id}"><span>🖼️ ${e(m.anexo.nome)}</span></button>` : `<button type="button" class="cv-anx-arq" data-anx="${m.id}">📄 ${e(m.anexo.nome)} · ${Math.ceil(m.anexo.tamanho / 1024)} KB</button>`) : '';
    return `<div class="cv-msg ${m.minha ? 'minha' : ''}" data-id="${m.id}">${m.minha ? '' : `<b>${e(m.autor.nome)}${m.autor.papel ? ` <small>· ${e(m.autor.papel)}</small>` : ''}</b>`}${cita}${an}${m.texto ? `<p>${e(m.texto).replace(/\n/g, '<br>')}</p>` : ''}<i>${e(quando(m.em))}</i>${CHAT.podeEscrever ? `<button type="button" class="cv-resp" data-r="${m.id}" title="${e(cv('responder'))}">↩</button>` : ''}</div>`;
  }
  function ligaBolhas(scope) {
    const k = CHAT.atual;
    scope.querySelectorAll('[data-anx]').forEach((b) => {
      if (b._ok) return; b._ok = true;
      const id = b.dataset.anx;
      if (b.classList.contains('cv-anx-img')) blobAnexo(k, id).then((u) => { b.innerHTML = `<img src="${u}" alt="">`; b.onclick = () => window.open(u, '_blank'); }).catch(() => {});
      else b.onclick = () => blobAnexo(k, id).then((u) => window.open(u, '_blank')).catch(() => showToast('⚠️ ' + cv('abrirArq')));
    });
    scope.querySelectorAll('[data-r]').forEach((b) => {
      if (b._ok) return; b._ok = true;
      b.onclick = () => { const msg = b.closest('.cv-msg'); CHAT.cita = { id: +b.dataset.r, autor: (msg.querySelector('b') || {}).textContent || t('voltar'), texto: (msg.querySelector('p') || {}).textContent || '📎' }; desenhaCompositor(); };
    });
  }
  function cabecalho(r) {
    const tit = r.chave === 'equipe' ? t('equipe') : r.chave === 'evolution' ? t('evolution') : trTit(r.titulo);
    const at = CHAT.modo !== 'aluno' && (r.atendimento || (CHAT.modo === 'escola' && r.chave === 'evolution' && false));
    let linha = '';
    if (r.status === 'pendente' && r.pend) linha = `<div class="cv-sit pend">${e(cv('pendPor', { motivo: r.pend.motivo, por: r.pend.por, quando: quando(r.pend.em) }))}</div>`;
    else if (r.status === 'resolvida' && r.resolvida) linha = `<div class="cv-sit ok">${e(cv('resolvidaPor', { por: r.resolvida.por, quando: quando(r.resolvida.em) }))}</div>`;
    else if (r.semResposta) linha = `<div class="cv-sit alerta">${e(cv('semResp', { m: tempo(r.esperaMin) }))}</div>`;
    const bts = at ? `<div class="cv-acoes">${r.status !== 'resolvida' ? `<button type="button" class="btn-primary mini" data-s="resolvida">${e(cv('resolver'))}</button>` : ''}${r.status !== 'pendente' ? `<button type="button" class="btn-ghost mini" data-s="pendente">${e(cv('pend'))}</button>` : ''}${r.status !== 'aberta' ? `<button type="button" class="btn-ghost mini" data-s="aberta">${e(cv('reabrir'))}</button>` : ''}</div>` : '';
    return `<header class="cv-topo"><button type="button" class="btn-ghost mini cv-volta">${e(t('voltar'))}</button><div class="cv-tt"><b>${e(tit)}</b>${r.sub ? `<small>${e(r.sub)}</small>` : ''}</div>${bts}</header>${linha}`;
  }
  function desenhaCompositor() {
    const f = CHAT.el.querySelector('.cv-escreve'); if (!f) return;
    const pre = f.querySelector('.cv-pre');
    pre.innerHTML = (CHAT.cita ? `<div class="cv-pre-it">↩ ${e(cv('respondendo', { n: CHAT.cita.autor }))}: <span>${e(String(CHAT.cita.texto).slice(0, 80))}</span><button type="button" data-x="cita">✕</button></div>` : '')
      + (CHAT.anexo ? `<div class="cv-pre-it">📎 ${e(CHAT.anexo.nome)} · ${Math.ceil(CHAT.anexo.tamanho / 1024)} KB<button type="button" data-x="anexo">✕</button></div>` : '');
    pre.querySelectorAll('[data-x]').forEach((b) => { b.onclick = () => { CHAT[b.dataset.x] = null; desenhaCompositor(); }; });
  }
  async function pegaArquivo(file) {
    if (!file) return;
    if (!/^(image\/(jpeg|png|webp)|application\/pdf)$/.test(file.type)) return showToast('⚠️ ' + cv('arqTipo'));
    let url = await new Promise((ok) => { const fr = new FileReader(); fr.onload = () => ok(fr.result); fr.readAsDataURL(file); });
    // fotos grandes do celular: reduz sozinho
    if (/^image\//.test(file.type) && file.size > 1.5 * 1024 * 1024) url = await new Promise((ok) => { const im = new Image(); im.onload = () => { const r = Math.min(1, 1800 / Math.max(im.naturalWidth, im.naturalHeight)); const c = document.createElement('canvas'); c.width = Math.round(im.naturalWidth * r); c.height = Math.round(im.naturalHeight * r); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); ok(c.toDataURL('image/jpeg', 0.85)); }; im.onerror = () => ok(url); im.src = url; });
    const tam = Math.round((url.length - url.indexOf(',') - 1) * 3 / 4);
    if (tam > 4 * 1024 * 1024) return showToast('⚠️ ' + cv('arqGrande'));
    CHAT.anexo = { url, nome: file.name || 'imagem.jpg', tamanho: tam }; desenhaCompositor();
  }
  async function abreConversa(k) {
    CHAT.atual = k; CHAT.ultimo = 0; CHAT.cita = null; CHAT.anexo = null;
    const fio = CHAT.el.querySelector('.cv-fio'), caixa = CHAT.el.querySelector('.cv-caixa');
    caixa.classList.add('aberta');
    CHAT.el.querySelectorAll('.cv-item').forEach((b) => b.classList.toggle('on', b.dataset.k === String(k)));
    fio.innerHTML = '<div class="cv-vazio">⏳</div>';
    let r; try { r = await api(CHAT.modo).abre(k); } catch (err) { fio.innerHTML = ''; caixa.classList.remove('aberta'); return erro(err); }
    CHAT.info = r; CHAT.podeEscrever = !!r.podeEscrever;
    if (r.motivos) CHAT.motivos = r.motivos;
    fio.innerHTML = cabecalho(r) + `<div class="cv-msgs">${r.msgs.length ? r.msgs.map(bolha).join('') : `<div class="cv-vazio">${e(t('vazio'))}</div>`}</div>
      ${r.podeEscrever ? `<form class="cv-escreve"><div class="cv-pre"></div><div class="cv-linha"><label class="cv-clip" title="${e(cv('anexar'))}">📎<input type="file" accept="image/jpeg,image/png,image/webp,application/pdf" hidden></label><textarea rows="1" maxlength="3000" placeholder="${e(t('escrever'))}"></textarea><button type="submit" class="btn-primary" aria-label="${e(t('enviar'))}">➤</button></div></form>` : `<div class="cv-aviso">📢 ${e(t('soLeitura'))}</div>`}`;
    CHAT.ultimo = r.msgs.length ? r.msgs[r.msgs.length - 1].id : 0;
    const lista = fio.querySelector('.cv-msgs'); lista.scrollTop = lista.scrollHeight; ligaBolhas(lista);
    fio.querySelector('.cv-volta').onclick = () => { caixa.classList.remove('aberta'); CHAT.atual = null; atualizaLista(); };
    fio.querySelectorAll('[data-s]').forEach((b) => { b.onclick = () => mudaSituacao(k, b.dataset.s); });
    const f = fio.querySelector('.cv-escreve');
    if (f) {
      const ta = f.querySelector('textarea'), inp = f.querySelector('input[type=file]');
      inp.onchange = () => { pegaArquivo(inp.files[0]); inp.value = ''; };
      ta.addEventListener('paste', (ev) => { const it = [...(ev.clipboardData || {}).items || []].find((x) => x.kind === 'file'); if (it) { ev.preventDefault(); pegaArquivo(it.getAsFile()); } });
      fio.addEventListener('dragover', (ev) => ev.preventDefault()); fio.addEventListener('drop', (ev) => { ev.preventDefault(); const fl = ev.dataTransfer.files[0]; if (fl) pegaArquivo(fl); });
      ta.oninput = () => { ta.style.height = 'auto'; ta.style.height = Math.min(140, ta.scrollHeight) + 'px'; };
      ta.onkeydown = (ev) => { if (ev.key === 'Enter' && !ev.shiftKey && window.innerWidth > 820) { ev.preventDefault(); f.requestSubmit(); } };
      f.onsubmit = async (ev) => {
        ev.preventDefault(); const tx = ta.value.trim(); if (!tx && !CHAT.anexo) return;
        const bt = f.querySelector('[type=submit]'); bt.disabled = true;
        try {
          await api(CHAT.modo).envia(k, { texto: tx, cita: CHAT.cita ? CHAT.cita.id : null, anexo: CHAT.anexo ? { url: CHAT.anexo.url, nome: CHAT.anexo.nome } : null });
          ta.value = ''; ta.style.height = 'auto'; CHAT.cita = null; CHAT.anexo = null; desenhaCompositor();
          await tick(true); atualizaLista();
        } catch (err) { erro(err); } finally { bt.disabled = false; ta.focus(); }
      };
      desenhaCompositor();
    }
    atualizaLista();
  }
  async function mudaSituacao(k, st) {
    let corpo = { status: st };
    if (st === 'pendente') {
      const r = await new Promise((ok) => {
        const fundo = document.createElement('div'); fundo.className = 'modal-overlay active ea-janela'; fundo.setAttribute('data-notr', '');
        fundo.innerHTML = `<div class="modal-card ea-form-card" role="dialog" aria-modal="true"><div class="modal-icon">⏳</div><h2 style="margin-bottom:8px;">${e(cv('pendTit'))}</h2><p class="lead">${e(cv('pendTx'))}</p>
          <div class="cv-motivos">${(CHAT.motivos || []).map((m2) => `<button type="button" class="btn-ghost mini" data-m="${e(m2)}">${e(m2)}</button>`).join('')}</div>
          <div class="field"><textarea rows="2" maxlength="200" placeholder="${e(cv('motivoPh'))}"></textarea></div>
          <div class="ea-janela-bt"><button type="button" class="btn-ghost" data-a="x">${e(T('Cancelar'))}</button><button type="button" class="btn-primary" data-a="ok">${e(cv('marcar'))}</button></div></div>`;
        const ta = fundo.querySelector('textarea');
        fundo.querySelectorAll('[data-m]').forEach((b) => { b.onclick = () => { ta.value = b.dataset.m; ta.focus(); }; });
        fundo.querySelector('[data-a="x"]').onclick = () => { fundo.remove(); ok(null); };
        fundo.querySelector('[data-a="ok"]').onclick = () => { const v = ta.value.trim(); if (!v) { ta.focus(); return; } fundo.remove(); ok(v); };
        document.body.appendChild(fundo); setTimeout(() => ta.focus(), 50);
      });
      if (!r) return; corpo.motivo = r;
    }
    try { await api(CHAT.modo).status(k, corpo); await abreConversa(k); } catch (err) { erro(err); }
  }
  async function tick(soFio) {
    if (CHAT.atual != null) {
      try {
        const r = await api(CHAT.modo).abre(CHAT.atual, CHAT.ultimo);
        if (r.msgs.length) {
          const lista = CHAT.el.querySelector('.cv-msgs'); if (!lista) return;
          const perto = lista.scrollHeight - lista.scrollTop - lista.clientHeight < 120;
          const vz = lista.querySelector('.cv-vazio'); if (vz) vz.remove();
          r.msgs.forEach((m) => { if (!lista.querySelector(`[data-id="${m.id}"]`)) lista.insertAdjacentHTML('beforeend', bolha(m)); });
          CHAT.ultimo = r.msgs[r.msgs.length - 1].id; ligaBolhas(lista);
          if (perto || soFio) lista.scrollTop = lista.scrollHeight;
          if (r.status && CHAT.info && r.status !== CHAT.info.status && !soFio) { abreConversa(CHAT.atual); return; }
        }
      } catch (_) {}
    }
    if (!soFio) atualizaLista();
  }
  async function novaConversa() {
    let c; try { c = await apiFetch('/conversas/contatos'); } catch (err) { return erro(err); }
    const tipos = [{ v: 'aluno', t: '🎓 ' + t('comAluno') }, { v: 'resp', t: '👪 ' + t('comResp') }, { v: 'turma', t: '📢 ' + t('aviso') }, { v: 'equipe', t: '👥 ' + t('comEquipe') }].concat(c.evolution ? [{ v: 'evolution', t: '⭐ ' + t('comEvo') }] : []);
    const fundo = document.createElement('div');
    fundo.className = 'modal-overlay active ea-janela'; fundo.setAttribute('data-notr', '');
    fundo.innerHTML = `<div class="modal-card ea-form-card" role="dialog" aria-modal="true"><div class="modal-icon">💬</div><h2 style="margin-bottom:10px;">${e(t('quemConv'))}</h2>
      <div class="field"><label>${e(t('tipoConv'))}</label><select data-a="tipo">${tipos.map((o) => `<option value="${o.v}">${e(o.t)}</option>`).join('')}</select></div>
      <div class="field" data-a="campo"><label>${e(t('pessoa'))}</label><input type="search" data-a="filtro" placeholder="🔎 ${e(t('buscar'))}"><select data-a="alvo" size="6" class="cv-sel"></select></div>
      <div class="ea-janela-bt"><button type="button" class="btn-ghost" data-a="x">${e(T('Cancelar'))}</button><button type="button" class="btn-primary" data-a="ok">${e(t('abrir'))}</button></div></div>`;
    const sel = fundo.querySelector('[data-a="tipo"]'), alvo = fundo.querySelector('[data-a="alvo"]'), campo = fundo.querySelector('[data-a="campo"]'), filtro = fundo.querySelector('[data-a="filtro"]');
    const encher = () => {
      const tp = sel.value, q = filtro.value.toLowerCase();
      campo.style.display = ['equipe', 'evolution'].includes(tp) ? 'none' : '';
      let ops = [];
      if (tp === 'aluno') ops = c.alunos.map((a) => ({ v: 'aluno:' + a.id, t: a.nome + ' · ' + a.turma }));
      if (tp === 'resp') ops = c.alunos.filter((a) => a.resp).map((a) => ({ v: 'resp:' + a.id, t: a.resp + ' · ' + a.nome }));
      if (tp === 'turma') ops = c.turmas.map((k) => ({ v: 'turma:' + k.id, t: k.nome + ' (' + k.alunos + ')' }));
      ops = ops.filter((o) => !q || o.t.toLowerCase().includes(q));
      alvo.innerHTML = ops.map((o, i) => `<option value="${e(o.v)}" ${i === 0 ? 'selected' : ''}>${e(o.t)}</option>`).join('') || `<option value="" disabled>${e(t('ninguem'))}</option>`;
    };
    sel.onchange = encher; filtro.oninput = encher; encher();
    fundo.querySelector('[data-a="x"]').onclick = () => fundo.remove();
    fundo.addEventListener('click', (ev) => { if (ev.target === fundo) fundo.remove(); });
    fundo.querySelector('[data-a="ok"]').onclick = () => { const tp = sel.value, k = ['equipe', 'evolution'].includes(tp) ? tp : alvo.value; if (!k) return; fundo.remove(); if (tp === 'turma') CHAT.aba = 'turmas'; abreConversa(k); };
    alvo.ondblclick = () => fundo.querySelector('[data-a="ok"]').click();
    document.body.appendChild(fundo);
  }

  // entradas por perfil
  window.goToConversas = async function (abrir) {
    document.querySelectorAll('#app-shell .sb-item').forEach((i) => i.classList.remove('active'));
    const b = document.querySelector('#app-shell .sb-item[data-nav="conversas"]'); if (b) b.classList.add('active');
    showView('view-conversas'); setBreadcrumb([{ label: t('conversas') }]);
    await montaChat(document.getElementById('view-conversas'), 'escola', abrir);
  };
  window.goToStudentConversas = async function () {
    studentSetActiveNav('conversas'); studentShowView('student-view-conversas');
    await montaChat(document.getElementById('student-view-conversas'), 'aluno');
  };
  window.goToOwnerConversas = async function () {
    ownerSetActiveNav('conversas'); ownerShowView('owner-view-conversas'); ownerSetBreadcrumb([{ label: t('conversas') }]);
    await montaChat(document.getElementById('owner-view-conversas'), 'painel');
  };

  /* ---------- selos de não lidas no menu ---------- */
  async function atualizaSelos() {
    try {
      let total = 0, sel = null;
      if (IS_OWNER && document.getElementById('view-owner-shell').classList.contains('active')) { total = (await apiFetch('/owner/conversas')).total; sel = '#view-owner-shell [data-ownernav="conversas"]'; }
      else if (IS_STUDENT && document.getElementById('view-student-shell').classList.contains('active')) { total = (await apiFetch('/students/conversas')).total; sel = '#view-student-shell [data-snav="conversas"]'; }
      else if (AUTH_TOKEN && document.getElementById('app-shell').classList.contains('active') && !document.body.classList.contains('ea-previa')) {
        const b = document.querySelector('#app-shell [data-nav="conversas"]'); if (!b || b.style.display === 'none') return;
        total = (await apiFetch('/conversas/nao-lidas')).total; sel = '#app-shell [data-nav="conversas"]';
      }
      if (!sel) return;
      const b = document.querySelector(sel); if (!b) return;
      let s = b.querySelector('.es-selo'); if (!s) { s = document.createElement('span'); s.className = 'es-selo'; b.appendChild(s); }
      s.textContent = total > 99 ? '99+' : String(total); s.style.display = total ? '' : 'none';
    } catch (_) {}
  }
  setInterval(() => { if (document.visibilityState === 'visible') atualizaSelos(); }, 45000);
  setTimeout(atualizaSelos, 4000);

  /* ---------- menu: mostra só o que cada perfil pode ver ---------- */
  if (typeof applyUserPermissionsToUI === 'function') {
    const _ap = applyUserPermissionsToUI;
    applyUserPermissionsToUI = function (user) {
      _ap(user);
      const admin = user && user.role === 'admin', p = (user && user.permissions) || {};
      const vis = (nav, ok) => { const b = document.querySelector(`#app-shell .sb-item[data-nav="${nav}"]`); if (b) b.style.display = ok ? '' : 'none'; };
      vis('secretaria', admin || p.secretaria === true);
      vis('conversas', admin || p.conversas !== false);
      SEC = null; setTimeout(atualizaSelos, 800);
    };
  }

  /* =====================================================================
     RESPONSÁVEL: entra pela área do estudante, vê boletim, avisos e conversas
     ===================================================================== */
  let RESP = null;
  if (typeof doStudentLogin === 'function') { const _l = doStudentLogin; doStudentLogin = async function () { RESP = null; document.body.classList.remove('ea-resp'); return _l.apply(this, arguments); }; }
  if (typeof goToStudentDashboard === 'function') {
    const _d = goToStudentDashboard;
    goToStudentDashboard = async function () {
      if (RESP === null) {
        const ul = window.__ultimoLogin;
        if (ul && 'responsavel' in ul && ul.token === AUTH_TOKEN) RESP = ul.responsavel || false;
        else { try { RESP = (await apiFetch('/students/me')).responsavel || false; } catch (_) { RESP = false; } }
      }
      if (!RESP) { document.body.classList.remove('ea-resp'); return _d.apply(this, arguments); }
      document.body.classList.add('ea-resp');
      document.getElementById('student-sb-name').textContent = RESP.nome;
      document.getElementById('student-sb-school').textContent = t('respPor', { n: CURRENT_STUDENT.name }) + ' · ' + CURRENT_SCHOOL.name;
      document.getElementById('student-topbar-name').textContent = RESP.nome;
      if (typeof window.goToBoletim === 'function') {
        await window.goToBoletim();
        const v = document.getElementById('student-view-boletim'), h = v && v.querySelector('h1'), ld = h && h.nextElementSibling;
        if (h) h.textContent = t('boletimDe', { n: CURRENT_STUDENT.name });
        if (ld && ld.tagName === 'P') ld.textContent = t('boletimResp');
      }
    };
  }
  if (typeof doLogout === 'function') { const _o = doLogout; doLogout = function () { RESP = null; document.body.classList.remove('ea-resp'); pararChat(); SEC = null; return _o.apply(this, arguments); }; }

  /* =====================================================================
     LINK DE INSCRIÇÃO (público) e link direto para estudante
     ===================================================================== */
  const PQ = new URLSearchParams(location.search);
  async function telaInscricao(codigo) {
    const fundo = document.createElement('div');
    fundo.className = 'modal-overlay active ea-janela es-insc'; fundo.setAttribute('data-notr', '');
    fundo.innerHTML = '<div class="modal-card ea-form-card"><div class="tlt-carregando">⏳</div></div>';
    document.body.appendChild(fundo);
    const card = fundo.querySelector('.modal-card');
    let info;
    try { const r = await fetch(API_BASE_URL + '/inscricao/' + encodeURIComponent(codigo), { headers: { 'X-Lang': L } }); if (!r.ok) throw new Error(); info = await r.json(); }
    catch (_) { card.innerHTML = `<div class="modal-icon">🔗</div><h2>${e(t('insTit'))}</h2><p class="lead">${e(t('insErro'))}</p><div class="ea-janela-bt"><button type="button" class="btn-primary" data-a="f">${e(t('fechar'))}</button></div>`; card.querySelector('[data-a="f"]').onclick = () => fundo.remove(); return; }
    card.innerHTML = `${info.escola.logo ? `<img src="${e(info.escola.logo)}" alt="" class="es-insc-logo">` : '<div class="modal-icon">🎓</div>'}
      <div class="tag" style="color:var(--gold-2);font-weight:800;letter-spacing:1.5px;font-size:12px;text-transform:uppercase;">${e(info.escola.nome)}${info.escola.cidade ? ' · ' + e(info.escola.cidade) + (info.escola.estado ? '/' + e(info.escola.estado) : '') : ''}</div>
      <h2 style="margin:6px 0 8px;">${e(t('insTit'))}</h2><p class="lead">${e(t('insLead'))}</p>
      <form class="es-form" autocomplete="on">
        <div class="field"><label>${e(t('nomeEst'))} *</label><input name="nome" maxlength="120" autocomplete="off" required></div>
        <div class="es-linha"><div class="field"><label>${e(t('idade'))}</label><input name="idade" inputmode="numeric" maxlength="3"></div>${info.turmas.length ? `<div class="field"><label>${e(t('turmaOpc'))}</label><select name="turma"><option value="">—</option>${info.turmas.map((k) => `<option value="${k.id}" ${k.id === info.turmaId ? 'selected' : ''}>${e(k.nome)}</option>`).join('')}</select></div>` : ''}</div>
        <div class="field"><label>${e(t('respNome'))} *</label><input name="rnome" maxlength="120" autocomplete="name" required></div>
        <div class="es-linha"><div class="field"><label>${e(t('tel'))} *</label><input name="rtel" inputmode="tel" maxlength="30" autocomplete="tel"></div><div class="field"><label>${e(t('email'))}</label><input name="remail" type="email" maxlength="120" autocomplete="email"></div></div>
        <div class="field"><label>${e(t('obs'))}</label><textarea name="obs" rows="2" maxlength="500"></textarea></div>
        <label class="ea-check"><input type="checkbox" name="aceite"> <span>${e(t('aceite'))}</span></label>
        <div class="ea-form-erro" role="alert"></div>
        <button type="submit" class="btn-primary es-grande">${e(t('enviarPedido'))}</button></form>`;
    const f = card.querySelector('form');
    f.onsubmit = async (ev) => {
      ev.preventDefault();
      const er = card.querySelector('.ea-form-erro');
      if (!f.nome.value.trim() || !f.rnome.value.trim() || (!f.rtel.value.trim() && !f.remail.value.trim()) || !f.aceite.checked) { er.textContent = t('obrig'); return; }
      const bt = f.querySelector('[type="submit"]'); bt.disabled = true; er.textContent = '';
      try {
        const r = await fetch(API_BASE_URL + '/inscricao/' + encodeURIComponent(codigo), { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Lang': L }, body: JSON.stringify({ nome: f.nome.value, idade: f.idade.value, turmaId: f.turma ? f.turma.value : null, resp: { nome: f.rnome.value, telefone: f.rtel.value, email: f.remail.value }, obs: f.obs.value, aceite: true, lang: L }) });
        const j = await r.json().catch(() => ({}));
        if (!r.ok) throw new Error(j.error || '');
        card.innerHTML = `<div class="modal-icon">✅</div><h2>${e(t('insTit'))}</h2><p class="lead">${e(t('insOk'))}</p><div class="ea-janela-bt"><button type="button" class="btn-primary" data-a="f">${e(t('fechar'))}</button></div>`;
        card.querySelector('[data-a="f"]').onclick = () => { fundo.remove(); history.replaceState(null, '', location.pathname); };
      } catch (err) { er.textContent = err.message || t('obrig'); bt.disabled = false; }
    };
  }
  if (PQ.get('inscricao')) setTimeout(() => telaInscricao(PQ.get('inscricao')), 300);
  // link de acesso do estudante/responsável: já abre "Sou estudante" com a escola escolhida
  if (PQ.get('entrar') === 'aluno') {
    let n = 0;
    const tenta = () => {
      const sel = document.getElementById('login-school'), login = document.getElementById('view-login');
      if (!login || !login.classList.contains('active')) return;
      if (typeof STUDENT_LOGIN_MODE !== 'undefined' && !STUDENT_LOGIN_MODE && typeof toggleStudentMode === 'function') toggleStudentMode();
      const esc = PQ.get('escola');
      if (esc && sel && [...sel.options].some((o) => o.value === esc)) { sel.value = esc; return; }
      if (++n < 25) setTimeout(tenta, 300);
    };
    setTimeout(tenta, 600);
  }

  /* =====================================================================
     MARCA DA ESCOLA no topo da lateral (o destaque é da escola) e direitos autorais no rodapé
     ===================================================================== */
  const DIR = {
    tit: ['Direitos autorais', 'Copyright', 'Derechos de autor'],
    sub: ['Plataforma Digital de Educação em Tecnologia', 'Digital Platform for Technology Education', 'Plataforma Digital de Educación en Tecnología'],
    pertence: ['Esta plataforma pertence a', 'This platform belongs to', 'Esta plataforma pertenece a'],
    inicio: ['Desenvolvimento iniciado em março de 2022.', 'Development started in March 2022.', 'Desarrollo iniciado en marzo de 2022.'],
    mantida: ['Mantida pelo Instituto Profissional do Futuro.', 'Run by Instituto Profissional do Futuro.', 'Mantenida por el Instituto Profissional do Futuro.'],
    reservados: ['Todos os direitos reservados. A marca Evolution America, os caminhos, as aulas, os áudios e vídeos próprios, as avaliações, o design e o código desta plataforma são protegidos pela legislação de direitos autorais e não podem ser copiados, reproduzidos ou distribuídos sem autorização por escrito do titular.', 'All rights reserved. The Evolution America brand, tracks, lessons, own audio and video, assessments, design and code of this platform are protected by copyright law and may not be copied, reproduced or distributed without the owner’s written permission.', 'Todos los derechos reservados. La marca Evolution America, los trayectos, las clases, los audios y videos propios, las evaluaciones, el diseño y el código de esta plataforma están protegidos por la legislación de derechos de autor y no pueden copiarse, reproducirse ni distribuirse sin autorización escrita del titular.'],
    dados: ['Cada escola é dona dos dados dos seus estudantes. A plataforma usa esses dados só para prestar o serviço, com cada escola isolada das outras e cuidado com a privacidade (LGPD).', 'Each school owns its students’ data. The platform uses it only to provide the service, keeping each school separate and protecting privacy.', 'Cada escuela es dueña de los datos de sus estudiantes. La plataforma los usa solo para prestar el servicio, con cada escuela aislada de las demás y cuidado con la privacidad.'],
    fundTit: ['Sobre o fundador', 'About the founder', 'Sobre el fundador'],
    fund1: ['A Evolution America foi idealizada e desenvolvida por João M. de Moura Júnior — educador, empresário, escritor e palestrante, com mais de 35 anos de experiência em educação e desenvolvimento de pessoas.', 'Evolution America was conceived and developed by João M. de Moura Júnior — educator, entrepreneur, writer and speaker, with more than 35 years of experience in education and people development.', 'Evolution America fue idealizada y desarrollada por João M. de Moura Júnior — educador, empresario, escritor y conferencista, con más de 35 años de experiencia en educación y desarrollo de personas.'],
    fund2: ['Graduado em Matemática e Filosofia, com formação complementar em diversas áreas, incluindo Neuropsicologia e Inteligência Artificial, une experiência acadêmica, empresarial e tecnológica na criação de soluções educacionais inovadoras. É autor de mais de 20 livros, professor e palestrante.', 'With degrees in Mathematics and Philosophy and further training in several fields, including Neuropsychology and Artificial Intelligence, he combines academic, business and technology experience to create innovative educational solutions. He is the author of more than 20 books, a teacher and a speaker.', 'Graduado en Matemáticas y Filosofía, con formación complementaria en diversas áreas, incluidas la Neuropsicología y la Inteligencia Artificial, une experiencia académica, empresarial y tecnológica en la creación de soluciones educativas innovadoras. Es autor de más de 20 libros, profesor y conferencista.'],
    fund3: ['Para ele, a verdadeira evolução acontece quando o conhecimento humano se une à tecnologia. Mais do que uma plataforma, a Evolution America é uma solução que une educação, inovação e inteligência artificial para transformar a maneira de ensinar e aprender.', 'He believes true evolution happens when human knowledge meets technology. More than a platform, Evolution America is a solution that brings together education, innovation and artificial intelligence to transform the way we teach and learn.', 'Para él, la verdadera evolución ocurre cuando el conocimiento humano se une a la tecnología. Más que una plataforma, Evolution America es una solución que une educación, innovación e inteligencia artificial para transformar la manera de enseñar y aprender.'],
    logo: ['📷 Colocar a logo da escola', '📷 Add the school logo', '📷 Poner el logo de la escuela'],
  };
  const dt = (k) => DIR[k][I] || DIR[k][0];
  window.eaDireitos = function () {
    const fundo = document.createElement('div');
    fundo.className = 'modal-overlay active ea-janela'; fundo.setAttribute('data-notr', '');
    const ano = new Date().getFullYear();
    fundo.innerHTML = `<div class="modal-card ea-form-card es-direitos" role="dialog" aria-modal="true">
      <img src="assets/logo-menu.webp?v=2" alt="Evolution America" class="es-dir-logo">
      <h2>© ${e(dt('tit'))}</h2><p class="es-dir-sub">${e(dt('sub'))}</p>
      <p>${e(dt('pertence'))} <small class="es-dono">João S. de Moura Júnior</small>.</p>
      <p>${e(dt('inicio'))}</p>
      <p class="es-dir-mini">${e(dt('reservados'))}</p>
      <p class="es-dir-mini">${e(dt('dados'))}</p>
      <div class="es-fundador"><b>${e(dt('fundTit'))}</b><p>${e(dt('fund1'))}</p><p>${e(dt('fund2'))}</p><p>${e(dt('fund3'))}</p></div>
      <p class="es-dir-mini">© 2022–${ano} Evolution America.</p>
      <div class="ea-janela-bt"><button type="button" class="btn-primary" data-a="ok">${e(t('fechar'))}</button></div></div>`;
    fundo.querySelector('[data-a="ok"]').onclick = () => fundo.remove();
    fundo.addEventListener('click', (ev) => { if (ev.target === fundo) fundo.remove(); });
    document.body.appendChild(fundo);
  };
  function marcaEscola() {
    document.querySelectorAll('.sb-brand-escola').forEach((box) => {
      const img = box.querySelector('.sb-escola-img'), tit = box.querySelector('.sb-escola-titulo'), sig = box.querySelector('.sb-escola-sigla'), bt = box.querySelector('.sb-escola-pornalogo');
      const nome = (window.CURRENT_SCHOOL && CURRENT_SCHOOL.name) || (typeof CURRENT_SCHOOL !== 'undefined' && CURRENT_SCHOOL && CURRENT_SCHOOL.name) || '';
      const temLogo = /^data:image\//.test(img.getAttribute('src') || '');
      box.classList.toggle('tem-logo', temLogo);
      if (tit.textContent !== nome) tit.textContent = nome;
      const sg = nome.split(/\s+/).filter((w) => w.length > 2 || /^[A-Z]/.test(w)).slice(0, 2).map((w) => w[0].toUpperCase()).join('') || '🏫';
      if (sig.textContent !== sg) sig.textContent = sg;
      if (bt) { bt.textContent = dt('logo'); const admin = typeof CURRENT_USER !== 'undefined' && CURRENT_USER && CURRENT_USER.role === 'admin'; bt.style.display = admin && !temLogo && !document.body.classList.contains('ea-previa') ? '' : 'none'; }
    });
  }
  window.eaMarcaEscola = marcaEscola;
  document.querySelectorAll('.sb-escola-img').forEach((img) => new MutationObserver(marcaEscola).observe(img, { attributes: true, attributeFilter: ['src'] }));
  ['sb-school-name', 'student-sb-school'].forEach((id) => { const el = document.getElementById(id); if (el) new MutationObserver(marcaEscola).observe(el, { childList: true, characterData: true, subtree: true }); });
  marcaEscola();

  /* =====================================================================
     LOGO DA ESCOLA: tira o fundo sozinho e se ajusta à tela clara e escura
     ===================================================================== */
  // reconhece fundo de uma cor só (branco, cinza, colorido) pelas bordas e deixa transparente
  function limpaLogo(src) {
    return new Promise((ok) => {
      const im = new Image();
      im.onload = () => {
        const max = 420, r = Math.min(1, max / Math.max(im.naturalWidth, im.naturalHeight));
        const W = Math.max(1, Math.round(im.naturalWidth * r)), H = Math.max(1, Math.round(im.naturalHeight * r));
        const c = document.createElement('canvas'); c.width = W; c.height = H;
        const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0, W, H);
        const img = g.getImageData(0, 0, W, H), d = img.data;
        // cor das bordas
        const borda = []; for (let x = 0; x < W; x++) { borda.push(x, x + (H - 1) * W); } for (let y = 0; y < H; y++) { borda.push(y * W, y * W + W - 1); }
        let sr = 0, sg = 0, sb = 0, sa = 0, n = 0;
        borda.forEach((p) => { const k = p * 4; sr += d[k]; sg += d[k + 1]; sb += d[k + 2]; sa += d[k + 3]; n++; });
        const cr = sr / n, cg = sg / n, cb = sb / n, ca = sa / n;
        let dev = 0; borda.forEach((p) => { const k = p * 4; dev += Math.abs(d[k] - cr) + Math.abs(d[k + 1] - cg) + Math.abs(d[k + 2] - cb); }); dev /= n;
        let removido = false;
        if (ca > 200 && dev < 40) { // fundo opaco e de uma cor só: apaga a partir das bordas (sem furar a logo por dentro)
          removido = true;
          const dist = (k) => Math.sqrt((d[k] - cr) ** 2 + (d[k + 1] - cg) ** 2 + (d[k + 2] - cb) ** 2);
          const T1 = 38, T2 = 80, vis = new Uint8Array(W * H), fila = [];
          borda.forEach((p) => { if (!vis[p] && dist(p * 4) < T2) { vis[p] = 1; fila.push(p); } });
          while (fila.length) {
            const p = fila.pop(), k = p * 4, dd = dist(k);
            d[k + 3] = dd <= T1 ? 0 : Math.min(d[k + 3], Math.round(255 * (dd - T1) / (T2 - T1)));
            if (dd > T1) continue; // borda suave: não avança para dentro da logo
            const x = p % W, y = (p / W) | 0;
            [[x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]].forEach(([a, b]) => { if (a >= 0 && b >= 0 && a < W && b < H) { const q = b * W + a; if (!vis[q] && dist(q * 4) < T2) { vis[q] = 1; fila.push(q); } } });
          }
        }
        // áreas grandes da mesma cor do fundo presas dentro da logo (ex.: miolo de uma engrenagem) também saem
        if (removido) {
          const dist = (k) => Math.sqrt((d[k] - cr) ** 2 + (d[k + 1] - cg) ** 2 + (d[k + 2] - cb) ** 2);
          const marca = new Uint8Array(W * H), minimo = W * H * 0.015;
          for (let p0 = 0; p0 < W * H; p0++) {
            if (marca[p0] || d[p0 * 4 + 3] === 0 || dist(p0 * 4) > 30) continue;
            const comp = [], fila = [p0]; marca[p0] = 1;
            while (fila.length) { const p = fila.pop(); comp.push(p); const x = p % W, y = (p / W) | 0;
              [[x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]].forEach(([a, b]) => { if (a >= 0 && b >= 0 && a < W && b < H) { const q = b * W + a; if (!marca[q] && d[q * 4 + 3] > 0 && dist(q * 4) <= 30) { marca[q] = 1; fila.push(q); } } }); }
            if (comp.length >= minimo) comp.forEach((p) => { d[p * 4 + 3] = 0; });
          }
        }
        // corta as sobras transparentes e mede se a logo é escura
        let x0 = W, y0 = H, x1 = -1, y1 = -1, lum = 0, cont = 0;
        for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const k = (y * W + x) * 4; if (d[k + 3] > 40) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; lum += (0.2126 * d[k] + 0.7152 * d[k + 1] + 0.0722 * d[k + 2]) / 255; cont++; } }
        g.putImageData(img, 0, 0);
        if (x1 < 0) return ok({ url: src, removido: false, escura: false });
        const pad = 4, cw = x1 - x0 + 1 + pad * 2, ch = y1 - y0 + 1 + pad * 2, c2 = document.createElement('canvas'); c2.width = cw; c2.height = ch;
        c2.getContext('2d').drawImage(c, x0 - pad, y0 - pad, cw, ch, 0, 0, cw, ch);
        ok({ url: c2.toDataURL('image/png'), removido, escura: cont ? lum / cont < 0.42 : false });
      };
      im.onerror = () => ok({ url: src, removido: false, escura: false });
      im.src = src;
    });
  }
  window.eaLimpaLogo = limpaLogo;
  // no envio da logo (Configurações → Marca): já limpa o fundo antes de salvar
  const inpLogo = document.getElementById('brand-logo-input');
  if (inpLogo) {
    inpLogo.setAttribute('accept', 'image/png,image/jpeg,image/webp');
    const dica = inpLogo.nextElementSibling;
    if (dica) { dica.setAttribute('data-notr', ''); dica.textContent = ['✨ Prefira PNG sem fundo. Se a logo vier com fundo branco ou de uma cor só, a plataforma tira o fundo sozinha e ela fica bonita na tela clara e na escura.', '✨ A PNG with no background works best. If the logo has a white or single-color background, the platform removes it automatically so it looks good on light and dark screens.', '✨ Prefiere PNG sin fondo. Si el logo tiene fondo blanco o de un solo color, la plataforma lo quita sola y queda bien en la pantalla clara y en la oscura.'][I]; }
    inpLogo.addEventListener('change', async (ev) => {
      const file = inpLogo.files[0]; if (!file) return;
      ev.stopImmediatePropagation();
      if (file.size > 8 * 1024 * 1024) { showToast('⚠️ ' + T('Imagem muito grande. Use um arquivo até ~500KB.')); inpLogo.value = ''; return; }
      const bruto = await new Promise((ok) => { const fr = new FileReader(); fr.onload = () => ok(fr.result); fr.readAsDataURL(file); });
      const r = await limpaLogo(bruto);
      PENDING_LOGO_DATA_URL = r.url;
      if (typeof renderBrandLogoPreview === 'function') renderBrandLogoPreview(r.url);
      showToast(r.removido ? ['✨ Fundo removido sozinho: a logo agora usa o fundo da plataforma.', '✨ Background removed automatically: the logo now uses the platform background.', '✨ Fondo quitado automáticamente: el logo ahora usa el fondo de la plataforma.'][I] : ['✅ Logo pronta. Toque em Salvar.', '✅ Logo ready. Tap Save.', '✅ Logo listo. Toca Guardar.'][I]);
    }, true);
  }
  // na lateral: logos antigas com fundo também são limpas na hora (sem alterar o arquivo salvo)
  const CACHE = new Map();
  async function ajustaLogo(img) {
    const src = img.getAttribute('src') || '';
    if (!/^data:image\//.test(src) || img.dataset.proc === String(src.length)) return;
    let r = CACHE.get(src);
    if (!r) { r = await limpaLogo(src); CACHE.set(src, r); CACHE.set(r.url, r); }
    img.dataset.proc = String(r.url.length);
    if (r.url !== src) img.setAttribute('src', r.url);
    const box = img.closest('.sb-brand-escola'); if (box) box.classList.toggle('logo-escura', !!r.escura);
  }
  document.querySelectorAll('.sb-escola-img').forEach((img) => { new MutationObserver(() => ajustaLogo(img)).observe(img, { attributes: true, attributeFilter: ['src'] }); ajustaLogo(img); });

  /* capa do caminho (HUB): imagem grande, ajustada sozinha para 16:9 sem limite de tamanho de arquivo */
  const inpCapa = document.getElementById('cover-image-input');
  if (inpCapa) inpCapa.addEventListener('change', async (ev) => {
    const file = inpCapa.files[0]; if (!file) return;
    ev.stopImmediatePropagation();
    if (file.size > 15 * 1024 * 1024) { showToast('⚠️ ' + T('Imagem muito grande. Use um arquivo até ~600KB.')); inpCapa.value = ''; return; }
    const url = await new Promise((ok) => { const fr = new FileReader(); fr.onload = () => ok(fr.result); fr.readAsDataURL(file); });
    const pronto = await new Promise((ok) => { const im = new Image(); im.onload = () => {
      const W = 1100, H = 1100, r = Math.max(W / im.naturalWidth, H / im.naturalHeight), w = W / r, h = H / r, c = document.createElement('canvas'); c.width = W; c.height = H;
      c.getContext('2d').drawImage(im, (im.naturalWidth - w) / 2, (im.naturalHeight - h) / 2, w, h, 0, 0, W, H);
      let q = 0.85, d = c.toDataURL('image/jpeg', q); while (d.length > 600000 && q > 0.5) { q -= 0.08; d = c.toDataURL('image/jpeg', q); } ok(d);
    }; im.onerror = () => ok(null); im.src = url; });
    if (!pronto) return showToast('⚠️ ' + T('Não consegui abrir esta imagem. Tente outra foto.'));
    PENDING_COVER_IMAGE = pronto;
    if (typeof renderCoverImagePreview === 'function') renderCoverImagePreview(pronto);
  }, true);
})();
