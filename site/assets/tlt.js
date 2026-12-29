/* Evolution America — TLT Fácil: treinamento interativo da própria plataforma.
   3 caminhos (Dono da plataforma, Master da escola, Equipe), em português, inglês e espanhol.
   Cada estação tem: história curta, "Mostrar na tela" (tour ao vivo que acende o botão de verdade),
   "Ouvir" (narração), missão prática verificada automaticamente, XP e níveis; no fim, quiz e certificado. */
'use strict';
(function () {
  const L = (window.EA && EA.lang) || 'pt-BR';
  const K = L === 'en' ? 'e' : L === 'es' ? 's' : 'p';
  const x = (o) => (o == null ? '' : typeof o === 'string' ? o : (o[K] || o.p || ''));
  const e = (s) => escapeHtml(s == null ? '' : String(s));
  const U = {
    titulo: { p: 'TLT Fácil', e: 'TLT Easy', s: 'TLT Fácil' },
    sub: { p: 'Treinamento interativo da plataforma: veja, ouça e pratique — no seu ritmo.', e: 'Interactive platform training: see it, hear it and practice — at your own pace.', s: 'Entrenamiento interactivo de la plataforma: mira, escucha y practica, a tu ritmo.' },
    caminhos: { p: 'Escolha o caminho', e: 'Choose a track', s: 'Elige el camino' },
    estacoes: { p: 'estações', e: 'stops', s: 'estaciones' },
    comecar: { p: 'Começar', e: 'Start', s: 'Empezar' },
    continuar: { p: 'Continuar', e: 'Continue', s: 'Continuar' },
    rever: { p: 'Rever', e: 'Review', s: 'Repasar' },
    mostrar: { p: '👆 Mostrar na tela', e: '👆 Show me on screen', s: '👆 Mostrar en pantalla' },
    ouvir: { p: '🔊 Ouvir', e: '🔊 Listen', s: '🔊 Escuchar' },
    parar: { p: '⏹ Parar', e: '⏹ Stop', s: '⏹ Detener' },
    missao: { p: 'Missão prática', e: 'Hands-on mission', s: 'Misión práctica' },
    verificar: { p: '✅ Verificar missão', e: '✅ Check mission', s: '✅ Verificar misión' },
    fazer: { p: '🚀 Ir fazer agora', e: '🚀 Do it now', s: '🚀 Hacerlo ahora' },
    entendi: { p: 'Entendi, próxima estação →', e: 'Got it, next stop →', s: 'Entendido, siguiente estación →' },
    concluida: { p: 'Estação concluída', e: 'Stop completed', s: 'Estación completada' },
    missaoOk: { p: 'Missão cumprida! +20 XP', e: 'Mission accomplished! +20 XP', s: '¡Misión cumplida! +20 XP' },
    missaoNao: { p: 'Ainda não encontrei. Faça a missão e verifique de novo.', e: 'Not found yet. Do the mission and check again.', s: 'Aún no lo encuentro. Haz la misión y verifica de nuevo.' },
    voltar: { p: '← Caminhos', e: '← Tracks', s: '← Caminos' },
    anterior: { p: '← Anterior', e: '← Back', s: '← Anterior' },
    proximo: { p: 'Próximo →', e: 'Next →', s: 'Siguiente →' },
    fechar: { p: 'Fechar tour', e: 'Close tour', s: 'Cerrar tour' },
    fim: { p: 'Concluir ✓', e: 'Finish ✓', s: 'Terminar ✓' },
    quiz: { p: '🏁 Desafio final', e: '🏁 Final challenge', s: '🏁 Desafío final' },
    quizTxt: { p: '5 perguntas rápidas. Acertando 4, você ganha o certificado.', e: '5 quick questions. Get 4 right to earn the certificate.', s: '5 preguntas rápidas. Con 4 aciertos, ganas el certificado.' },
    enviarQuiz: { p: 'Ver resultado', e: 'See result', s: 'Ver resultado' },
    aprovado: { p: 'Mandou bem! Certificado liberado.', e: 'Well done! Certificate unlocked.', s: '¡Muy bien! Certificado desbloqueado.' },
    reprovado: { p: 'Quase lá! Revise as estações e tente de novo.', e: 'Almost there! Review the stops and try again.', s: '¡Casi! Repasa las estaciones e inténtalo de nuevo.' },
    cert: { p: '🏅 Baixar certificado (PDF)', e: '🏅 Download certificate (PDF)', s: '🏅 Descargar certificado (PDF)' },
    guia: { p: '📖 Guia completo passo a passo', e: '📖 Full step-by-step guide', s: '📖 Guía completa paso a paso' },
    imprimir: { p: '🖨️ Imprimir / salvar PDF', e: '🖨️ Print / save PDF', s: '🖨️ Imprimir / guardar PDF' },
    previa: { p: 'Prévia: o tour ao vivo acontece dentro do ambiente da escola, quando o master ou a equipe abrem este caminho.', e: 'Preview: the live tour runs inside the school workspace, when the master or the team open this track.', s: 'Vista previa: el tour en vivo ocurre dentro del entorno de la escuela, cuando el máster o el equipo abren esta camino.' },
    semTela: { p: 'Esta parte não está liberada para o seu acesso, então pulei.', e: 'This part is not enabled for your access, so I skipped it.', s: 'Esta parte no está habilitada para tu acceso, así que la salté.' },
    gravar: { p: '🎙️ Gravar minha voz', e: '🎙️ Record my voice', s: '🎙️ Grabar mi voz' },
    regravar: { p: '🎙️ Regravar', e: '🎙️ Re-record', s: '🎙️ Volver a grabar' },
    apagarVoz: { p: '🗑 Usar voz automática', e: '🗑 Use automatic voice', s: '🗑 Usar voz automática' },
    comVoz: { p: '🎙️ Com a sua voz', e: '🎙️ In your voice', s: '🎙️ Con tu voz' },
    vozTitulo: { p: 'Gravar a sua voz', e: 'Record your voice', s: 'Grabar tu voz' },
    vozDica: { p: 'Leia o texto abaixo com calma. Até 3 minutos. Todos que abrirem esta estação neste idioma vão ouvir a sua voz.', e: 'Read the text below calmly. Up to 3 minutes. Everyone who opens this stop in this language will hear your voice.', s: 'Lee el texto de abajo con calma. Hasta 3 minutos. Todos los que abran esta estación en este idioma escucharán tu voz.' },
    comecarGrav: { p: '⏺ Começar a gravar', e: '⏺ Start recording', s: '⏺ Empezar a grabar' },
    pararGrav: { p: '⏹ Parar', e: '⏹ Stop', s: '⏹ Detener' },
    salvarGrav: { p: '✅ Salvar gravação', e: '✅ Save recording', s: '✅ Guardar grabación' },
    cancelar: { p: 'Cancelar', e: 'Cancel', s: 'Cancelar' },
    semMic: { p: 'Não consegui usar o microfone. Libere o microfone para este site no navegador e tente de novo.', e: 'I couldn’t use the microphone. Allow the microphone for this site in the browser and try again.', s: 'No pude usar el micrófono. Permite el micrófono para este sitio en el navegador e inténtalo de nuevo.' },
    salva: { p: 'Gravação salva! Agora o “Ouvir” usa a sua voz.', e: 'Recording saved! “Listen” now uses your voice.', s: '¡Grabación guardada! Ahora “Escuchar” usa tu voz.' },
    removida: { p: 'Gravação removida. Voltou a voz automática.', e: 'Recording removed. Back to the automatic voice.', s: 'Grabación eliminada. Volvió la voz automática.' },
    vozCard: { p: '🔊 Voz da narração', e: '🔊 Narration voice', s: '🔊 Voz de la narración' },
    vozCardTx: { p: 'Escolha uma voz natural (masculina ou feminina) para o “Ouvir”.', e: 'Pick a natural voice (male or female) for “Listen”.', s: 'Elige una voz natural (masculina o femenina) para “Escuchar”.' },
    vozCardDono: { p: 'Você também pode gravar a sua própria voz em cada estação (botão 🎙️). Estações gravadas neste idioma: {n} de {t}.', e: 'You can also record your own voice on each stop (🎙️ button). Stops recorded in this language: {n} of {t}.', s: 'También puedes grabar tu propia voz en cada estación (botón 🎙️). Estaciones grabadas en este idioma: {n} de {t}.' },
    escolherVoz: { p: 'Escolher voz', e: 'Choose voice', s: 'Elegir voz' },
    nivel: { p: 'Nível', e: 'Level', s: 'Nivel' },
    niveis: [{ p: 'Aprendiz', e: 'Apprentice', s: 'Aprendiz' }, { p: 'Explorador', e: 'Explorer', s: 'Explorador' }, { p: 'Especialista', e: 'Specialist', s: 'Especialista' }, { p: 'Mestre da plataforma', e: 'Platform master', s: 'Maestro de la plataforma' }],
    enviar: { p: '📨 Enviar o TLT', e: '📨 Send the TLT', s: '📨 Enviar el TLT' },
    enviarDono: { p: 'Mande para cada dono de escola. Ele entra com o acesso master e encontra o caminho dele no menu 🎯 TLT Fácil.', e: 'Send it to each school owner. They sign in with their master access and find their track in the 🎯 TLT Easy menu.', s: 'Envíalo a cada dueño de escuela. Entra con su acceso máster y encuentra su camino en el menú 🎯 TLT Fácil.' },
    enviarEquipe: { p: 'Mande para a sua equipe. Cada pessoa entra com o próprio acesso e faz o caminho da equipe. Para liberar ou bloquear, use 🛡️ Acesso em Configurações → Equipe.', e: 'Send it to your team. Each person signs in with their own access and takes the team track. To allow or block it, use 🛡️ Access in Settings → Team.', s: 'Envíalo a tu equipo. Cada persona entra con su propio acceso y hace el camino del equipo. Para habilitar o bloquear, usa 🛡️ Acceso en Configuración → Equipo.' },
    copiar: { p: '📋 Copiar convite', e: '📋 Copy invite', s: '📋 Copiar invitación' },
    copiado: { p: 'Convite copiado!', e: 'Invite copied!', s: '¡Invitación copiada!' },
    equipeTlt: { p: 'Sua equipe no TLT', e: 'Your team in the TLT', s: 'Tu equipo en el TLT' },
    semEquipe: { p: 'Ninguém da equipe ainda. Crie os acessos em Configurações → Equipe.', e: 'No team members yet. Create accounts in Settings → Team.', s: 'Aún no hay equipo. Crea los accesos en Configuración → Equipo.' },
    naoIniciou: { p: 'não iniciou', e: 'not started', s: 'no inició' },
    concluiu: { p: 'concluiu 🏅', e: 'completed 🏅', s: 'completó 🏅' },
    passos: { p: 'passos', e: 'steps', s: 'pasos' },
    nomeCert: { p: 'Nome no certificado', e: 'Name on the certificate', s: 'Nombre en el certificado' },
    certTitulo: { p: 'Certificado de conclusão', e: 'Certificate of completion', s: 'Certificado de finalización' },
    certTexto: { p: 'concluiu o treinamento TLT Fácil da plataforma Evolution America — caminho', e: 'has completed the Evolution America platform TLT Easy training — track', s: 'completó el entrenamiento TLT Fácil de la plataforma Evolution America — camino' },
    certNota: { p: 'Nota no desafio final', e: 'Final challenge score', s: 'Nota en el desafío final' },
    invite: {
      p: 'Olá! 👋 Preparei um treinamento rápido e interativo da plataforma Evolution America.\n\n1) Entre em: {link}\n2) Use o seu usuário e senha\n3) Abra o menu 🎯 TLT Fácil e comece pelo caminho "{caminho}"\n\nSão poucos minutos: a própria plataforma acende cada botão e mostra o que fazer.',
      e: 'Hi! 👋 Here is a quick, interactive training for the Evolution America platform.\n\n1) Go to: {link}\n2) Sign in with your username and password\n3) Open the 🎯 TLT Easy menu and start the "{caminho}" track\n\nIt only takes a few minutes: the platform itself lights up each button and shows you what to do.',
      s: '¡Hola! 👋 Preparé un entrenamiento rápido e interactivo de la plataforma Evolution America.\n\n1) Entra en: {link}\n2) Usa tu usuario y contraseña\n3) Abre el menú 🎯 TLT Fácil y empieza por el camino "{caminho}"\n\nSon pocos minutos: la propia plataforma ilumina cada botón y te muestra qué hacer.',
    },
  };

  /* ---------------- conteúdo dos caminhos ---------------- */
  const sel1 = (s) => s; // marcador de seletor
  const TRILHAS = {
    dono: {
      ctx: 'owner', ic: '👑', cor: '#d4af37',
      nome: { p: 'Dono da plataforma', e: 'Platform owner', s: 'Dueño de la plataforma' },
      desc: { p: 'Escolas, cursos à venda, níveis de acesso e segurança.', e: 'Schools, courses for sale, access levels and security.', s: 'Escuelas, cursos a la venta, niveles de acceso y seguridad.' },
      est: [
        { id: 'painel', ic: '🧭', t: { p: 'Seu painel de comando', e: 'Your command center', s: 'Tu centro de mando' },
          h: { p: 'Aqui você enxerga todas as escolas, vende cursos e controla quem entra. Nada desta área aparece para as escolas.', e: 'Here you see every school, sell courses and control who gets in. Nothing in this area is visible to the schools.', s: 'Aquí ves todas las escuelas, vendes cursos y controlas quién entra. Nada de esta área es visible para las escuelas.' },
          tour: [
            { go: 'goToOwnerSchools', sel: sel1('#view-owner-shell .sb-nav'), t: { p: 'Este é o seu menu: Escolas, Cursos (produtos), TLT Fácil, Sugestões e Log de auditoria.', e: 'This is your menu: Schools, Courses (products), TLT Easy, Suggestions and Audit log.', s: 'Este es tu menú: Escuelas, Cursos (productos), TLT Fácil, Sugerencias y Registro de auditoría.' } },
            { sel: '#owner-schools-stats', t: { p: 'Os números da plataforma, sempre atualizados: escolas, turmas, estudantes e cursos à venda.', e: 'Platform numbers, always up to date: schools, classes, students and courses for sale.', s: 'Los números de la plataforma, siempre al día: escuelas, grupos, estudiantes y cursos a la venta.' } },
          ] },
        { id: 'escola', ic: '🏫', t: { p: 'Cadastrar uma escola', e: 'Register a school', s: 'Registrar una escuela' },
          h: { p: 'Cada escola nasce com o dono dela no nível master. No mesmo formulário você marca os cursos que ela contratou. Ao salvar, a plataforma já monta a mensagem com link, usuário e senha provisória para enviar.', e: 'Each school is created with its owner at master level. In the same form you tick the courses it bought. When you save, the platform builds the message with the link, username and temporary password to send.', s: 'Cada escuela nace con su dueño en nivel máster. En el mismo formulario marcas los cursos que contrató. Al guardar, la plataforma arma el mensaje con enlace, usuario y contraseña provisional para enviar.' },
          tour: [
            { go: 'goToOwnerSchools', sel: '#owner-view-schools .course-hero', t: { p: 'Preencha a escola e o dono (master). A senha é provisória: no 1º acesso ele cria a dele.', e: 'Fill in the school and its owner (master). The password is temporary: on first sign-in they create their own.', s: 'Completa la escuela y el dueño (máster). La contraseña es provisional: en el primer acceso crea la suya.' } },
            { sel: '#owner-new-school-courses', t: { p: 'Marque só os cursos que a escola comprou. Cada curso é um produto.', e: 'Tick only the courses the school bought. Each course is a product.', s: 'Marca solo los cursos que la escuela compró. Cada curso es un producto.' } },
            { sel: '#owner-schools-list', t: { p: 'A escola fica registrada aqui na hora. Toque nela para ver os detalhes.', e: 'The school is registered here right away. Tap it to see the details.', s: 'La escuela queda registrada aquí al instante. Tócala para ver los detalles.' } },
          ],
          missao: { t: { p: 'Cadastre uma escola (pode ser de teste).', e: 'Register a school (a test one is fine).', s: 'Registra una escuela (puede ser de prueba).' }, go: 'goToOwnerSchools', check: async () => ((await apiFetch('/owner/schools')).schools || []).length > 0 } },
        { id: 'cursos', ic: '📦', t: { p: 'Cursos são produtos', e: 'Courses are products', s: 'Los cursos son productos' },
          h: { p: 'O catálogo fica em Cursos (produtos). Os 6 níveis do caminho de IA já estão prontos para vender. Criou um curso novo? Ele entra "Em preparação" e você já pode vendê-lo e liberá-lo; o conteúdo é publicado pela Evolution America.', e: 'The catalog is in Courses (products). The 6 levels of the AI track are ready to sell. Created a new course? It starts as "In preparation" and you can already sell and assign it; the content is published by Evolution America.', s: 'El catálogo está en Cursos (productos). Los 6 niveles de el camino de IA ya están listos para vender. ¿Creaste un curso nuevo? Entra "En preparación" y ya puedes venderlo y asignarlo; el contenido lo publica Evolution America.' },
          tour: [
            { go: 'goToOwnerCourses', sel: '#owner-courses-list', t: { p: 'Cada cartão mostra o curso, para quem é e quantas escolas contrataram.', e: 'Each card shows the course, who it is for and how many schools bought it.', s: 'Cada tarjeta muestra el curso, para quién es y cuántas escuelas lo contrataron.' } },
            { sel: '#owner-view-courses .hero-actions', t: { p: 'Aqui você cria um curso novo, com nome em português, inglês e espanhol.', e: 'Here you create a new course, with its name in Portuguese, English and Spanish.', s: 'Aquí creas un curso nuevo, con nombre en portugués, inglés y español.' } },
          ],
          missao: { t: { p: 'Abra o catálogo de cursos.', e: 'Open the course catalog.', s: 'Abre el catálogo de cursos.' }, go: 'goToOwnerCourses', check: async () => VISITOU.has('cursos') } },
        { id: 'liberar', ic: '🔓', t: { p: 'Liberar cursos para uma escola', e: 'Assign courses to a school', s: 'Asignar cursos a una escuela' },
          h: { p: 'Abra uma escola e marque os cursos contratados. Curso novo chega ligado no ambiente dela; curso desmarcado sai, mas o progresso dos estudantes fica guardado.', e: 'Open a school and tick the courses it bought. A new course arrives turned on in its workspace; an unticked course leaves, but student progress is kept.', s: 'Abre una escuela y marca los cursos contratados. El curso nuevo llega activado en su entorno; el curso desmarcado sale, pero el progreso de los estudiantes se guarda.' },
          tour: [
            { go: 'abrePrimeiraEscola', sel: '#owner-school-licenses', t: { p: 'Estes são os cursos desta escola. Marque, desmarque e toque em "Salvar cursos da escola".', e: 'These are this school’s courses. Tick, untick and tap “Save school courses”.', s: 'Estos son los cursos de esta escuela. Marca, desmarca y toca “Guardar cursos de la escuela”.' } },
          ],
          missao: { t: { p: 'Abra o detalhe de uma escola.', e: 'Open a school’s details.', s: 'Abre el detalle de una escuela.' }, go: 'goToOwnerSchools', check: async () => VISITOU.has('detalhe') } },
        { id: 'master', ic: '👑', t: { p: 'Nível master do dono da escola', e: 'The school owner’s master level', s: 'Nivel máster del dueño de la escuela' },
          h: { p: 'O master da escola cria funcionários, libera senhas, pausa acessos e liga os cursos contratados. Você pode dar ou tirar o nível master e criar um segundo acesso master, como um sócio.', e: 'The school master creates staff accounts, issues passwords, pauses access and turns on the purchased courses. You can grant or remove master level and create a second master account, like a business partner.', s: 'El máster de la escuela crea funcionarios, libera contraseñas, pausa accesos y activa los cursos contratados. Puedes dar o quitar el nivel máster y crear un segundo acceso máster, como un socio.' },
          tour: [
            { go: 'abrePrimeiraEscola', sel: '#owner-school-users', t: { p: 'Todos os acessos da escola. Use "👑 Dar nível master" ou "Tirar master".', e: 'All of the school’s accounts. Use “👑 Grant master level” or “Remove master”.', s: 'Todos los accesos de la escuela. Usa “👑 Dar nivel máster” o “Quitar máster”.' } },
            { sel: '#owner-view-school-detail .btn-ghost[onclick="ownerNewSchoolUser()"]', t: { p: 'Crie outro acesso master (por exemplo, o sócio). A mensagem com os dados sai pronta.', e: 'Create another master account (for example, a partner). The message with the details is ready to send.', s: 'Crea otro acceso máster (por ejemplo, el socio). El mensaje con los datos sale listo.' } },
          ] },
        { id: 'controle', ic: '🛡️', t: { p: 'Suspender, reativar e trocar login', e: 'Suspend, reactivate and change logins', s: 'Suspender, reactivar y cambiar el inicio de sesión' },
          h: { p: 'Escola em atraso? Suspenda o acesso com um toque e reative quando quiser. O login de qualquer pessoa da escola só você troca. Excluir escola apaga tudo dela: use só com certeza.', e: 'School behind on payments? Suspend access with one tap and reactivate whenever you want. Only you can change anyone’s login at a school. Deleting a school erases all of its data: only do it if you are sure.', s: '¿Escuela atrasada? Suspende el acceso con un toque y reactívalo cuando quieras. El inicio de sesión de cualquier persona de la escuela solo lo cambias tú. Eliminar una escuela borra todo: úsalo solo si estás seguro.' },
          tour: [{ go: 'abrePrimeiraEscola', sel: '#owner-school-status-box', t: { p: 'Situação da escola e os botões de suspender, reativar e excluir.', e: 'The school’s status and the suspend, reactivate and delete buttons.', s: 'Situación de la escuela y los botones de suspender, reactivar y eliminar.' } }] },
        { id: 'auditoria', ic: '🕵️', t: { p: 'Sugestões e log privado', e: 'Suggestions and private log', s: 'Sugerencias y registro privado' },
          h: { p: 'As escolas mandam sugestões e você decide o que entra. Cada acesso seu a dados de uma escola fica no log privado; a escola nunca é avisada.', e: 'Schools send suggestions and you decide what goes in. Every time you access a school’s data it goes into the private log; the school is never notified.', s: 'Las escuelas envían sugerencias y tú decides qué entra. Cada acceso tuyo a datos de una escuela queda en el registro privado; la escuela nunca recibe aviso.' },
          tour: [
            { sel: '#view-owner-shell [data-ownernav="suggestions"]', t: { p: 'Sugestões enviadas pelas escolas.', e: 'Suggestions sent by schools.', s: 'Sugerencias enviadas por las escuelas.' } },
            { go: 'goToOwnerLog', sel: '#owner-view-log .page-head', t: { p: 'Seu log de auditoria: só você vê.', e: 'Your audit log: only you can see it.', s: 'Tu registro de auditoría: solo tú lo ves.' } },
          ] },
        { id: 'seguranca', ic: '💾', t: { p: 'Segurança e preferências', e: 'Security and preferences', s: 'Seguridad y preferencias' },
          h: { p: 'Baixe a cópia de segurança, troque sua senha, mude o idioma (PT, EN, ES) e escolha tela clara ou escura. Se o aviso de disco permanente aparecer em Escolas, siga os 3 passos dele no Railway.', e: 'Download the backup, change your password, switch the language (PT, EN, ES) and pick a light or dark screen. If the permanent storage warning shows up in Schools, follow its 3 steps in Railway.', s: 'Descarga la copia de seguridad, cambia tu contraseña, cambia el idioma (PT, EN, ES) y elige pantalla clara u oscura. Si aparece el aviso de disco permanente en Escuelas, sigue sus 3 pasos en Railway.' },
          tour: [
            { go: 'goToOwnerSchools', sel: '#view-owner-shell .sb-foot', t: { p: 'Cópia de segurança, trocar senha e sair.', e: 'Backup, change password and sign out.', s: 'Copia de seguridad, cambiar contraseña y salir.' } },
            { sel: '#view-owner-shell .topbar .ea-tema-b', t: { p: 'Tela clara ou escura: toque para trocar. Fica salvo no aparelho.', e: 'Light or dark screen: tap to switch. It is saved on the device.', s: 'Pantalla clara u oscura: toca para cambiar. Queda guardado en el dispositivo.' } },
            { sel: '#view-owner-shell .topbar .ea-lang', t: { p: 'Idioma: português, inglês ou espanhol.', e: 'Language: Portuguese, English or Spanish.', s: 'Idioma: portugués, inglés o español.' } },
          ] },
        { id: 'convite', ic: '📨', t: { p: 'Treinar os donos de escola', e: 'Train the school owners', s: 'Capacitar a los dueños de escuela' },
          h: { p: 'Cada dono de escola tem a própria caminho no TLT Fácil, com tour ao vivo dentro do ambiente dele. Use "📨 Enviar o TLT" nesta página para mandar o convite por WhatsApp.', e: 'Each school owner has their own TLT Easy track, with a live tour inside their workspace. Use “📨 Send the TLT” on this page to send the invite on WhatsApp.', s: 'Cada dueño de escuela tiene su propia camino en el TLT Fácil, con tour en vivo dentro de su entorno. Usa “📨 Enviar el TLT” en esta página para mandar la invitación por WhatsApp.' },
          tour: [{ sel: '#view-owner-shell [data-ownernav="tlt"]', t: { p: 'Volte aqui sempre que quiser rever ou enviar o treinamento.', e: 'Come back here whenever you want to review or send the training.', s: 'Vuelve aquí cuando quieras repasar o enviar el entrenamiento.' } }] },
      ],
      quiz: [
        { q: { p: 'Quem cadastra uma escola nova na plataforma?', e: 'Who registers a new school on the platform?', s: '¿Quién registra una escuela nueva en la plataforma?' }, o: [{ p: 'Só o Painel Evolution (você)', e: 'Only the Evolution Panel (you)', s: 'Solo el Panel Evolution (tú)' }, { p: 'O master da escola', e: 'The school master', s: 'El máster de la escuela' }, { p: 'Qualquer professor', e: 'Any teacher', s: 'Cualquier profesor' }], c: 0 },
        { q: { p: 'Um curso novo criado no catálogo entra como:', e: 'A new course created in the catalog starts as:', s: 'Un curso nuevo creado en el catálogo entra como:' }, o: [{ p: 'Ligado para todas as escolas', e: 'Turned on for every school', s: 'Activado para todas las escuelas' }, { p: 'Em preparação', e: 'In preparation', s: 'En preparación' }, { p: 'Arquivado', e: 'Archived', s: 'Archivado' }], c: 1 },
        { q: { p: 'Se você desmarca um curso de uma escola:', e: 'If you untick a course for a school:', s: 'Si desmarcas un curso de una escuela:' }, o: [{ p: 'Os estudantes perdem todo o progresso', e: 'Students lose all their progress', s: 'Los estudiantes pierden todo el progreso' }, { p: 'Nada muda', e: 'Nothing changes', s: 'Nada cambia' }, { p: 'Ele sai do ambiente da escola e o progresso fica guardado', e: 'It leaves the school workspace and progress is kept', s: 'Sale del entorno de la escuela y el progreso se guarda' }], c: 2 },
        { q: { p: 'Quem pode dar o nível master a alguém da escola?', e: 'Who can grant master level to someone at a school?', s: '¿Quién puede dar el nivel máster a alguien de la escuela?' }, o: [{ p: 'Você, no detalhe da escola', e: 'You, in the school details', s: 'Tú, en el detalle de la escuela' }, { p: 'O professor', e: 'The teacher', s: 'El profesor' }, { p: 'O estudante', e: 'The student', s: 'El estudiante' }], c: 0 },
        { q: { p: 'Para os dados nunca sumirem no Railway, é preciso:', e: 'To make sure data never disappears on Railway, you need:', s: 'Para que los datos nunca desaparezcan en Railway, hace falta:' }, o: [{ p: 'Trocar o idioma', e: 'To change the language', s: 'Cambiar el idioma' }, { p: 'Um Volume em /data e a variável DATA_DIR=/data', e: 'A Volume at /data and the variable DATA_DIR=/data', s: 'Un Volume en /data y la variable DATA_DIR=/data' }, { p: 'Suspender a escola', e: 'To suspend the school', s: 'Suspender la escuela' }], c: 1 },
      ],
    },

    master: {
      ctx: 'school', ic: '🏫', cor: '#1c9599',
      nome: { p: 'Master da escola', e: 'School master', s: 'Máster de la escuela' },
      desc: { p: 'Cursos ligados, equipe, senhas, turmas e acompanhamento.', e: 'Active courses, team, passwords, classes and follow-up.', s: 'Cursos activos, equipo, contraseñas, grupos y seguimiento.' },
      est: [
        { id: 'boas-vindas', ic: '👋', t: { p: 'Bem-vindo ao ambiente da sua escola', e: 'Welcome to your school workspace', s: 'Bienvenido al entorno de tu escuela' },
          h: { p: 'Você é o master: tem acesso total à sua escola. Ninguém de outra escola vê os seus dados.', e: 'You are the master: you have full access to your school. No one from another school can see your data.', s: 'Eres el máster: tienes acceso total a tu escuela. Nadie de otra escuela ve tus datos.' },
          tour: [
            { go: 'goToHub', sel: '#app-shell .sb-nav', t: { p: 'O menu da escola: HUB, Turmas, Dúvidas, EVO IA, Relatórios, Configurações e este TLT.', e: 'The school menu: HUB, Classes, Questions, EVO AI, Reports, Settings and this TLT.', s: 'El menú de la escuela: HUB, Grupos, Dudas, EVO IA, Informes, Configuración y este TLT.' } },
            { sel: '#course-grid .course-card', t: { p: 'O HUB mostra os cursos e quantos níveis estão liberados na sua escola.', e: 'The HUB shows the courses and how many levels are turned on at your school.', s: 'El HUB muestra los cursos y cuántos niveles están habilitados en tu escuela.' } },
          ] },
        { id: 'cursos', ic: '📦', t: { p: 'Ligue os cursos que vai usar', e: 'Turn on the courses you will use', s: 'Activa los cursos que vas a usar' },
          h: { p: 'Em Configurações → Cursos da escola aparecem os cursos que a sua escola contratou. Ligue só o que vai usar agora. Desligar não apaga nada: o progresso volta quando você ligar de novo.', e: 'In Settings → School courses you’ll find the courses your school bought. Turn on only what you’ll use now. Turning one off erases nothing: progress comes back when you turn it on again.', s: 'En Configuración → Cursos de la escuela aparecen los cursos que tu escuela contrató. Activa solo lo que vas a usar ahora. Desactivar no borra nada: el progreso vuelve cuando lo actives de nuevo.' },
          tour: [{ go: 'goToConfig', sel: '#config-courses-section', t: { p: 'Toque no botão de cada curso para ligar ou desligar.', e: 'Tap each course’s switch to turn it on or off.', s: 'Toca el botón de cada curso para activarlo o desactivarlo.' } }],
          missao: { t: { p: 'Deixe pelo menos um curso ligado.', e: 'Keep at least one course turned on.', s: 'Deja al menos un curso activado.' }, go: 'goToConfig', check: async () => ((await apiFetch('/schools/courses')).modules || []).length > 0 } },
        { id: 'equipe', ic: '👥', t: { p: 'Monte a sua equipe', e: 'Build your team', s: 'Arma tu equipo' },
          h: { p: 'Crie o acesso de cada funcionário com a função (coordenação, professor ou secretaria) e as áreas que ele pode ver. A plataforma gera a senha provisória e a mensagem pronta para enviar por WhatsApp.', e: 'Create each staff member’s account with their role (coordination, teacher or front office) and the areas they can see. The platform creates the temporary password and a ready-to-send WhatsApp message.', s: 'Crea el acceso de cada funcionario con su función (coordinación, profesor o secretaría) y las áreas que puede ver. La plataforma genera la contraseña provisional y el mensaje listo para enviar por WhatsApp.' },
          tour: [
            { go: 'goToConfig', sel: '#config-team-section', t: { p: 'Aqui fica toda a sua equipe.', e: 'Your whole team lives here.', s: 'Aquí está todo tu equipo.' } },
            { sel: '#config-team-section .btn-gold', t: { p: 'Toque em "+ Novo funcionário" para criar um acesso.', e: 'Tap “+ New staff member” to create an account.', s: 'Toca “+ Nuevo funcionario” para crear un acceso.' } },
          ],
          missao: { t: { p: 'Cadastre um funcionário (pode ser de teste).', e: 'Add a staff member (a test one is fine).', s: 'Registra un funcionario (puede ser de prueba).' }, go: 'goToConfig', check: async () => ((await apiFetch('/schools/users')).users || []).some(u => u.role !== 'admin') } },
        { id: 'senhas', ic: '🔑', t: { p: 'Senhas e acessos no seu controle', e: 'Passwords and access under your control', s: 'Contraseñas y accesos bajo tu control' },
          h: { p: 'Alguém esqueceu a senha? Use "🔑 Liberar senha". Saiu da escola? "⏸ Pausar" bloqueia na hora, sem apagar nada. "🛡️ Acesso" escolhe as áreas de cada pessoa.', e: 'Someone forgot their password? Use “🔑 Issue password”. Left the school? “⏸ Pause” blocks them right away without erasing anything. “🛡️ Access” chooses each person’s areas.', s: '¿Alguien olvidó la contraseña? Usa “🔑 Liberar contraseña”. ¿Salió de la escuela? “⏸ Pausar” bloquea al instante, sin borrar nada. “🛡️ Acceso” elige las áreas de cada persona.' },
          tour: [{ go: 'goToConfig', sel: '#school-team-list', t: { p: 'Os botões de cada pessoa ficam na linha dela.', e: 'Each person’s buttons are on their row.', s: 'Los botones de cada persona están en su fila.' } }] },
        { id: 'turmas', ic: '🎓', t: { p: 'Turmas e matrículas', e: 'Classes and enrollment', s: 'Grupos e inscripciones' },
          h: { p: 'Crie a turma, matricule o estudante e escolha o nível. Não sabe o nível? O teste de nivelamento sugere o melhor ponto de partida — só entre os níveis liberados.', e: 'Create the class, enroll the student and choose the level. Not sure which level? The placement test suggests the best starting point — only among the levels that are turned on.', s: 'Crea el grupo, inscribe al estudiante y elige el nivel. ¿No sabes el nivel? La prueba de nivelación sugiere el mejor punto de partida, solo entre los niveles habilitados.' },
          tour: [{ go: 'goToTurmas', sel: '#view-turmas .hero-actions', t: { p: 'Comece por "+ Criar nova turma".', e: 'Start with “+ Create new class”.', s: 'Empieza por “+ Crear nuevo grupo”.' } }],
          missao: { t: { p: 'Crie uma turma.', e: 'Create a class.', s: 'Crea un grupo.' }, go: 'goToTurmas', check: async () => ((await apiFetch('/classes')).classes || []).length > 0 } },
        { id: 'sinta', ic: '🚀', t: { p: 'Sinta na pele: a IA de verdade em cada aula', e: 'Feel it for real: real AI in every lesson', s: 'Vívelo en carne propia: IA de verdad en cada clase' },
          h: { p: 'Na aba Cinestésico de cada aula aparece o quadro 🚀 Sinta na pele: um botão que abre direto uma ferramenta real e gratuita (Quick, Draw!, AutoDraw, Teachable Machine, Google Lens, Planilhas, Gemini ou ChatGPT) ou um desafio do Laboratório, com a missão da aula, o passo a passo e uma pergunta para o estudante pensar no que sentiu. Exemplo: na Aula 1 do IA Explorer a criança joga Quick, Draw! e conta quantas vezes a IA adivinhou o desenho. Ferramentas que pedem conta a partir de 13 anos trazem o aviso para fazer com a família ou com o professor no projetor.', e: 'In the Hands-on tab of every lesson there is the 🚀 Feel it for real box: a button that opens a real free tool (Quick, Draw!, AutoDraw, Teachable Machine, Google Lens, Sheets, Gemini or ChatGPT) or a Lab challenge, with the lesson mission, the steps and a question about how the student felt. Example: in AI Explorer Lesson 1 the child plays Quick, Draw! and counts how many times the AI guessed the drawing. Tools that need an account from age 13 show a note to do it with family or with the teacher on the projector.', s: 'En la pestaña Kinestésico de cada clase aparece el recuadro 🚀 Vívelo en carne propia: un botón que abre una herramienta real y gratuita (Quick, Draw!, AutoDraw, Teachable Machine, Google Lens, Hojas de cálculo, Gemini o ChatGPT) o un desafío del Laboratorio, con la misión de la clase, el paso a paso y una pregunta sobre lo que sintió el estudiante. Ejemplo: en la Clase 1 de IA Explorer el niño juega Quick, Draw! y cuenta cuántas veces la IA adivinó el dibujo. Las herramientas que piden cuenta desde los 13 años avisan que se haga con la familia o con el profesor en el proyector.' },
          tour: [{ sel: '#app-shell [data-nav="turmas"]', t: { p: 'Abra uma aula e toque na aba Cinestésico para ver o quadro 🚀 Sinta na pele.', e: 'Open a lesson and tap the Hands-on tab to see the 🚀 Feel it for real box.', s: 'Abre una clase y toca la pestaña Kinestésico para ver el recuadro 🚀 Vívelo en carne propia.' } }] },
        { id: 'missao', ic: '🎮', t: { p: 'Missão interativa: a atividade prática virou jogo', e: 'Interactive mission: the hands-on activity became a game', s: 'Misión interactiva: la actividad práctica se volvió juego' },
          h: { p: 'Na aba Cinestésico, cada etapa da Atividade prática ganhou uma ação de verdade: escolher e abrir o app (rede social, vídeos, música, mapa, e-mail ou compras), responder o desafio com resposta na hora, anotar os achados, escolher o que mais surpreendeu e mandar a frase pelo WhatsApp. Cada etapa vale +20 XP, as estrelas acendem e, no fim, vem a medalha 🏅 com +50 XP de bônus e confete. Fica salvo no aparelho: o estudante volta e continua de onde parou. Exemplo: na Aula 1 do IA Explorer, o estudante abre o YouTube, registra "um vídeo de futebol", acerta que foi um padrão calculado e envia a frase para a família.', e: 'In the Hands-on tab, every step of the activity now has a real action: pick and open the app (social media, videos, music, map, email or shopping), answer the challenge with instant feedback, write down findings, choose the most surprising one and send the sentence on WhatsApp. Each step is worth +20 XP, stars light up and at the end comes the 🏅 medal with a +50 XP bonus and confetti. It is saved on the device: the student comes back and continues. Example: in AI Explorer Lesson 1, the student opens YouTube, saves "a soccer video", gets that it was a calculated pattern and sends the sentence to the family.', s: 'En la pestaña Kinestésico, cada etapa de la actividad ahora tiene una acción real: elegir y abrir la app (red social, videos, música, mapa, correo o compras), responder el desafío con respuesta al instante, anotar los hallazgos, elegir el más sorprendente y enviar la frase por WhatsApp. Cada etapa vale +20 XP, las estrellas se encienden y al final llega la medalla 🏅 con +50 XP de bonificación y confeti. Queda guardado en el dispositivo: el estudiante vuelve y continúa. Ejemplo: en la Clase 1 de IA Explorer, el estudiante abre YouTube, registra "un video de fútbol", acierta que fue un patrón calculado y envía la frase a la familia.' },
          tour: [{ sel: '#app-shell [data-nav="turmas"]', t: { p: 'Abra uma aula e toque na aba Cinestésico: a 🎮 Missão fica na Atividade prática.', e: 'Open a lesson and tap the Hands-on tab: the 🎮 Mission is in the activity.', s: 'Abre una clase y toca la pestaña Kinestésico: la 🎮 Misión está en la actividad.' } }] },
        { id: 'videos', ic: '🎬', t: { p: 'Vídeos das aulas: desenho do EVO e vídeo próprio', e: 'Lesson videos: EVO cartoon and own video', s: 'Videos de las clases: dibujo de EVO y video propio' },
          h: { p: 'Toda aula já vem com vídeo, nos 3 idiomas. No nível Fácil do IA Explorer (crianças) aparece um 🎨 desenho animado com o EVO de corpo, falando com a boca sincronizada e a voz da campanha, um por aula e sobre o assunto daquela aula (Aula 1: o que é IA; Aula 2: como as máquinas aprendem; Aula 3: dados, algoritmos e modelos; Aula 4: a IA que cria; Aula 5: laboratório do cientista). Nos outros cursos, o Fácil mostra um 🟢 vídeo com palavras do dia a dia e uma missão curta, o Intermediário mostra o 🎬 vídeo da aula e o Difícil mostra um 🔴 vídeo próprio, com roteiro mais aprofundado (termos técnicos explicados, exemplo real, limites) e um desafio no final. Quer outro vídeo? Na aula, toque em Colocar vídeo e cole o link do YouTube; o seu vale mais que o nosso, e ↺ volta ao original. Exemplo: na Aula 1 do Fácil a criança assiste ao EVO explicando que a IA acha padrões, como as listras da zebra.', e: 'Every lesson already has a video, in all 3 languages. In the Easy level of AI Explorer (children) a 🎨 cartoon shows up with EVO’s body on screen, talking with synced mouth and the campaign voice, one per lesson and about that lesson’s topic (Lesson 1: what AI is; Lesson 2: how machines learn; Lesson 3: data, algorithms and models; Lesson 4: AI that creates; Lesson 5: the scientist’s lab). In the other courses, Easy shows a 🟢 video in everyday words with a short mission, Intermediate shows the 🎬 lesson video and Advanced shows its own 🔴 video, with a deeper script (technical terms explained, a real example, limits) and a challenge at the end. Want another video? In the lesson, tap Add video and paste the YouTube link; yours takes priority and ↺ goes back to the original. Example: in Easy Lesson 1 the child watches EVO explain that AI finds patterns, like a zebra’s stripes.', s: 'Toda clase ya trae video, en los 3 idiomas. En el nivel Fácil de IA Explorer (niños) aparece un 🎨 dibujo animado con EVO de cuerpo, hablando con la boca sincronizada y la voz de la campaña, uno por clase y sobre el tema de esa clase (Clase 1: qué es la IA; Clase 2: cómo aprenden las máquinas; Clase 3: datos, algoritmos y modelos; Clase 4: la IA que crea; Clase 5: el laboratorio del científico). En los demás cursos, el Fácil muestra un 🟢 video con palabras cotidianas y una misión corta, el Intermedio muestra el 🎬 video de la clase y el Difícil muestra un 🔴 video propio, con un guion más profundo (términos técnicos explicados, ejemplo real, límites) y un desafío al final. ¿Quieres otro video? En la clase, toca Poner video y pega el enlace de YouTube; el tuyo vale más que el nuestro y ↺ vuelve al original. Ejemplo: en la Clase 1 del Fácil el niño ve a EVO explicar que la IA encuentra patrones, como las rayas de la cebra.' },
          tour: [{ sel: '#app-shell [data-nav="turmas"]', t: { p: 'Abra uma aula: o vídeo fica logo no começo.', e: 'Open a lesson: the video is right at the top.', s: 'Abre una clase: el video está al comienzo.' } }] },
        { id: 'laboratorio', ic: '🧪', t: { p: 'Laboratório de IA: aprender brincando', e: 'AI Lab: learn by playing', s: 'Laboratorio de IA: aprender jugando' },
          h: { p: 'No Ambiente Virtual do Estudante há 4 desafios interativos, um para cada fase: 🤖 Ensine o EVO (IA Explorer), ✍️ Laboratório de prompt (IA Builder), 🔎 Detetive de fatos (IA Creator) e 🔗 Monte o fluxo (IA Professional em diante). Cada um abre quando o estudante chega ao curso. Vencer com 70% ou mais vale +10 pontos, uma vez. Exemplo: no Ensine o EVO, a criança separa frutas, verduras, legumes, raízes e bulbos (a batata-doce é raiz tuberosa, chamada de legume no dia a dia); se ensinar que a alface é fruta, no teste o robô erra e ela descobre que a IA aprende com os exemplos que recebe. Sugestão: use em sala, no projetor, como aquecimento da aula.', e: 'The Student Virtual Environment has 4 interactive challenges, one per stage: 🤖 Teach EVO (AI Explorer), ✍️ Prompt lab (AI Builder), 🔎 Fact detective (AI Creator) and 🔗 Build the flow (AI Professional onwards). Each opens when the student reaches the course. Winning with 70% or more earns +10 points, once. Example: in Teach EVO, a child says lettuce is a fruit; in the test the robot fails and she finds out AI learns from the examples it gets. Tip: use it in class, on the projector, as a warm-up.', s: 'En el Ambiente Virtual del Estudiante hay 4 desafíos interactivos, uno por fase: 🤖 Enseña a EVO (IA Explorer), ✍️ Laboratorio de prompt (IA Builder), 🔎 Detective de datos (IA Creator) y 🔗 Arma el flujo (IA Professional en adelante). Cada uno se abre cuando el estudiante llega al curso. Ganar con 70% o más vale +10 puntos, una vez. Ejemplo: en Enseña a EVO, la niña dice que la lechuga es fruta; en la prueba el robot falla y ella descubre que la IA aprende con los ejemplos que recibe. Consejo: úsalo en clase, en el proyector, como calentamiento.' },
          tour: [{ sel: '#app-shell [data-nav="turmas"]', t: { p: 'O Laboratório aparece para o estudante, logo abaixo do curso atual.', e: 'The Lab shows up for the student, right below the current course.', s: 'El Laboratorio aparece para el estudiante, justo debajo del curso actual.' } }] },
        { id: 'projetos', ic: '🎯', t: { p: 'Projeto do curso: avaliar a missão prática', e: 'Course project: review the hands-on mission', s: 'Proyecto del curso: evaluar la misión práctica' },
          h: { p: 'Cada curso tem uma missão prática. Quando o estudante aprova o checkpoint de todas as aulas, ele envia o projeto (texto e foto ou PDF). Em Turmas, abra a turma e toque em 🎯 Projetos: os que esperam avaliação aparecem primeiro. Leia, confira os 3 critérios, escolha um emoji e toque em ✅ Aprovar (o estudante ganha 40 pontos e, com a prova aprovada, o certificado do curso sai na hora; sem projeto aprovado não há certificado) ou ↩ Pedir ajuste (diga o que melhorar). Exemplo: no IA Explorer, a Ana desenha o robô "Rega Fácil"; você pede 💡 "Conte uma regra de segurança"; ela reenvia e você aprova com 🏆. Tudo fica no histórico.', e: 'Each course has a hands-on mission. When the student passes the checkpoint of every lesson, they send the project (text and photo or PDF). In Classes, open the class and tap 🎯 Projects: those waiting for review come first. Read, check the 3 criteria, pick an emoji and tap ✅ Approve (the student earns 40 points and, with the exam passed, the course certificate is issued right away; no approved project, no certificate) or ↩ Ask for a change (say what to improve). Example: in AI Explorer, Ana draws the "Easy Water" robot; you ask 💡 "Tell a safety rule"; she resends and you approve with 🏆. Everything stays in the history.', s: 'Cada curso tiene una misión práctica. Cuando el estudiante aprueba el checkpoint de todas las clases, envía el proyecto (texto y foto o PDF). En Grupos, abre el grupo y toca 🎯 Proyectos: los que esperan evaluación aparecen primero. Lee, revisa los 3 criterios, elige un emoji y toca ✅ Aprobar (el estudiante gana 40 puntos y, con el examen aprobado, el certificado del curso sale al instante; sin proyecto aprobado no hay certificado) o ↩ Pedir ajuste (di qué mejorar). Ejemplo: en IA Explorer, Ana dibuja el robot "Riego Fácil"; pides 💡 "Cuenta una regla de seguridad"; ella reenvía y apruebas con 🏆. Todo queda en el historial.' },
          tour: [{ sel: '#app-shell [data-nav="turmas"]', t: { p: 'Abra a turma: o botão 🎯 Projetos mostra quantos esperam avaliação.', e: 'Open the class: the 🎯 Projects button shows how many are waiting for review.', s: 'Abre el grupo: el botón 🎯 Proyectos muestra cuántos esperan evaluación.' } }] },
        { id: 'incentivo', ic: '🌟', t: { p: 'Incentivo: elogios, pontos e ranking', e: 'Encouragement: praise, points and ranking', s: 'Incentivo: elogios, puntos y ranking' },
          h: { p: 'Em Turmas, abra o estudante e use 🌟 Incentivo: escolha um emoji (❤️ 👏 🌟 🚀 💡 🏆), escreva um recado curto e toque em Enviar elogio. Exemplo: 🚀 "Você refez o checkpoint até acertar, parabéns pela persistência!". O estudante vê na hora, ganha pontos, sobe no 🏆 Ranking da turma e conquista selos simbólicos (Bronze 50, Prata 150, Ouro 300, Diamante 600). Quem mais recebe elogios na semana vira a ⭐ Estrela da Semana. Dica: elogie o esforço, não só a nota.', e: 'In Classes, open the student and use 🌟 Encouragement: pick an emoji (❤️ 👏 🌟 🚀 💡 🏆), write a short note and tap Send praise. Example: 🚀 "You retook the checkpoint until you got it, great persistence!". The student sees it right away, earns points, climbs the 🏆 Class ranking and earns symbolic badges (Bronze 50, Silver 150, Gold 300, Diamond 600). Whoever gets the most praise in the week becomes ⭐ Star of the Week. Tip: praise effort, not just grades.', s: 'En Grupos, abre al estudiante y usa 🌟 Incentivo: elige un emoji (❤️ 👏 🌟 🚀 💡 🏆), escribe un mensaje corto y toca Enviar elogio. Ejemplo: 🚀 "Rehiciste el checkpoint hasta acertar, ¡felicidades por la persistencia!". El estudiante lo ve al instante, gana puntos, sube en el 🏆 Ranking del grupo y conquista sellos simbólicos (Bronce 50, Plata 150, Oro 300, Diamante 600). Quien recibe más elogios en la semana es la ⭐ Estrella de la Semana. Consejo: elogia el esfuerzo, no solo la nota.' },
          tour: [{ sel: '#app-shell [data-nav="turmas"]', t: { p: 'Abra a turma: o botão 🏆 Ranking da turma fica acima da lista, e o 🌟 Incentivo aparece ao abrir cada estudante.', e: 'Open the class: the 🏆 Class ranking button is above the list, and 🌟 Encouragement shows when you open each student.', s: 'Abre el grupo: el botón 🏆 Ranking del grupo está sobre la lista, y el 🌟 Incentivo aparece al abrir cada estudiante.' } }] },
        { id: 'secretaria', ic: '🗂️', t: { p: 'Secretaria: matrícula e link de inscrição', e: 'Front office: enrollment and sign-up link', s: 'Secretaría: matrícula y enlace de inscripción' },
          h: { p: 'Matricule com responsável em um formulário só: a plataforma cria o login e monta a mensagem de WhatsApp para o estudante e para a família. Ligue o link de inscrição para as famílias pedirem a matrícula; você aprova. Em "Turmas e cursos" escolha os cursos e os professores de cada turma — e libere ou pause um curso só para um estudante.', e: 'Enroll with the guardian in a single form: the platform creates the login and writes the WhatsApp message for the student and the family. Turn on the sign-up link so families can request enrollment; you approve. In “Classes and courses” choose each class’s courses and teachers — and enable or pause a course for one student only.', s: 'Matricula con el responsable en un solo formulario: la plataforma crea el acceso y arma el mensaje de WhatsApp para el estudiante y la familia. Activa el enlace de inscripción para que las familias pidan la matrícula; tú apruebas. En “Grupos y cursos” elige los cursos y profesores de cada grupo, y habilita o pausa un curso solo para un estudiante.' },
          tour: [{ go: 'goToSecretaria', sel: '#view-secretaria .es-abas', t: { p: 'Matricular, Estudantes, Inscrições e Turmas e cursos: tudo da secretaria aqui.', e: 'Enroll, Students, Sign-ups and Classes and courses: all front-office work here.', s: 'Matricular, Estudiantes, Inscripciones y Grupos y cursos: todo de la secretaría aquí.' } }],
          missao: { t: { p: 'Matricule um estudante (pode ser de teste).', e: 'Enroll a student (a test one is fine).', s: 'Matricula a un estudiante (puede ser de prueba).' }, go: 'goToSecretaria', check: async () => ((await apiFetch('/secretaria')).estudantes || []).length > 0 } },
        { id: 'conversas', ic: '💬', t: { p: 'Conversas com alunos, famílias e equipe', e: 'Messages with students, families and team', s: 'Conversaciones con alumnos, familias y equipo' },
          h: { p: 'Converse com cada estudante, mande avisos para a turma, fale com os responsáveis, com a sua equipe e com a Evolution (suporte). Cada pessoa vê só as conversas dela; a Evolution vê apenas o canal de suporte.', e: 'Talk to each student, send class notices, talk to guardians, your team and Evolution (support). Each person only sees their own conversations; Evolution only sees the support channel.', s: 'Conversa con cada estudiante, envía avisos al grupo, habla con los responsables, tu equipo y Evolution (soporte). Cada persona ve solo sus conversaciones; Evolution ve solo el canal de soporte.' },
          tour: [{ go: 'goToConversas', sel: '#view-conversas .cv-nova', t: { p: 'Toque em "+ Nova conversa" e escolha com quem falar.', e: 'Tap “+ New conversation” and choose who to talk to.', s: 'Toca “+ Nueva conversación” y elige con quién hablar.' } }] },
        { id: 'trilha', ic: '🧭', t: { p: 'Conheça o caminho', e: 'Get to know the track', s: 'Conoce el camino' },
          h: { p: 'Cada aula ensina por 3 canais: visual, auditivo e cinestésico (prática), além de vídeo. Você também gera a apostila em PDF.', e: 'Each lesson teaches through 3 channels: visual, auditory and kinesthetic (hands-on), plus video. You can also generate the workbook as a PDF.', s: 'Cada clase enseña por 3 canales: visual, auditivo y kinestésico (práctica), además de video. También generas el cuadernillo en PDF.' },
          tour: [
            { go: 'goToCourse', sel: '#trail-list', t: { p: 'Os níveis do caminho. Os que não estão liberados aparecem com cadeado.', e: 'The levels of the track. The ones that aren’t turned on show a lock.', s: 'Los niveles de el camino. Los que no están habilitados aparecen con candado.' } },
            { sel: '#view-course .hero-actions', t: { p: 'Gere a apostila ou edite a capa do curso.', e: 'Generate the workbook or edit the course cover.', s: 'Genera el cuadernillo o edita la portada del curso.' } },
          ] },
        { id: 'acompanhar', ic: '📊', t: { p: 'Acompanhe e certifique', e: 'Track and certify', s: 'Acompaña y certifica' },
          h: { p: 'Os relatórios mostram o progresso de cada turma; a busca acha qualquer estudante. No perfil do estudante você marca o pagamento e emite o certificado.', e: 'Reports show each class’s progress; search finds any student. In the student profile you mark payment and issue the certificate.', s: 'Los informes muestran el progreso de cada grupo; la búsqueda encuentra a cualquier estudiante. En el perfil del estudiante marcas el pago y emites el certificado.' },
          tour: [
            { go: 'goToRelatorios', sel: '#report-summary-stats', t: { p: 'Resumo da escola.', e: 'School summary.', s: 'Resumen de la escuela.' } },
            { sel: '#report-search-input', t: { p: 'Digite o nome para achar um estudante.', e: 'Type a name to find a student.', s: 'Escribe el nombre para encontrar a un estudiante.' } },
          ] },
        { id: 'duvidas', ic: '💬', t: { p: 'Dúvidas e EVO IA', e: 'Questions and EVO AI', s: 'Dudas y EVO IA' },
          h: { p: 'Quando o estudante abre uma dúvida, a EVO IA responde na hora e você pode complementar. A EVO IA também ajuda a equipe com o conteúdo das aulas.', e: 'When a student opens a question, EVO AI answers right away and you can add to it. EVO AI also helps the team with lesson content.', s: 'Cuando el estudiante abre una duda, la EVO IA responde al instante y tú puedes complementar. La EVO IA también ayuda al equipo con el contenido de las clases.' },
          tour: [
            { sel: '#app-shell [data-nav="tickets"]', t: { p: 'Dúvidas dos estudantes.', e: 'Student questions.', s: 'Dudas de los estudiantes.' } },
            { sel: '#app-shell [data-nav="evoia"]', t: { p: 'Converse com a EVO IA.', e: 'Chat with EVO AI.', s: 'Conversa con la EVO IA.' } },
          ] },
        { id: 'marca', ic: '🎨', t: { p: 'A cara da sua escola', e: 'Your school’s look', s: 'La imagen de tu escuela' },
          h: { p: 'Coloque a logo, o contato e o WhatsApp de suporte que os estudantes vão ver.', e: 'Add the logo, contact details and the support WhatsApp that students will see.', s: 'Pon el logo, el contacto y el WhatsApp de soporte que verán los estudiantes.' },
          tour: [{ go: 'goToConfig', sel: '#config-brand-section', t: { p: 'Marca e contato da escola.', e: 'School brand and contact.', s: 'Marca y contacto de la escuela.' } }] },
        { id: 'liberar-tlt', ic: '🎯', t: { p: 'Libere o TLT para a equipe', e: 'Give your team the TLT', s: 'Habilita el TLT para el equipo' },
          h: { p: 'Cada funcionário tem o caminho da equipe. Em "🛡️ Acesso", deixe marcado "TLT Fácil". Nesta página, "📨 Enviar o TLT" gera o convite, e você vê quem já concluiu.', e: 'Each staff member has the team track. In “🛡️ Access”, keep “TLT Easy” ticked. On this page, “📨 Send the TLT” creates the invite, and you can see who has finished.', s: 'Cada funcionario tiene el camino del equipo. En “🛡️ Acceso”, deja marcado “TLT Fácil”. En esta página, “📨 Enviar el TLT” genera la invitación y ves quién ya terminó.' },
          tour: [{ go: 'goToConfig', sel: '#school-team-list', t: { p: 'O selo 🎯 de cada pessoa mostra como ela está no TLT.', e: 'Each person’s 🎯 badge shows their TLT progress.', s: 'El sello 🎯 de cada persona muestra cómo va en el TLT.' } }] },
      ],
      quiz: [
        { q: { p: 'Onde você liga ou desliga um curso na escola?', e: 'Where do you turn a course on or off at your school?', s: '¿Dónde activas o desactivas un curso en la escuela?' }, o: [{ p: 'Relatórios', e: 'Reports', s: 'Informes' }, { p: 'Configurações → Cursos da escola', e: 'Settings → School courses', s: 'Configuración → Cursos de la escuela' }, { p: 'EVO IA', e: 'EVO AI', s: 'EVO IA' }], c: 1 },
        { q: { p: 'Um funcionário saiu da escola. O melhor a fazer é:', e: 'A staff member left the school. The best thing to do is:', s: 'Un funcionario salió de la escuela. Lo mejor es:' }, o: [{ p: 'Pausar o acesso dele', e: 'Pause their access', s: 'Pausar su acceso' }, { p: 'Passar a senha dele para outra pessoa', e: 'Give their password to someone else', s: 'Pasar su contraseña a otra persona' }, { p: 'Não fazer nada', e: 'Do nothing', s: 'No hacer nada' }], c: 0 },
        { q: { p: 'O que o botão "Liberar senha" faz?', e: 'What does the “Issue password” button do?', s: '¿Qué hace el botón “Liberar contraseña”?' }, o: [{ p: 'Mostra a senha atual da pessoa', e: 'Shows the person’s current password', s: 'Muestra la contraseña actual' }, { p: 'Apaga o usuário', e: 'Deletes the user', s: 'Borra el usuario' }, { p: 'Cria uma senha provisória; a pessoa cria a dela no próximo acesso', e: 'Creates a temporary password; the person creates their own at the next sign-in', s: 'Crea una contraseña provisional; la persona crea la suya en el próximo acceso' }], c: 2 },
        { q: { p: 'Cada aula do caminho ensina pelos canais:', e: 'Each lesson in the track teaches through these channels:', s: 'Cada clase de el camino enseña por los canales:' }, o: [{ p: 'Visual, auditivo e cinestésico', e: 'Visual, auditory and kinesthetic', s: 'Visual, auditivo y kinestésico' }, { p: 'Só texto', e: 'Text only', s: 'Solo texto' }, { p: 'Só vídeo', e: 'Video only', s: 'Solo video' }], c: 0 },
        { q: { p: 'Para a equipe ver o TLT Fácil, você:', e: 'For your team to see TLT Easy, you:', s: 'Para que el equipo vea el TLT Fácil, tú:' }, o: [{ p: 'Muda o idioma', e: 'Change the language', s: 'Cambias el idioma' }, { p: 'Deixa marcado "TLT Fácil" em 🛡️ Acesso', e: 'Keep “TLT Easy” ticked in 🛡️ Access', s: 'Dejas marcado “TLT Fácil” en 🛡️ Acceso' }, { p: 'Cria uma turma', e: 'Create a class', s: 'Creas un grupo' }], c: 1 },
      ],
    },

    equipe: {
      ctx: 'school', ic: '👥', cor: '#5aa7e0',
      nome: { p: 'Equipe da escola', e: 'School team', s: 'Equipo de la escuela' },
      desc: { p: 'Professores, coordenação e secretaria: o dia a dia na plataforma.', e: 'Teachers, coordination and front office: day-to-day on the platform.', s: 'Profesores, coordinación y secretaría: el día a día en la plataforma.' },
      est: [
        { id: 'boas-vindas', ic: '👋', t: { p: 'Seu lugar na plataforma', e: 'Your place on the platform', s: 'Tu lugar en la plataforma' },
          h: { p: 'O seu menu mostra só as áreas que a direção liberou para você. Se faltar alguma, peça ao master da escola.', e: 'Your menu only shows the areas the administration enabled for you. If something is missing, ask the school master.', s: 'Tu menú muestra solo las áreas que la dirección habilitó para ti. Si falta alguna, pídela al máster de la escuela.' },
          tour: [{ go: 'goToHub', sel: '#app-shell .sb-nav', t: { p: 'Seu menu. Toque em cada item para abrir a área.', e: 'Your menu. Tap each item to open the area.', s: 'Tu menú. Toca cada ítem para abrir el área.' } }] },
        { id: 'trilha', ic: '🧭', t: { p: 'Explore os cursos', e: 'Explore the courses', s: 'Explora los cursos' },
          h: { p: 'No HUB Tecnológico ficam os cursos da escola. Cada aula tem 3 canais — visual, auditivo e cinestésico — e vídeo. Use o que funcionar melhor com a turma.', e: 'The Tech HUB holds the school’s courses. Each lesson has 3 channels — visual, auditory and kinesthetic — plus video. Use whatever works best with the class.', s: 'En el HUB Tecnológico están los cursos de la escuela. Cada clase tiene 3 canales — visual, auditivo y kinestésico — y video. Usa lo que mejor funcione con el grupo.' },
          tour: [
            { go: 'goToHub', sel: '#course-grid .course-card', t: { p: 'Toque no curso para ver o caminho.', e: 'Tap the course to see the track.', s: 'Toca el curso para ver el camino.' } },
            { go: 'goToCourse', sel: '#trail-list', t: { p: 'Os níveis com cadeado não estão liberados na sua escola.', e: 'Levels with a lock aren’t turned on at your school.', s: 'Los niveles con candado no están habilitados en tu escuela.' } },
          ] },
        { id: 'turmas', ic: '🎓', t: { p: 'Turmas e estudantes', e: 'Classes and students', s: 'Grupos y estudiantes' },
          h: { p: 'Matricule estudantes, edite os dados e use o teste de nivelamento para escolher o nível certo.', e: 'Enroll students, edit their details and use the placement test to choose the right level.', s: 'Inscribe estudiantes, edita sus datos y usa la prueba de nivelación para elegir el nivel correcto.' },
          tour: [{ go: 'goToTurmas', sel: '#view-turmas .hero-actions', t: { p: 'Crie uma turma ou abra uma que já existe.', e: 'Create a class or open an existing one.', s: 'Crea un grupo o abre uno existente.' } }] },
        { id: 'sinta', ic: '🚀', t: { p: 'Sinta na pele: a IA de verdade em cada aula', e: 'Feel it for real: real AI in every lesson', s: 'Vívelo en carne propia: IA de verdad en cada clase' },
          h: { p: 'Na aba Cinestésico de cada aula aparece o quadro 🚀 Sinta na pele: um botão que abre direto uma ferramenta real e gratuita (Quick, Draw!, AutoDraw, Teachable Machine, Google Lens, Planilhas, Gemini ou ChatGPT) ou um desafio do Laboratório, com a missão da aula, o passo a passo e uma pergunta para o estudante pensar no que sentiu. Exemplo: na Aula 1 do IA Explorer a criança joga Quick, Draw! e conta quantas vezes a IA adivinhou o desenho. Ferramentas que pedem conta a partir de 13 anos trazem o aviso para fazer com a família ou com o professor no projetor.', e: 'In the Hands-on tab of every lesson there is the 🚀 Feel it for real box: a button that opens a real free tool (Quick, Draw!, AutoDraw, Teachable Machine, Google Lens, Sheets, Gemini or ChatGPT) or a Lab challenge, with the lesson mission, the steps and a question about how the student felt. Example: in AI Explorer Lesson 1 the child plays Quick, Draw! and counts how many times the AI guessed the drawing. Tools that need an account from age 13 show a note to do it with family or with the teacher on the projector.', s: 'En la pestaña Kinestésico de cada clase aparece el recuadro 🚀 Vívelo en carne propia: un botón que abre una herramienta real y gratuita (Quick, Draw!, AutoDraw, Teachable Machine, Google Lens, Hojas de cálculo, Gemini o ChatGPT) o un desafío del Laboratorio, con la misión de la clase, el paso a paso y una pregunta sobre lo que sintió el estudiante. Ejemplo: en la Clase 1 de IA Explorer el niño juega Quick, Draw! y cuenta cuántas veces la IA adivinó el dibujo. Las herramientas que piden cuenta desde los 13 años avisan que se haga con la familia o con el profesor en el proyector.' },
          tour: [{ sel: '#app-shell [data-nav="turmas"]', t: { p: 'Abra uma aula e toque na aba Cinestésico para ver o quadro 🚀 Sinta na pele.', e: 'Open a lesson and tap the Hands-on tab to see the 🚀 Feel it for real box.', s: 'Abre una clase y toca la pestaña Kinestésico para ver el recuadro 🚀 Vívelo en carne propia.' } }] },
        { id: 'laboratorio', ic: '🧪', t: { p: 'Laboratório de IA: aprender brincando', e: 'AI Lab: learn by playing', s: 'Laboratorio de IA: aprender jugando' },
          h: { p: 'No Ambiente Virtual do Estudante há 4 desafios interativos, um para cada fase: 🤖 Ensine o EVO (IA Explorer), ✍️ Laboratório de prompt (IA Builder), 🔎 Detetive de fatos (IA Creator) e 🔗 Monte o fluxo (IA Professional em diante). Cada um abre quando o estudante chega ao curso. Vencer com 70% ou mais vale +10 pontos, uma vez. Exemplo: no Ensine o EVO, a criança separa frutas, verduras, legumes, raízes e bulbos (a batata-doce é raiz tuberosa, chamada de legume no dia a dia); se ensinar que a alface é fruta, no teste o robô erra e ela descobre que a IA aprende com os exemplos que recebe. Sugestão: use em sala, no projetor, como aquecimento da aula.', e: 'The Student Virtual Environment has 4 interactive challenges, one per stage: 🤖 Teach EVO (AI Explorer), ✍️ Prompt lab (AI Builder), 🔎 Fact detective (AI Creator) and 🔗 Build the flow (AI Professional onwards). Each opens when the student reaches the course. Winning with 70% or more earns +10 points, once. Example: in Teach EVO, a child says lettuce is a fruit; in the test the robot fails and she finds out AI learns from the examples it gets. Tip: use it in class, on the projector, as a warm-up.', s: 'En el Ambiente Virtual del Estudiante hay 4 desafíos interactivos, uno por fase: 🤖 Enseña a EVO (IA Explorer), ✍️ Laboratorio de prompt (IA Builder), 🔎 Detective de datos (IA Creator) y 🔗 Arma el flujo (IA Professional en adelante). Cada uno se abre cuando el estudiante llega al curso. Ganar con 70% o más vale +10 puntos, una vez. Ejemplo: en Enseña a EVO, la niña dice que la lechuga es fruta; en la prueba el robot falla y ella descubre que la IA aprende con los ejemplos que recibe. Consejo: úsalo en clase, en el proyector, como calentamiento.' },
          tour: [{ sel: '#app-shell [data-nav="turmas"]', t: { p: 'O Laboratório aparece para o estudante, logo abaixo do curso atual.', e: 'The Lab shows up for the student, right below the current course.', s: 'El Laboratorio aparece para el estudiante, justo debajo del curso actual.' } }] },
        { id: 'projetos', ic: '🎯', t: { p: 'Projeto do curso: avaliar a missão prática', e: 'Course project: review the hands-on mission', s: 'Proyecto del curso: evaluar la misión práctica' },
          h: { p: 'Cada curso tem uma missão prática. Quando o estudante aprova o checkpoint de todas as aulas, ele envia o projeto (texto e foto ou PDF). Em Turmas, abra a turma e toque em 🎯 Projetos: os que esperam avaliação aparecem primeiro. Leia, confira os 3 critérios, escolha um emoji e toque em ✅ Aprovar (o estudante ganha 40 pontos e, com a prova aprovada, o certificado do curso sai na hora; sem projeto aprovado não há certificado) ou ↩ Pedir ajuste (diga o que melhorar). Exemplo: no IA Explorer, a Ana desenha o robô "Rega Fácil"; você pede 💡 "Conte uma regra de segurança"; ela reenvia e você aprova com 🏆. Tudo fica no histórico.', e: 'Each course has a hands-on mission. When the student passes the checkpoint of every lesson, they send the project (text and photo or PDF). In Classes, open the class and tap 🎯 Projects: those waiting for review come first. Read, check the 3 criteria, pick an emoji and tap ✅ Approve (the student earns 40 points and, with the exam passed, the course certificate is issued right away; no approved project, no certificate) or ↩ Ask for a change (say what to improve). Example: in AI Explorer, Ana draws the "Easy Water" robot; you ask 💡 "Tell a safety rule"; she resends and you approve with 🏆. Everything stays in the history.', s: 'Cada curso tiene una misión práctica. Cuando el estudiante aprueba el checkpoint de todas las clases, envía el proyecto (texto y foto o PDF). En Grupos, abre el grupo y toca 🎯 Proyectos: los que esperan evaluación aparecen primero. Lee, revisa los 3 criterios, elige un emoji y toca ✅ Aprobar (el estudiante gana 40 puntos y, con el examen aprobado, el certificado del curso sale al instante; sin proyecto aprobado no hay certificado) o ↩ Pedir ajuste (di qué mejorar). Ejemplo: en IA Explorer, Ana dibuja el robot "Riego Fácil"; pides 💡 "Cuenta una regla de seguridad"; ella reenvía y apruebas con 🏆. Todo queda en el historial.' },
          tour: [{ sel: '#app-shell [data-nav="turmas"]', t: { p: 'Abra a turma: o botão 🎯 Projetos mostra quantos esperam avaliação.', e: 'Open the class: the 🎯 Projects button shows how many are waiting for review.', s: 'Abre el grupo: el botón 🎯 Proyectos muestra cuántos esperan evaluación.' } }] },
        { id: 'incentivo', ic: '🌟', t: { p: 'Incentivo: elogios, pontos e ranking', e: 'Encouragement: praise, points and ranking', s: 'Incentivo: elogios, puntos y ranking' },
          h: { p: 'Em Turmas, abra o estudante e use 🌟 Incentivo: escolha um emoji (❤️ 👏 🌟 🚀 💡 🏆), escreva um recado curto e toque em Enviar elogio. Exemplo: 🚀 "Você refez o checkpoint até acertar, parabéns pela persistência!". O estudante vê na hora, ganha pontos, sobe no 🏆 Ranking da turma e conquista selos simbólicos (Bronze 50, Prata 150, Ouro 300, Diamante 600). Quem mais recebe elogios na semana vira a ⭐ Estrela da Semana. Dica: elogie o esforço, não só a nota.', e: 'In Classes, open the student and use 🌟 Encouragement: pick an emoji (❤️ 👏 🌟 🚀 💡 🏆), write a short note and tap Send praise. Example: 🚀 "You retook the checkpoint until you got it, great persistence!". The student sees it right away, earns points, climbs the 🏆 Class ranking and earns symbolic badges (Bronze 50, Silver 150, Gold 300, Diamond 600). Whoever gets the most praise in the week becomes ⭐ Star of the Week. Tip: praise effort, not just grades.', s: 'En Grupos, abre al estudiante y usa 🌟 Incentivo: elige un emoji (❤️ 👏 🌟 🚀 💡 🏆), escribe un mensaje corto y toca Enviar elogio. Ejemplo: 🚀 "Rehiciste el checkpoint hasta acertar, ¡felicidades por la persistencia!". El estudiante lo ve al instante, gana puntos, sube en el 🏆 Ranking del grupo y conquista sellos simbólicos (Bronce 50, Plata 150, Oro 300, Diamante 600). Quien recibe más elogios en la semana es la ⭐ Estrella de la Semana. Consejo: elogia el esfuerzo, no solo la nota.' },
          tour: [{ sel: '#app-shell [data-nav="turmas"]', t: { p: 'Abra a turma: o botão 🏆 Ranking da turma fica acima da lista, e o 🌟 Incentivo aparece ao abrir cada estudante.', e: 'Open the class: the 🏆 Class ranking button is above the list, and 🌟 Encouragement shows when you open each student.', s: 'Abre el grupo: el botón 🏆 Ranking del grupo está sobre la lista, y el 🌟 Incentivo aparece al abrir cada estudiante.' } }] },
        { id: 'relatorios', ic: '📊', t: { p: 'Acompanhe o progresso', e: 'Track progress', s: 'Acompaña el progreso' },
          h: { p: 'Veja o avanço de cada turma, busque um estudante pelo nome e imprima o relatório.', e: 'See each class’s progress, find a student by name and print the report.', s: 'Mira el avance de cada grupo, busca a un estudiante por su nombre e imprime el informe.' },
          tour: [{ go: 'goToRelatorios', sel: '#report-search-input', t: { p: 'Digite um nome para buscar.', e: 'Type a name to search.', s: 'Escribe un nombre para buscar.' } }] },
        { id: 'duvidas', ic: '💬', t: { p: 'Responder dúvidas', e: 'Answer questions', s: 'Responder dudas' },
          h: { p: 'A EVO IA responde primeiro; você complementa com a sua resposta quando quiser.', e: 'EVO AI answers first; you add your own reply whenever you want.', s: 'La EVO IA responde primero; tú complementas con tu respuesta cuando quieras.' },
          tour: [{ sel: '#app-shell [data-nav="tickets"]', t: { p: 'As dúvidas dos estudantes chegam aqui.', e: 'Student questions arrive here.', s: 'Las dudas de los estudiantes llegan aquí.' } }] },
        { id: 'conversas', ic: '💬', t: { p: 'Conversas', e: 'Messages', s: 'Conversaciones' },
          h: { p: 'Fale com os estudantes das suas turmas e mande avisos para a turma. Você vê só as turmas em que está.', e: 'Talk to the students in your classes and send class notices. You only see your own classes.', s: 'Habla con los estudiantes de tus grupos y envía avisos al grupo. Ves solo tus grupos.' },
          tour: [{ sel: '#app-shell [data-nav="conversas"]', t: { p: 'As conversas ficam aqui, com o número de mensagens novas.', e: 'Messages live here, with the number of new ones.', s: 'Las conversaciones están aquí, con el número de mensajes nuevos.' } }] },
        { id: 'conta', ic: '🔑', t: { p: 'Sua conta', e: 'Your account', s: 'Tu cuenta' },
          h: { p: 'Troque a sua senha em Configurações, escolha o idioma (PT, EN, ES) e a tela clara ou escura.', e: 'Change your password in Settings, pick the language (PT, EN, ES) and a light or dark screen.', s: 'Cambia tu contraseña en Configuración, elige el idioma (PT, EN, ES) y la pantalla clara u oscura.' },
          tour: [
            { go: 'goToConfig', sel: '#view-config .course-hero', t: { p: '"🔑 Trocar minha senha" fica aqui.', e: '“🔑 Change my password” is here.', s: '“🔑 Cambiar mi contraseña” está aquí.' } },
            { sel: '#app-shell .topbar .ea-tema-b', t: { p: 'Tela clara ou escura.', e: 'Light or dark screen.', s: 'Pantalla clara u oscura.' } },
            { sel: '#app-shell .topbar .ea-lang', t: { p: 'Idioma da plataforma.', e: 'Platform language.', s: 'Idioma de la plataforma.' } },
          ] },
      ],
      quiz: [
        { q: { p: 'Por que algumas áreas não aparecem no seu menu?', e: 'Why don’t some areas appear in your menu?', s: '¿Por qué algunas áreas no aparecen en tu menú?' }, o: [{ p: 'Falta internet', e: 'No internet', s: 'Falta internet' }, { p: 'A direção escolhe o que cada pessoa acessa', e: 'The administration chooses what each person can access', s: 'La dirección elige lo que cada persona ve' }, { p: 'Erro do sistema', e: 'A system error', s: 'Un error del sistema' }], c: 1 },
        { q: { p: 'O que ajuda a escolher o nível de um estudante?', e: 'What helps you choose a student’s level?', s: '¿Qué ayuda a elegir el nivel de un estudiante?' }, o: [{ p: 'O teste de nivelamento', e: 'The placement test', s: 'La prueba de nivelación' }, { p: 'O certificado', e: 'The certificate', s: 'El certificado' }, { p: 'A capa do curso', e: 'The course cover', s: 'La portada del curso' }], c: 0 },
        { q: { p: 'Quem responde primeiro a dúvida de um estudante?', e: 'Who answers a student’s question first?', s: '¿Quién responde primero la duda de un estudiante?' }, o: [{ p: 'Ninguém', e: 'No one', s: 'Nadie' }, { p: 'Só o dono da plataforma', e: 'Only the platform owner', s: 'Solo el dueño de la plataforma' }, { p: 'A EVO IA', e: 'EVO AI', s: 'La EVO IA' }], c: 2 },
        { q: { p: 'Onde você troca a sua senha?', e: 'Where do you change your password?', s: '¿Dónde cambias tu contraseña?' }, o: [{ p: 'Configurações → Trocar minha senha', e: 'Settings → Change my password', s: 'Configuración → Cambiar mi contraseña' }, { p: 'Relatórios', e: 'Reports', s: 'Informes' }, { p: 'HUB Tecnológico', e: 'Tech HUB', s: 'HUB Tecnológico' }], c: 0 },
        { q: { p: 'Um nível com cadeado no caminho significa que:', e: 'A level with a lock in the track means that:', s: 'Un nivel con candado en el camino significa que:' }, o: [{ p: 'Ele foi apagado', e: 'It was deleted', s: 'Fue borrado' }, { p: 'Ele não está liberado na sua escola', e: 'It is not turned on at your school', s: 'No está habilitado en tu escuela' }, { p: 'A internet caiu', e: 'The internet is down', s: 'Se cayó internet' }], c: 1 },
      ],
    },
  };

  /* ---------------- estado ---------------- */
  const VISITOU = new Set();
  let PROG = {};
  let AUDIOS = {};      // { 'caminho/estacao/idioma': versão } — gravações com a voz do dono         // { dono:{done:[], score, certAt}, master:{...}, equipe:{...} }
  let ATUAL = null;      // caminho aberta
  const ctxAtual = () => (IS_OWNER ? 'owner' : 'school');
  const ehMaster = () => !IS_OWNER && CURRENT_USER && CURRENT_USER.role === 'admin';
  const trilhasVisiveis = () => (IS_OWNER ? ['dono', 'master', 'equipe'] : ehMaster() ? ['master', 'equipe'] : ['equipe']);
  const viewId = () => (IS_OWNER ? 'owner-view-tlt' : 'view-tlt');
  const reg = (k) => PROG[k] || (PROG[k] = { done: [], score: 0, certAt: null });
  const XP = (k) => { const r = reg(k); return r.done.filter(d => !d.startsWith('m:')).length * 10 + r.done.filter(d => d.startsWith('m:')).length * 20 + (r.certAt ? 50 : 0); };
  const nivelDe = (xp) => (xp >= 200 ? 3 : xp >= 120 ? 2 : xp >= 50 ? 1 : 0);
  const pct = (k) => { const T0 = TRILHAS[k]; const r = reg(k); const tot = T0.est.length + 1; return Math.round(((T0.est.filter(s => r.done.includes(s.id)).length + (r.certAt ? 1 : 0)) / tot) * 100); };

  async function carrega() {
    try { AUDIOS = (await apiFetch('/tlt-audio')).audios || {}; } catch (_) { AUDIOS = {}; }
    try { PROG = (await apiFetch(IS_OWNER ? '/owner/tlt' : '/auth/tlt')).tlt || {}; }
    catch (_) { try { PROG = JSON.parse(localStorage.getItem('ea-tlt') || '{}'); } catch (__) { PROG = {}; } }
  }
  async function salva(k, extra) {
    const r = reg(k);
    try { localStorage.setItem('ea-tlt', JSON.stringify(PROG)); } catch (_) {}
    try { const d = await apiFetch(IS_OWNER ? '/owner/tlt' : '/auth/tlt', { method: 'PUT', body: JSON.stringify({ trail: k, done: r.done, ...(extra || {}) }) }); PROG = d.tlt || PROG; } catch (_) {}
  }
  function marca(k, id) { const r = reg(k); if (!r.done.includes(id)) { r.done.push(id); salva(k); return true; } return false; }

  /* ---------------- navegação ---------------- */
  function abreView() {
    if (IS_OWNER) { ownerSetActiveNav('tlt'); ownerShowView('owner-view-tlt'); ownerSetBreadcrumb([{ label: x(U.titulo) }]); }
    else { document.querySelectorAll('#app-shell .sb-item').forEach(i => i.classList.remove('active')); const b = document.querySelector('#app-shell .sb-item[data-nav="tlt"]'); if (b) b.classList.add('active'); showView('view-tlt'); setBreadcrumb([{ label: x(U.titulo) }]); }
  }
  async function goToTlt(k) {
    abreView();
    const v = document.getElementById(viewId());
    v.setAttribute('data-notr', '');
    v.innerHTML = `<div class="tlt-carregando">⏳</div>`;
    await carrega();
    if (k && TRILHAS[k]) return abreTrilha(k);
    ATUAL = null;
    const lista = trilhasVisiveis();
    v.innerHTML = `
      <div class="tlt-hero">
        <div class="tlt-hero-tx">
          <div class="eyebrow">🎯 ${e(x(U.titulo))}</div>
          <h1>${e(x(U.titulo))}</h1>
          <p>${e(x(U.sub))}</p>
        </div>
        <div class="tlt-hero-ic" aria-hidden="true"><span>👁</span><span>🎧</span><span>✋</span></div>
      </div>
      <h3 class="tlt-h3">${e(x(U.trilhas))}</h3>
      <div class="tlt-trilhas">${lista.map(cartaoTrilha).join('')}</div>
      ${cartaoVoz()}
      ${(IS_OWNER || ehMaster()) ? painelEnviar() : ''}
      <div id="tlt-equipe-box"></div>`;
    if (ehMaster()) equipeNoTlt();
  }
  function cartaoTrilha(k) {
    const T0 = TRILHAS[k], p = pct(k), xp = XP(k), nv = nivelDe(xp), r = reg(k);
    const previa = T0.ctx !== ctxAtual();
    return `<button class="tlt-trilha" style="--c:${T0.cor}" onclick="TLT.abre('${k}')">
      <div class="anel" style="--p:${p}"><span>${T0.ic}</span></div>
      <div class="tx">
        <b>${e(x(T0.nome))}</b>
        <small>${e(x(T0.desc))}</small>
        <div class="meta"><span>${T0.est.length} ${e(x(U.estacoes))}</span><span>⭐ ${xp} XP</span><span>${e(x(U.nivel))}: ${e(x(U.niveis[nv]))}</span>${r.certAt ? '<span>🏅</span>' : ''}${previa ? '<span class="pv">👁 ' + e(L === 'en' ? 'preview' : L === 'es' ? 'vista previa' : 'prévia') + '</span>' : ''}</div>
      </div>
      <span class="go">${e(p ? (p === 100 ? x(U.rever) : x(U.continuar)) : x(U.comecar))} →</span>
    </button>`;
  }
  function cartaoVoz() {
    const tot = Object.values(TRILHAS).reduce((a, t) => a + t.est.length, 0);
    const n = Object.keys(AUDIOS).filter((k) => k.endsWith('/' + L)).length;
    return `<div class="tlt-enviar tlt-voz"><div><b>${e(x(U.vozCard))}</b><p>${e(x(U.vozCardTx))}${IS_OWNER ? ' ' + e(x(U.vozCardDono).replace('{n}', n).replace('{t}', tot)) : ''}</p></div>
      <div class="bts"><button class="btn-ghost" onclick="EA_VOZ.abrir()">🔊 ${e(x(U.escolherVoz))}</button></div></div>`;
  }
  function painelEnviar() {
    const alvo = IS_OWNER ? 'master' : 'equipe';
    return `<div class="tlt-enviar">
      <div><b>${e(x(U.enviar))}</b><p>${e(x(IS_OWNER ? U.enviarDono : U.enviarEquipe))}</p></div>
      <div class="bts"><button class="btn-ghost" onclick="TLT.copiaConvite('${alvo}')">${e(x(U.copiar))}</button>
      <a class="btn-gold ea-bt-link" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(convite(alvo))}">💬 WhatsApp</a></div>
    </div>`;
  }
  const convite = (k) => x(U.invite).replace('{link}', LINK_PLATAFORMA).replace('{caminho}', x(TRILHAS[k].nome));
  async function copiaConvite(k) {
    const msg = convite(k);
    try { await navigator.clipboard.writeText(msg); } catch (_) { const t = document.createElement('textarea'); t.value = msg; document.body.appendChild(t); t.select(); try { document.execCommand('copy'); } catch (__) {} t.remove(); }
    showToast('📋 ' + x(U.copiado));
  }
  async function equipeNoTlt() {
    const box = document.getElementById('tlt-equipe-box'); if (!box) return;
    try {
      const us = ((await apiFetch('/schools/users')).users || []).filter(u => u.role !== 'admin');
      box.innerHTML = `<h3 class="tlt-h3">${e(x(U.equipeTlt))}</h3>` + (us.length ? `<div class="tlt-equipe">${us.map(u => {
        const t = (u.tlt || {}).equipe; const n = t ? TRILHAS.equipe.est.filter(s => (t.done || []).includes(s.id)).length : 0; const tot = TRILHAS.equipe.est.length;
        const p = t && t.certAt ? 100 : Math.round((n / (tot + 1)) * 100);
        return `<div class="tlt-pessoa"><b>${e(u.name || u.username)}</b><div class="barra"><i style="width:${p}%"></i></div><small>${t && t.certAt ? e(x(U.concluiu)) : t ? n + '/' + tot + ' ' + e(x(U.passos)) : e(x(U.naoIniciou))}${u.permissions && u.permissions.treinamento === false ? ' · 🔒' : ''}</small></div>`;
      }).join('')}</div>` : `<p class="ea-dica">${e(x(U.semEquipe))}</p>`);
    } catch (_) { box.innerHTML = ''; }
  }

  function abreTrilha(k, foco) {
    ATUAL = k;
    const T0 = TRILHAS[k], r = reg(k), v = document.getElementById(viewId());
    const previa = T0.ctx !== ctxAtual();
    const prox = T0.est.findIndex(s => !r.done.includes(s.id));
    const aberta = foco != null ? foco : prox;
    const xp = XP(k), nv = nivelDe(xp);
    v.innerHTML = `
      <button class="btn-ghost tlt-voltar" onclick="TLT.inicio()">${e(x(U.voltar))}</button>
      <div class="tlt-cab" style="--c:${T0.cor}">
        <div class="anel grande" style="--p:${pct(k)}"><span>${T0.ic}</span></div>
        <div><div class="eyebrow">🎯 ${e(x(U.titulo))}</div><h1>${e(x(T0.nome))}</h1>
          <div class="tlt-xp"><span>⭐ ${xp} XP</span><span>🏆 ${e(x(U.nivel))}: ${e(x(U.niveis[nv]))}</span><span>${pct(k)}%</span></div></div>
      </div>
      ${previa ? `<div class="tlt-previa">👁 ${e(x(U.previa))}</div>` : ''}
      <div class="tlt-mapa">
        ${T0.est.map((s, i) => estacao(k, s, i, i === aberta, previa)).join('')}
        <div class="tlt-est final ${r.certAt ? 'feita' : ''} ${aberta === -1 ? 'aberta' : ''}" id="tlt-quiz">
          <div class="no">${r.certAt ? '🏅' : '🏁'}</div>
          <div class="card">
            <button class="cab" onclick="TLT.quiz('${k}')"><b>${e(x(U.quiz))}</b><small>${e(x(U.quizTxt))}</small></button>
            <div class="corpo" id="tlt-quiz-corpo">${r.certAt ? certBox(k) : ''}</div>
          </div>
        </div>
      </div>
      <div class="tlt-rodape"><button class="btn-ghost" onclick="TLT.guia('${k}')">${e(x(U.guia))}</button></div>`;
    if (aberta >= 0) setTimeout(() => { const el = document.getElementById('tlt-est-' + aberta); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' }); }, 120);
  }
  function estacao(k, s, i, aberta, previa) {
    const r = reg(k), feita = r.done.includes(s.id), mFeita = r.done.includes('m:' + s.id);
    return `<div class="tlt-est ${feita ? 'feita' : ''} ${aberta ? 'aberta' : ''}" id="tlt-est-${i}">
      <div class="no">${feita ? '✓' : s.ic}</div>
      <div class="card">
        <button class="cab" onclick="TLT.foco('${k}', ${i})" aria-expanded="${aberta}"><span class="n">${i + 1}</span><b>${e(x(s.t))}</b>${mFeita ? '<span class="ea-badge verde">+20 XP</span>' : ''}</button>
        <div class="corpo">
          <p class="hist">${e(x(s.h))}</p>
          <div class="bts">
            ${s.tour && !previa ? `<button class="btn-gold" onclick="TLT.tour('${k}', ${i})">${e(x(U.mostrar))}</button>` : ''}
            <button class="btn-ghost tlt-ouvir" onclick="TLT.ouvir(this, '${k}', ${i})">${e(x(U.ouvir))}</button>
            ${IS_OWNER ? `<button class="btn-ghost" onclick="TLT.gravar('${k}', ${i})">${e(AUDIOS[k + '/' + s.id + '/' + L] ? x(U.regravar) : x(U.gravar))}</button>` : ''}
            ${IS_OWNER && AUDIOS[k + '/' + s.id + '/' + L] ? `<button class="btn-ghost" onclick="TLT.apagarVoz('${k}', ${i})">${e(x(U.apagarVoz))}</button>` : ''}
            ${AUDIOS[k + '/' + s.id + '/' + L] ? `<span class="ea-badge verde">${e(x(U.comVoz))}</span>` : ''}
          </div>
          ${s.missao ? `<div class="tlt-missao ${mFeita ? 'ok' : ''}"><div><span class="ic">${mFeita ? '✅' : '🎯'}</span><b>${e(x(U.missao))}:</b> ${e(x(s.missao.t))}</div>
            ${previa ? '' : `<div class="bts">${mFeita ? '' : `<button class="btn-ghost mini" onclick="TLT.fazer('${k}', ${i})">${e(x(U.fazer))}</button><button class="btn-primary mini" onclick="TLT.verifica('${k}', ${i}, this)">${e(x(U.verificar))}</button>`}</div>`}</div>` : ''}
          <button class="btn-primary tlt-ok" onclick="TLT.concluir('${k}', ${i})">${e(x(U.entendi))}</button>
        </div>
      </div>
    </div>`;
  }

  async function concluir(k, i) {
    pararVoz();
    const s = TRILHAS[k].est[i];
    const novo = marca(k, s.id);
    if (novo) { confete(); showToast('⭐ +10 XP · ' + x(U.concluida)); }
    abreTrilha(k, i + 1 < TRILHAS[k].est.length ? i + 1 : -1);
    if (i + 1 >= TRILHAS[k].est.length) setTimeout(() => quiz(k), 400);
  }
  async function verifica(k, i, btn) {
    const s = TRILHAS[k].est[i]; if (!s.missao) return;
    if (btn) btn.disabled = true;
    let ok = false;
    try { ok = await s.missao.check(); } catch (_) { ok = false; }
    if (btn) btn.disabled = false;
    if (ok) { marca(k, 'm:' + s.id); confete(true); showToast('🎯 ' + x(U.missaoOk)); abreTrilha(k, i); }
    else showToast('🔎 ' + x(U.missaoNao));
  }
  async function fazer(k, i) {
    const s = TRILHAS[k].est[i];
    await vai(s.missao.go);
    lembrete(k, i);
  }
  // pílula flutuante: volta para o TLT e verifica a missão
  function lembrete(k, i) {
    document.querySelectorAll('.tlt-pilula').forEach(p => p.remove());
    const p = document.createElement('div');
    p.className = 'tlt-pilula'; p.setAttribute('data-notr', '');
    p.innerHTML = `<span>🎯 ${e(x(TRILHAS[k].est[i].missao.t))}</span><button class="btn-primary mini">${e(x(U.verificar))}</button><button class="x" aria-label="${e(x(U.fechar))}">✕</button>`;
    p.querySelector('.btn-primary').onclick = async () => { p.remove(); await goToTlt(); abreTrilha(k, i); verifica(k, i); };
    p.querySelector('.x').onclick = () => p.remove();
    document.body.appendChild(p);
  }

  /* ---------------- tour ao vivo (acende o elemento real) ---------------- */
  const NAV = {
    abrePrimeiraEscola: async () => {
      await goToOwnerSchools();
      const d = await apiFetch('/owner/schools').catch(() => ({ schools: [] }));
      if (d.schools && d.schools[0]) await goToOwnerSchoolDetail(d.schools[0].id);
    },
  };
  async function vai(nome) {
    if (!nome) return;
    const f = NAV[nome] || window[nome];
    if (typeof f === 'function') { try { await f(); } catch (_) {} }
    await espera(250);
  }
  const espera = (ms) => new Promise(r => setTimeout(r, ms));
  const visivel = (el) => { if (!el) return false; const r = el.getBoundingClientRect(); const cs = getComputedStyle(el); return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none'; };
  let TOUR = null;
  async function tour(k, i) {
    pararVoz();
    const s = TRILHAS[k].est[i];
    TOUR = { k, i, passos: s.tour, n: 0 };
    montaTour();
    await mostraPasso();
  }
  function montaTour() {
    fechaTour(true);
    const bloq = document.createElement('div'); bloq.className = 'tlt-bloq'; bloq.onclick = (ev) => ev.stopPropagation();
    const spot = document.createElement('div'); spot.className = 'tlt-spot';
    const bolha = document.createElement('div'); bolha.className = 'tlt-bolha'; bolha.setAttribute('data-notr', ''); bolha.setAttribute('role', 'dialog');
    document.body.append(bloq, spot, bolha);
    TOUR.els = { bloq, spot, bolha };
    window.addEventListener('resize', posiciona); window.addEventListener('scroll', posiciona, true);
    document.addEventListener('keydown', teclas);
  }
  function teclas(ev) { if (!TOUR) return; if (ev.key === 'Escape') sairTour(); if (ev.key === 'ArrowRight') passo(1); if (ev.key === 'ArrowLeft') passo(-1); }
  async function mostraPasso() {
    if (!TOUR) return;
    const p = TOUR.passos[TOUR.n];
    const { bolha, spot } = TOUR.els;
    bolha.classList.add('carregando');
    const NAVKEY = { goToTurmas: 'turmas', goToRelatorios: 'relatorios', goToEvoia: 'evoia', goToTickets: 'tickets' };
    const bloqueada = p.go && NAVKEY[p.go] && (() => { const b = document.querySelector('#app-shell .sb-item[data-nav="' + NAVKEY[p.go] + '"]'); return b && b.style.display === 'none'; })();
    if (p.go && !bloqueada) await vai(p.go);
    // no celular, item da barra lateral: abre a gaveta; fora dela: fecha
    const alvo0 = document.querySelector(p.sel);
    const naLateral = alvo0 && alvo0.closest('.sidebar');
    const aberta = document.querySelector('.sidebar.aberta');
    if (naLateral && !visivel(alvo0) && window.innerWidth <= 860) { const b = document.querySelector('.view.active .ea-menu-b'); if (b) eaMenu(b); await espera(220); }
    else if (!naLateral && aberta) { eaMenu(); await espera(150); }
    const alvo = bloqueada ? null : document.querySelector(p.sel);
    TOUR.alvo = visivel(alvo) ? alvo : null;
    if (TOUR.alvo) {
      // no celular a explicação fica embaixo: o alvo sobe para o topo da tela
      if (window.innerWidth <= 640 && !TOUR.alvo.closest('.sidebar, .topbar')) { const r = TOUR.alvo.getBoundingClientRect(); window.scrollBy({ top: r.top - 76, behavior: 'smooth' }); }
      else TOUR.alvo.scrollIntoView({ behavior: 'smooth', block: 'center' });
      await espera(420);
    }
    const ult = TOUR.n === TOUR.passos.length - 1;
    bolha.innerHTML = `
      <div class="cont">${TOUR.n + 1} / ${TOUR.passos.length}</div>
      <p>${e(TOUR.alvo ? x(p.t) : x(U.semTela))}</p>
      <div class="bts">
        <button class="btn-ghost mini" data-a="sair">${e(x(U.fechar))}</button>
        ${TOUR.n > 0 ? `<button class="btn-ghost mini" data-a="ant">${e(x(U.anterior))}</button>` : ''}
        <button class="btn-primary mini" data-a="prox">${e(ult ? x(U.fim) : x(U.proximo))}</button>
      </div>`;
    bolha.querySelector('[data-a="sair"]').onclick = () => sairTour();
    const a = bolha.querySelector('[data-a="ant"]'); if (a) a.onclick = () => passo(-1);
    bolha.querySelector('[data-a="prox"]').onclick = () => passo(1);
    bolha.classList.remove('carregando');
    spot.style.opacity = TOUR.alvo ? '1' : '0';
    posiciona();
    setTimeout(() => { const b = bolha.querySelector('[data-a="prox"]'); if (b) b.focus({ preventScroll: true }); }, 50);
  }
  function posiciona() {
    if (!TOUR || !TOUR.els) return;
    const { spot, bolha } = TOUR.els;
    const vw = window.innerWidth, vh = window.innerHeight, m = 8;
    if (TOUR.alvo) {
      const r = TOUR.alvo.getBoundingClientRect();
      const top = Math.max(4, r.top - m), left = Math.max(4, r.left - m);
      const w = Math.min(vw - left - 4, r.width + m * 2), h = Math.min(vh - top - 4, r.height + m * 2);
      Object.assign(spot.style, { top: top + 'px', left: left + 'px', width: w + 'px', height: h + 'px' });
      if (vw <= 640) { bolha.classList.add('doca'); bolha.style.top = bolha.style.left = ''; return; }
      bolha.classList.remove('doca');
      const bw = Math.min(360, vw - 24), bh = bolha.offsetHeight || 150;
      let bt = r.bottom + 14; if (bt + bh > vh - 10) bt = Math.max(10, r.top - bh - 14);
      let bl = Math.min(Math.max(12, r.left), vw - bw - 12);
      if (bt < 10 || (bt < r.bottom && bt + bh > r.top)) { bt = Math.max(10, Math.min(vh - bh - 10, r.top)); bl = r.right + 14 + bw < vw ? r.right + 14 : Math.max(12, r.left - bw - 14); }
      Object.assign(bolha.style, { top: bt + 'px', left: bl + 'px', width: bw + 'px' });
    } else {
      Object.assign(spot.style, { top: '50%', left: '50%', width: '0px', height: '0px' });
      if (vw <= 640) { bolha.classList.add('doca'); return; }
      bolha.classList.remove('doca');
      Object.assign(bolha.style, { top: (vh / 2 - 70) + 'px', left: (vw / 2 - 180) + 'px', width: '360px' });
    }
  }
  async function passo(d) {
    if (!TOUR) return;
    const n = TOUR.n + d;
    if (n < 0) return;
    if (n >= TOUR.passos.length) {
      const { k, i } = TOUR; fechaTour();
      await goToTlt(); abreTrilha(k, i);
      return;
    }
    TOUR.n = n; await mostraPasso();
  }
  // sair do tour volta para a estação de onde ele saiu
  async function sairTour() { if (!TOUR) return; const { k, i } = TOUR; fechaTour(); await goToTlt(); abreTrilha(k, i); }
  function fechaTour(silencioso) {
    document.querySelectorAll('.tlt-bloq, .tlt-spot, .tlt-bolha').forEach(el => el.remove());
    window.removeEventListener('resize', posiciona); window.removeEventListener('scroll', posiciona, true);
    document.removeEventListener('keydown', teclas);
    if (document.querySelector('.sidebar.aberta')) eaMenu();
    if (!silencioso) TOUR = null;
  }

  /* ---------------- voz ---------------- */
  let VOZ_BTN = null;
  function pararVoz() { if (AUDIO_TOCANDO) { try { AUDIO_TOCANDO.pause(); } catch (_) {} AUDIO_TOCANDO = null; } if (VOZ_BTN) { VOZ_BTN.textContent = x(U.ouvir); VOZ_BTN = null; } }
  let AUDIO_TOCANDO = null;
  function ouvir(btn, k, i) {
    if (VOZ_BTN === btn) { pararVoz(); return; }
    pararVoz();
    const s = TRILHAS[k].est[i];
    const ver = AUDIOS[k + '/' + s.id + '/' + L];
    if (ver) {
      const a = new Audio(API_BASE_URL + '/tlt-audio/' + k + '/' + s.id + '/' + L + '?v=' + ver);
      AUDIO_TOCANDO = a; VOZ_BTN = btn; btn.textContent = x(U.parar);
      a.onended = () => { if (VOZ_BTN === btn) { btn.textContent = x(U.ouvir); VOZ_BTN = null; } AUDIO_TOCANDO = null; };
      a.play().catch(() => { showToast('🔇'); pararVoz(); });
      return;
    }
    // voz neural (som humano) gravada para cada estação, no idioma e na voz escolhidos
    VOZ_BTN = btn; btn.textContent = x(U.parar);
    const segue = (src) => {
    if (VOZ_BTN !== btn) return;
    if (!src) { showToast('🎧 ' + T('A narração com voz natural desta estação chega em breve.')); pararVoz(); return; }
    const a = new Audio(src);
    AUDIO_TOCANDO = a;
    a.onended = () => { if (VOZ_BTN === btn) { btn.textContent = x(U.ouvir); VOZ_BTN = null; } AUDIO_TOCANDO = null; };
    EA_VOZ.tocar(a).catch(() => { showToast('🔇'); pararVoz(); });
    };
    if (EA_VOZ.ja.pronto()) segue(EA_VOZ.ja.tlt(k, s.id)); else EA_VOZ.achar.tlt(k, s.id).then(segue);
  }

  /* ---------------- gravar a voz do dono ---------------- */
  function tipoGravacao() {
    const ops = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg;codecs=opus'];
    return (window.MediaRecorder && ops.find((t) => MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(t))) || '';
  }
  function gravar(k, i) {
    pararVoz();
    const s = TRILHAS[k].est[i];
    const texto = x(s.t) + '. ' + x(s.h) + (s.missao ? ' ' + x(U.missao) + ': ' + x(s.missao.t) : '');
    gravador({ t: k, e: s.id, texto, max: 180000, ok: (v) => { AUDIOS[k + '/' + s.id + '/' + L] = v; abreTrilha(k, i); } });
  }
  // gravador genérico (TLT e aulas): mostra o texto para ler, grava, deixa ouvir e salva
  function gravador({ t, e: est, texto, max, ok, dica }) {
    const s = { id: est };
    const k = t;
    const MAX = max || 180000, MAXTXT = fmtMax(MAX);
    const fundo = document.createElement('div');
    fundo.className = 'modal-overlay active ea-janela'; fundo.setAttribute('data-notr', '');
    fundo.innerHTML = `<div class="modal-card ea-form-card" role="dialog" aria-modal="true">
      <div class="modal-icon">🎙️</div><h2 style="margin-bottom:6px;">${e(x(U.vozTitulo))}</h2>
      <p class="lead">${e(dica || x(U.vozDica))}</p>
      <div class="tlt-ponto">${e(texto)}</div>
      <div class="tlt-grav"><span class="bola"></span><span class="tempo">0:00 / ${MAXTXT}</span></div>
      <audio controls class="tlt-prev" hidden></audio>
      <div class="ea-janela-bt">
        <button type="button" class="btn-ghost" data-a="x">${e(x(U.cancelar))}</button>
        <button type="button" class="btn-primary" data-a="rec">${e(x(U.comecarGrav))}</button>
        <button type="button" class="btn-primary" data-a="salvar" hidden>${e(x(U.salvarGrav))}</button>
      </div></div>`;
    document.body.appendChild(fundo);
    let rec = null, partes = [], stream = null, inicio = 0, relogio = null, blob = null;
    const bRec = fundo.querySelector('[data-a="rec"]'), bSalvar = fundo.querySelector('[data-a="salvar"]'), prev = fundo.querySelector('.tlt-prev'), tempo = fundo.querySelector('.tempo'), caixa = fundo.querySelector('.tlt-grav');
    const fmt = (ms) => { const t = Math.floor(ms / 1000); return Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0'); };
    const soltar = () => { if (relogio) clearInterval(relogio); if (stream) stream.getTracks().forEach((t) => t.stop()); stream = null; };
    const fechar = () => { try { if (rec && rec.state === 'recording') rec.stop(); } catch (_) {} soltar(); fundo.remove(); };
    fundo.querySelector('[data-a="x"]').onclick = fechar;
    bRec.onclick = async () => {
      if (rec && rec.state === 'recording') { rec.stop(); return; }
      try { stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }); }
      catch (_) { showToast('🎙️ ' + x(U.semMic)); return; }
      const tipo = tipoGravacao();
      try { rec = tipo ? new MediaRecorder(stream, { mimeType: tipo, audioBitsPerSecond: 64000 }) : new MediaRecorder(stream); }
      catch (_) { rec = new MediaRecorder(stream); }
      partes = []; blob = null; prev.hidden = true; bSalvar.hidden = true;
      rec.ondataavailable = (ev) => { if (ev.data && ev.data.size) partes.push(ev.data); };
      rec.onstop = () => {
        soltar(); caixa.classList.remove('on');
        blob = new Blob(partes, { type: (rec.mimeType || tipo || 'audio/webm').split(';')[0] });
        prev.src = URL.createObjectURL(blob); prev.hidden = false; bSalvar.hidden = false;
        bRec.textContent = x(U.regravar); bRec.className = 'btn-ghost';
      };
      rec.start(1000); inicio = Date.now(); caixa.classList.add('on'); bRec.textContent = x(U.pararGrav); bRec.className = 'btn-primary';
      relogio = setInterval(() => { const d = Date.now() - inicio; tempo.textContent = fmt(d) + ' / ' + MAXTXT; if (d >= MAX && rec.state === 'recording') rec.stop(); }, 250);
    };
    bSalvar.onclick = async () => {
      if (!blob) return;
      bSalvar.disabled = true;
      try {
        const dataUrl = await new Promise((ok, erro) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = erro; r.readAsDataURL(blob); });
        const d = await apiFetch('/owner/tlt-audio/' + k + '/' + s.id + '/' + L, { method: 'PUT', body: JSON.stringify({ audio: dataUrl }) });
        AUDIOS[k + '/' + s.id + '/' + L] = d.v;
        fechar(); showToast('✅ ' + x(U.salva)); if (ok) ok(d.v);
      } catch (err) { bSalvar.disabled = false; showToast('⚠️ ' + (err.message || '')); }
    };
  }
  function fmtMax(ms) { const t = Math.round(ms / 1000); return Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0'); }
  async function apagarVoz(k, i) {
    const s = TRILHAS[k].est[i];
    try { await apiFetch('/owner/tlt-audio/' + k + '/' + s.id + '/' + L, { method: 'DELETE' }); delete AUDIOS[k + '/' + s.id + '/' + L]; showToast('🗑 ' + x(U.removida)); abreTrilha(k, i); }
    catch (err) { showToast('⚠️ ' + (err.message || '')); }
  }

  /* ---------------- quiz e certificado ---------------- */
  function quiz(k) {
    const T0 = TRILHAS[k], corpo = document.getElementById('tlt-quiz-corpo'); if (!corpo) return;
    document.getElementById('tlt-quiz').classList.add('aberta');
    corpo.innerHTML = `<form class="tlt-quizf" onsubmit="event.preventDefault(); TLT.corrige('${k}', this)">
      ${T0.quiz.map((q, qi) => `<fieldset><legend>${qi + 1}. ${e(x(q.q))}</legend>${q.o.map((o, oi) => `<label><input type="radio" name="q${qi}" value="${oi}" required> <span>${e(x(o))}</span></label>`).join('')}</fieldset>`).join('')}
      <button class="btn-primary" type="submit">${e(x(U.enviarQuiz))}</button>
    </form>`;
    setTimeout(() => document.getElementById('tlt-quiz').scrollIntoView({ behavior: 'smooth', block: 'start' }), 80);
  }
  async function corrige(k, form) {
    const T0 = TRILHAS[k];
    let certas = 0;
    T0.quiz.forEach((q, qi) => {
      const marcado = form.querySelector(`input[name="q${qi}"]:checked`);
      const fs = form.querySelectorAll('fieldset')[qi];
      fs.querySelectorAll('label').forEach((l, oi) => { l.classList.toggle('certa', oi === q.c); });
      if (marcado && Number(marcado.value) === q.c) { certas++; fs.classList.add('ok'); } else fs.classList.add('erro');
    });
    const score = Math.round((certas / T0.quiz.length) * 100);
    form.querySelector('button[type=submit]').remove();
    if (score >= 70) {
      reg(k).score = Math.max(reg(k).score || 0, score);
      if (!reg(k).certAt) reg(k).certAt = new Date().toISOString();
      await salva(k, { score });
      confete(true);
      form.insertAdjacentHTML('beforeend', `<div class="tlt-res ok">🎉 ${certas}/${T0.quiz.length} · ${e(x(U.aprovado))}</div>${certBox(k)}`);
    } else {
      await salva(k, { score });
      form.insertAdjacentHTML('beforeend', `<div class="tlt-res">💪 ${certas}/${T0.quiz.length} · ${e(x(U.reprovado))}</div><button type="button" class="btn-ghost" onclick="TLT.quiz('${k}')">↻ ${e(x(U.quiz))}</button>`);
    }
  }
  const certBox = (k) => `<button type="button" class="btn-gold" onclick="TLT.cert('${k}')">${e(x(U.cert))}</button>`;
  async function cert(k) {
    const padrao = IS_OWNER ? '' : ((CURRENT_USER && (CURRENT_USER.name || CURRENT_USER.username)) || '');
    const v = await eaForm({ titulo: x(U.cert).replace(/^🏅\s*/, ''), icone: '🏅', campos: [{ id: 'nome', rotulo: x(U.nomeCert), valor: padrao, obrigatorio: true }], ok: 'PDF' });
    if (!v) return;
    if (!window.jspdf) { showToast('⚠️ PDF'); return; }
    const doc = new window.jspdf.jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
    const W = 297, H = 210, r = reg(k);
    doc.setFillColor(18, 38, 45); doc.rect(0, 0, W, H, 'F');
    doc.setDrawColor(212, 175, 55); doc.setLineWidth(1.2); doc.rect(10, 10, W - 20, H - 20);
    doc.setLineWidth(0.4); doc.rect(14, 14, W - 28, H - 28);
    doc.setTextColor(212, 175, 55); doc.setFont('times', 'bold'); doc.setFontSize(30); doc.text('EVOLUTION AMERICA', W / 2, 46, { align: 'center' });
    doc.setFontSize(13); doc.setFont('helvetica', 'normal'); doc.setTextColor(160, 200, 198); doc.text(x(U.certTitulo).toUpperCase(), W / 2, 58, { align: 'center' });
    doc.setTextColor(255, 255, 255); doc.setFont('times', 'bold'); doc.setFontSize(32); doc.text(v.nome, W / 2, 92, { align: 'center' });
    doc.setFont('helvetica', 'normal'); doc.setFontSize(13); doc.setTextColor(207, 222, 221);
    doc.text(doc.splitTextToSize(x(U.certTexto) + ' "' + x(TRILHAS[k].nome) + '".', 210), W / 2, 112, { align: 'center' });
    doc.text(x(U.certNota) + ': ' + (r.score || 0) + '%', W / 2, 136, { align: 'center' });
    const data = new Date(r.certAt || Date.now()).toLocaleDateString((window.EA && EA.locale) || 'pt-BR');
    doc.setTextColor(212, 175, 55); doc.setFontSize(12); doc.text(data, W / 2, 162, { align: 'center' });
    doc.setTextColor(120, 150, 152); doc.setFontSize(9); doc.text('TLT Fácil · Evolution America · Instituto Profissional do Futuro', W / 2, 184, { align: 'center' });
    doc.save('certificado-tlt-' + k + '.pdf');
  }

  /* ---------------- guia completo (impressão) ---------------- */
  function guia(k) {
    const T0 = TRILHAS[k];
    const v = document.getElementById(viewId());
    v.innerHTML = `
      <div class="tlt-guia-bts"><button class="btn-ghost" onclick="TLT.abre('${k}')">${e(x(U.voltar).replace('←', '←'))}</button><button class="btn-gold" onclick="window.print()">${e(x(U.imprimir))}</button></div>
      <article class="tlt-guia">
        <div class="eyebrow">🎯 ${e(x(U.titulo))}</div>
        <h1>${T0.ic} ${e(x(T0.nome))}</h1>
        <p class="ea-dica">${e(x(T0.desc))}</p>
        ${T0.est.map((s, i) => `<section><h2>${i + 1}. ${s.ic} ${e(x(s.t))}</h2><p>${e(x(s.h))}</p>
          ${s.tour ? `<ol>${s.tour.map(p => `<li>${e(x(p.t))}</li>`).join('')}</ol>` : ''}
          ${s.missao ? `<p class="m">🎯 <b>${e(x(U.missao))}:</b> ${e(x(s.missao.t))}</p>` : ''}</section>`).join('')}
      </article>`;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  /* ---------------- confete (leve, sem biblioteca) ---------------- */
  function confete(forte) {
    if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const c = document.createElement('div'); c.className = 'tlt-confete'; c.setAttribute('aria-hidden', 'true');
    const cores = ['#d4af37', '#f4e5a1', '#1c9599', '#3fae7a', '#5aa7e0'];
    const n = forte ? 60 : 26;
    for (let j = 0; j < n; j++) {
      const p = document.createElement('i');
      p.style.left = Math.random() * 100 + 'vw';
      p.style.background = cores[j % cores.length];
      p.style.animationDelay = (Math.random() * 0.4) + 's';
      p.style.animationDuration = (1.4 + Math.random() * 1.2) + 's';
      p.style.transform = `rotate(${Math.random() * 360}deg)`;
      c.appendChild(p);
    }
    document.body.appendChild(c);
    setTimeout(() => c.remove(), 3200);
  }

  /* ---------------- marcas de visita (para as missões) ---------------- */
  const _gc = window.goToOwnerCourses;
  if (typeof _gc === 'function') window.goToOwnerCourses = async function () { VISITOU.add('cursos'); return _gc.apply(this, arguments); };
  const _gd = window.goToOwnerSchoolDetail;
  if (typeof _gd === 'function') window.goToOwnerSchoolDetail = async function () { VISITOU.add('detalhe'); return _gd.apply(this, arguments); };
  const _out = window.doLogout;
  if (typeof _out === 'function') window.doLogout = function () { fechaTour(); pararVoz(); document.querySelectorAll('.tlt-pilula').forEach(p => p.remove()); PROG = {}; return _out.apply(this, arguments); };

  window.goToTlt = goToTlt;
  window.TLT = {
    abre: (k) => goToTlt(k), inicio: () => goToTlt(), foco: (k, i) => abreTrilha(k, i), tour, concluir, verifica, fazer, ouvir, gravar, gravador, apagarVoz, quiz, corrige, cert, guia, copiaConvite,
    _trilhas: TRILHAS,
  };
})();
