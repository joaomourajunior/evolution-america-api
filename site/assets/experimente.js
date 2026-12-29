/* Evolution America — 🚀 Sinta na pele: em cada aula, na aba prática (cinestésico), um link direto para uma
   ferramenta real e gratuita de IA (ou um desafio do nosso Laboratório), com o passo a passo e uma pergunta
   que mexe com a emoção do estudante. Ferramentas escolhidas: Quick, Draw!, AutoDraw e Teachable Machine
   (Google, grátis, sem conta), Google Lens, Fact Check Explorer, Planilhas e Sites do Google, Gemini/ChatGPT
   (13+ anos; menores usam com a família ou o professor no projetor) e Zapier (adultos). */
'use strict';
(function () {
  const L = (window.EA && EA.lang) || 'pt-BR';
  const I = { 'pt-BR': 0, en: 1, es: 2 }[L] || 0;
  const T3 = (a) => a[I] || a[0];
  const e = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const D = {
    tit: ['🚀 Sinta na pele', '🚀 Feel it for real', '🚀 Vívelo en carne propia'],
    abrir: ['Abrir agora ↗', 'Open now ↗', 'Abrir ahora ↗'], jogar: ['▶ Jogar agora', '▶ Play now', '▶ Jugar ahora'],
    passos: ['Passo a passo', 'Step by step', 'Paso a paso'], missao: ['Sua missão nesta aula', 'Your mission in this lesson', 'Tu misión en esta clase'],
    sentir: ['💬 Pense e sinta', '💬 Think and feel', '💬 Piensa y siente'],
    idade13: ['👨‍👩‍👧 Menores de 13 anos: façam juntos com a família ou com o professor no projetor (a ferramenta pede conta a partir de 13 anos).', '👨‍👩‍👧 Under 13: do it together with your family or with the teacher on the projector (the tool requires an account from age 13).', '👨‍👩‍👧 Menores de 13 años: háganlo junto con la familia o con el profesor en el proyector (la herramienta pide cuenta desde los 13 años).'],
    adulto: ['🔞 Ferramenta para maiores de 18 anos (conta gratuita). Menores acompanham a demonstração do professor.', '🔞 Tool for adults 18+ (free account). Minors follow the teacher’s demo.', '🔞 Herramienta para mayores de 18 años (cuenta gratuita). Los menores siguen la demostración del profesor.'],
    gratis: ['✅ Grátis, sem cadastro, funciona no celular e no computador.', '✅ Free, no sign-up, works on phone and computer.', '✅ Gratis, sin registro, funciona en el celular y la computadora.'],
    conta: ['✅ Grátis com conta Google.', '✅ Free with a Google account.', '✅ Gratis con cuenta de Google.'],
    lugar: ['🏫🏠 Dá para fazer na escola, ao vivo, ou no conforto de casa.', '🏫🏠 You can do it at school, live, or from the comfort of home.', '🏫🏠 Puedes hacerlo en la escuela, en vivo, o desde la comodidad de tu casa.'],
  };
  const t = (k) => T3(D[k]);
  // ferramentas (passo a passo + emoção) — url externa ou desafio do Laboratório
  const F = {
    quickdraw: { nome: 'Quick, Draw!', url: 'https://quickdraw.withgoogle.com/', ic: '✏️', nota: 'gratis',
      passos: [['Toque em “Let’s Draw!” (Vamos desenhar!).', 'Tap “Let’s Draw!”.', 'Toca “Let’s Draw!” (¡A dibujar!).'], ['Desenhe o que aparecer na tela em até 20 segundos.', 'Draw what appears on screen in up to 20 seconds.', 'Dibuja lo que aparezca en la pantalla en hasta 20 segundos.'], ['Escute a IA tentando adivinhar — e veja no final o que ela pensou de cada desenho.', 'Listen to the AI guessing — and see at the end what it thought of each drawing.', 'Escucha a la IA adivinando — y mira al final qué pensó de cada dibujo.']],
      sente: ['Como você se sentiu quando a máquina adivinhou seu desenho antes de você terminar? E quando ela errou feio?', 'How did you feel when the machine guessed your drawing before you finished? And when it got it totally wrong?', '¿Cómo te sentiste cuando la máquina adivinó tu dibujo antes de que terminaras? ¿Y cuando se equivocó feo?'] },
    qddata: { nome: 'Quick, Draw! · Dados', url: 'https://quickdraw.withgoogle.com/data', ic: '🌍', nota: 'gratis',
      passos: [['Escolha um desenho (por exemplo, gato ou bicicleta).', 'Pick a drawing (for example, cat or bicycle).', 'Elige un dibujo (por ejemplo, gato o bicicleta).'], ['Veja milhares de desenhos feitos por pessoas do mundo inteiro.', 'See thousands of drawings made by people all over the world.', 'Mira miles de dibujos hechos por personas de todo el mundo.'], ['Repare: estes são os DADOS que ensinam a IA a reconhecer desenhos.', 'Notice: these are the DATA that teach the AI to recognize drawings.', 'Fíjate: estos son los DATOS que enseñan a la IA a reconocer dibujos.']],
      sente: ['Imagine o seu desenho ali, ajudando a ensinar uma máquina usada no mundo todo. Qual desenho mais te surpreendeu?', 'Imagine your drawing there, helping teach a machine used all over the world. Which drawing surprised you most?', 'Imagina tu dibujo ahí, ayudando a enseñar a una máquina usada en todo el mundo. ¿Qué dibujo te sorprendió más?'] },
    autodraw: { nome: 'AutoDraw', url: 'https://www.autodraw.com/', ic: '🎨', nota: 'gratis',
      passos: [['Toque em “Start Drawing” (Começar a desenhar).', 'Tap “Start Drawing”.', 'Toca “Start Drawing” (Empezar a dibujar).'], ['Faça um rabisco simples: uma casa, um sol, um gato.', 'Make a simple doodle: a house, a sun, a cat.', 'Haz un garabato simple: una casa, un sol, un gato.'], ['Escolha, na barra de cima, o desenho bonito que a IA sugeriu.', 'Pick, in the top bar, the nice drawing the AI suggested.', 'Elige, en la barra de arriba, el dibujo bonito que la IA sugirió.']],
      sente: ['Seu rabisco virou arte em segundos. Quem é o artista: você, a IA ou os dois juntos?', 'Your doodle became art in seconds. Who is the artist: you, the AI or both together?', 'Tu garabato se volvió arte en segundos. ¿Quién es el artista: tú, la IA o los dos juntos?'] },
    tm: { nome: 'Teachable Machine', url: 'https://teachablemachine.withgoogle.com/', ic: '🧠', nota: 'gratis',
      passos: [['Toque em “Get Started” e escolha “Image Project” (projeto de imagem).', 'Tap “Get Started” and choose “Image Project”.', 'Toca “Get Started” y elige “Image Project” (proyecto de imagen).'], ['Crie 2 classes (ex.: mão aberta e mão fechada) e grave uns 30 exemplos de cada com a câmera.', 'Create 2 classes (e.g., open hand and closed fist) and record about 30 examples of each with the camera.', 'Crea 2 clases (ej.: mano abierta y mano cerrada) y graba unos 30 ejemplos de cada una con la cámara.'], ['Toque em “Train Model” e teste: mostre a mão e veja a IA acertar.', 'Tap “Train Model” and test: show your hand and watch the AI get it right.', 'Toca “Train Model” y prueba: muestra la mano y mira a la IA acertar.']],
      sente: ['Você acabou de ser o professor de uma inteligência artificial. Como é ensinar uma máquina?', 'You just became the teacher of an artificial intelligence. How does it feel to teach a machine?', 'Acabas de ser el profesor de una inteligencia artificial. ¿Qué se siente enseñar a una máquina?'] },
    chat: { nome: 'Gemini', url: 'https://gemini.google.com/', ic: '💬', nota: 'idade13', alt: { nome: 'ChatGPT', url: 'https://chatgpt.com/' },
      passos: [['Abra o assistente (Gemini ou ChatGPT) e entre com a sua conta.', 'Open the assistant (Gemini or ChatGPT) and sign in.', 'Abre el asistente (Gemini o ChatGPT) e inicia sesión.'], ['Faça a missão desta aula (abaixo).', 'Do this lesson’s mission (below).', 'Haz la misión de esta clase (abajo).'], ['Leia a resposta com olhar de cientista: está certa? Tem fonte? Dá para melhorar o pedido?', 'Read the answer like a scientist: is it right? Is there a source? Can the request be improved?', 'Lee la respuesta con ojo de científico: ¿es correcta? ¿Tiene fuente? ¿Se puede mejorar el pedido?']],
      sente: ['O que mais te impressionou na conversa? E em que momento você percebeu que precisava conferir?', 'What impressed you most in the conversation? And when did you realize you needed to check?', '¿Qué te impresionó más de la conversación? ¿Y en qué momento te diste cuenta de que tenías que verificar?'] },
    lens: { nome: 'Google Lens', url: 'https://lens.google/', ic: '🔍', nota: 'gratis',
      passos: [['Abra o Google Lens (no app do Google ou no navegador).', 'Open Google Lens (in the Google app or browser).', 'Abre Google Lens (en la app de Google o en el navegador).'], ['Aponte para uma planta, um objeto ou uma imagem da internet.', 'Point it at a plant, an object or an image from the internet.', 'Apunta a una planta, un objeto o una imagen de internet.'], ['Veja de onde a imagem veio e o que a IA reconheceu. Confira se faz sentido.', 'See where the image came from and what the AI recognized. Check if it makes sense.', 'Mira de dónde vino la imagen y qué reconoció la IA. Verifica si tiene sentido.']],
      sente: ['Você já compartilhou uma imagem sem saber de onde ela veio? Como se sente sabendo que agora consegue conferir?', 'Have you ever shared an image without knowing where it came from? How does it feel to know you can now check?', '¿Alguna vez compartiste una imagen sin saber de dónde venía? ¿Cómo te sientes al saber que ahora puedes verificar?'] },
    fact: { nome: 'Fact Check Explorer', url: 'https://toolbox.google.com/factcheck/explorer', ic: '🧾', nota: 'gratis',
      passos: [['Digite um assunto que está circulando nas redes.', 'Type a topic that is circulating on social media.', 'Escribe un tema que esté circulando en las redes.'], ['Veja o que agências de checagem já verificaram sobre ele.', 'See what fact-checking agencies have already verified about it.', 'Mira lo que las agencias de verificación ya comprobaron sobre él.'], ['Compare com o que uma IA disse sobre o mesmo assunto.', 'Compare it with what an AI said about the same topic.', 'Compáralo con lo que dijo una IA sobre el mismo tema.']],
      sente: ['Qual é a sensação de descobrir que algo que parecia verdade não era? Como você vai agir daqui pra frente?', 'How does it feel to find out something that seemed true wasn’t? How will you act from now on?', '¿Qué se siente descubrir que algo que parecía verdad no lo era? ¿Cómo vas a actuar de ahora en adelante?'] },
    sheets: { nome: ['Planilhas Google', 'Google Sheets', 'Hojas de cálculo de Google'], url: 'https://sheets.new/', ic: '📊', nota: 'conta',
      passos: [['Abra uma planilha nova (o link já cria).', 'Open a new spreadsheet (the link creates one).', 'Abre una hoja nueva (el enlace ya la crea).'], ['Faça a missão desta aula (abaixo) pedindo ajuda a um assistente de IA para a fórmula ou o gráfico.', 'Do this lesson’s mission (below), asking an AI assistant for help with the formula or chart.', 'Haz la misión de esta clase (abajo) pidiendo ayuda a un asistente de IA con la fórmula o el gráfico.'], ['Confira o resultado com uma conta feita à mão.', 'Check the result with a calculation done by hand.', 'Verifica el resultado con una cuenta hecha a mano.']],
      sente: ['Quanto tempo você economizou? O que faria com esse tempo livre toda semana?', 'How much time did you save? What would you do with that free time every week?', '¿Cuánto tiempo ahorraste? ¿Qué harías con ese tiempo libre cada semana?'] },
    sites: { nome: 'Google Sites', url: 'https://sites.google.com/', ic: '🌐', nota: 'conta',
      passos: [['Crie um site novo e dê a ele o seu nome.', 'Create a new site and give it your name.', 'Crea un sitio nuevo y ponle tu nombre.'], ['Coloque 3 projetos que você fez com IA: problema, o que fez, resultado.', 'Add 3 projects you made with AI: problem, what you did, result.', 'Pon 3 proyectos que hiciste con IA: problema, qué hiciste, resultado.'], ['Publique e mostre para alguém de confiança.', 'Publish it and show it to someone you trust.', 'Publícalo y muéstralo a alguien de confianza.']],
      sente: ['Olhe o seu portfólio pronto. O que a pessoa que você era no IA Explorer diria ao ver isso?', 'Look at your finished portfolio. What would the person you were in AI Explorer say seeing this?', 'Mira tu portafolio terminado. ¿Qué diría la persona que eras en IA Explorer al ver esto?'] },
    zapier: { nome: 'Zapier', url: 'https://zapier.com/', ic: '⚙️', nota: 'adulto',
      passos: [['Crie a conta gratuita e toque em “Create Zap”.', 'Create the free account and tap “Create Zap”.', 'Crea la cuenta gratuita y toca “Create Zap”.'], ['Escolha um gatilho (ex.: chegou um formulário) e uma ação (ex.: enviar um e-mail).', 'Choose a trigger (e.g., a form arrived) and an action (e.g., send an email).', 'Elige un disparador (ej.: llegó un formulario) y una acción (ej.: enviar un correo).'], ['Teste o fluxo e veja a automação funcionando sozinha.', 'Test the flow and watch the automation run on its own.', 'Prueba el flujo y mira la automatización funcionando sola.']],
      sente: ['Imagine esse fluxo trabalhando por você enquanto você dorme. Que tarefa da sua vida você entregaria a ele primeiro?', 'Imagine this flow working for you while you sleep. Which task in your life would you hand it first?', 'Imagina este flujo trabajando por ti mientras duermes. ¿Qué tarea de tu vida le darías primero?'] },
    lab_ensine: { lab: 'ensine', nome: ['Ensine o EVO', 'Teach EVO', 'Enseña a EVO'], ic: 'evo', sente: ['Quando o EVO errou, de quem era a culpa: dele ou dos exemplos que você deu?', 'When EVO got it wrong, whose fault was it: his or the examples you gave?', 'Cuando EVO se equivocó, ¿de quién fue la culpa: de él o de los ejemplos que le diste?'] },
    lab_prompt: { lab: 'prompt', nome: ['Laboratório de prompt', 'Prompt lab', 'Laboratorio de prompt'], ic: '✍️', sente: ['Qual foi a sensação de ver suas estrelas subindo a cada detalhe que você acrescentou?', 'How did it feel to see your stars go up with each detail you added?', '¿Qué sentiste al ver tus estrellas subir con cada detalle que agregaste?'] },
    lab_detetive: { lab: 'detetive', nome: ['Detetive de fatos', 'Fact detective', 'Detective de datos'], ic: '🔎', sente: ['Qual frase te enganou? O que isso te ensina sobre compartilhar coisas sem conferir?', 'Which sentence fooled you? What does that teach you about sharing without checking?', '¿Qué frase te engañó? ¿Qué te enseña eso sobre compartir sin verificar?'] },
    lab_fluxo: { lab: 'fluxo', nome: ['Monte o fluxo', 'Build the flow', 'Arma el flujo'], ic: '🔗', sente: ['Em qual etapa você colocaria uma pessoa para aprovar? Por quê?', 'At which step would you put a person to approve? Why?', '¿En qué etapa pondrías a una persona para aprobar? ¿Por qué?'] },
  };
  // missão de cada aula (uma frase) + ferramenta
  const A = {
    'm1-l1': ['quickdraw', ['Jogue 6 rodadas e conte quantas vezes a IA acertou.', 'Play 6 rounds and count how many times the AI got it right.', 'Juega 6 rondas y cuenta cuántas veces acertó la IA.']],
    'm1-l2': ['tm', ['Ensine a IA a diferenciar dois objetos da sua casa ou da sala de aula.', 'Teach the AI to tell apart two objects from your home or classroom.', 'Enseña a la IA a diferenciar dos objetos de tu casa o del salón.']],
    'm1-l3': ['qddata', ['Encontre o desenho mais engraçado de “gato” feito por alguém do outro lado do mundo.', 'Find the funniest “cat” drawn by someone on the other side of the world.', 'Encuentra el “gato” más divertido dibujado por alguien del otro lado del mundo.']],
    'm1-l4': ['autodraw', ['Faça um cartão para alguém da família só com desenhos criados junto com a IA.', 'Make a card for a family member using only drawings created with the AI.', 'Haz una tarjeta para alguien de tu familia solo con dibujos creados junto con la IA.']],
    'm2-l1': ['chat', ['Peça: “Explique o que você é em 3 frases para alguém da minha idade.”', 'Ask: “Explain what you are in 3 sentences for someone my age.”', 'Pide: “Explica qué eres en 3 frases para alguien de mi edad.”']],
    'm2-l2': ['lab_prompt', ['Ganhe 4 estrelas ou mais nas 3 missões.', 'Get 4 stars or more in the 3 missions.', 'Logra 4 estrellas o más en las 3 misiones.']],
    'm2-l3': ['chat', ['Peça um resumo de um assunto da escola em uma tabela com 3 colunas e compare com o livro.', 'Ask for a summary of a school topic in a 3-column table and compare it with the textbook.', 'Pide un resumen de un tema de la escuela en una tabla de 3 columnas y compáralo con el libro.']],
    'm2-l4': ['chat', ['Pergunte algo que você já sabe a resposta e tente achar um erro da IA.', 'Ask something you already know the answer to and try to find an AI mistake.', 'Pregunta algo cuya respuesta ya sabes e intenta encontrar un error de la IA.']],
    'm3-l1': ['chat', ['Peça 5 perguntas de revisão sobre a matéria da sua próxima prova e responda sem olhar.', 'Ask for 5 review questions on your next test’s subject and answer without looking.', 'Pide 5 preguntas de repaso sobre la materia de tu próximo examen y responde sin mirar.']],
    'm3-l2': ['autodraw', ['Crie o cartaz de um evento da escola e explique o que foi seu e o que foi da IA.', 'Create a poster for a school event and explain what was yours and what was the AI’s.', 'Crea el cartel de un evento escolar y explica qué fue tuyo y qué fue de la IA.']],
    'm3-l3': ['lens', ['Descubra a origem de uma imagem que circulou na internet.', 'Find the origin of an image that circulated online.', 'Descubre el origen de una imagen que circuló en internet.']],
    'm3-l4': ['lab_detetive', ['Acerte 6 ou mais das 8 frases e depois teste o Fact Check Explorer com um assunto real.', 'Get 6 or more of the 8 sentences right, then try Fact Check Explorer with a real topic.', 'Acierta 6 o más de las 8 frases y luego prueba Fact Check Explorer con un tema real.'], 'fact'],
    'm4-l1': ['sheets', ['Monte uma lista de tarefas da semana e peça à IA uma fórmula que conte quantas estão prontas.', 'Build a weekly to-do list and ask the AI for a formula that counts how many are done.', 'Arma una lista de tareas de la semana y pide a la IA una fórmula que cuente cuántas están listas.']],
    'm4-l2': ['chat', ['Transforme 3 tópicos soltos em um e-mail profissional e revise antes de “enviar”.', 'Turn 3 loose bullet points into a professional email and review it before “sending”.', 'Convierte 3 puntos sueltos en un correo profesional y revísalo antes de “enviar”.']],
    'm4-l3': ['chat', ['Peça para a IA fingir ser um cliente difícil e treine o seu atendimento.', 'Ask the AI to play a difficult customer and practice your service.', 'Pide a la IA que finja ser un cliente difícil y practica tu atención.']],
    'm4-l4': ['sheets', ['Cole 10 números (ex.: gastos do mês) e faça um gráfico com a ajuda da IA.', 'Paste 10 numbers (e.g., monthly expenses) and make a chart with the AI’s help.', 'Pega 10 números (ej.: gastos del mes) y haz un gráfico con ayuda de la IA.']],
    'm5-l1': ['chat', ['Peça à IA um plano em passos para organizar uma festa e marque onde ela precisaria de ferramentas.', 'Ask the AI for a step-by-step plan to organize a party and mark where it would need tools.', 'Pide a la IA un plan por pasos para organizar una fiesta y marca dónde necesitaría herramientas.']],
    'm5-l2': ['zapier', ['Ligue duas ferramentas: um formulário que gera um e-mail automático.', 'Connect two tools: a form that triggers an automatic email.', 'Conecta dos herramientas: un formulario que genera un correo automático.']],
    'm5-l3': ['lab_fluxo', ['Monte os 3 fluxos na ordem certa e depois desenhe o seu.', 'Build the 3 flows in the right order, then draw your own.', 'Arma los 3 flujos en el orden correcto y luego dibuja el tuyo.']],
    'm5-l4': ['chat', ['Peça: “Seja 3 especialistas (pesquisador, revisor e editor) e trabalhem juntos neste texto.”', 'Ask: “Be 3 experts (researcher, reviewer and editor) working together on this text.”', 'Pide: “Sé 3 expertos (investigador, revisor y editor) trabajando juntos en este texto.”']],
    'm6-l1': ['chat', ['Faça uma entrevista de emprego simulada para uma carreira de IA que te interessa.', 'Do a mock job interview for an AI career that interests you.', 'Haz una entrevista de trabajo simulada para una carrera de IA que te interese.']],
    'm6-l2': ['sites', ['Publique o seu portfólio com os projetos dos cursos anteriores.', 'Publish your portfolio with the projects from previous courses.', 'Publica tu portafolio con los proyectos de los cursos anteriores.']],
    'm6-l3': ['tm', ['Resolva um problema real da escola treinando um modelo (ex.: separar lixo reciclável).', 'Solve a real school problem by training a model (e.g., sorting recyclable trash).', 'Resuelve un problema real de la escuela entrenando un modelo (ej.: separar basura reciclable).']],
    'm1-l5': ['lab_ensine', ['Jogue duas vezes: com exemplos certos e trocando de propósito. Compare os acertos do EVO.', 'Play twice: with right examples and swapping them on purpose. Compare EVO’s hits.', 'Juega dos veces: con ejemplos correctos y cambiándolos a propósito. Compara los aciertos de EVO.'], 'quickdraw'],
    'm2-l5': ['lab_prompt', ['Use o Laboratório para chegar a 4 estrelas e depois aplique o prompt numa tarefa real da escola.', 'Use the Lab to reach 4 stars, then apply the prompt to a real school task.', 'Usa el Laboratorio para llegar a 4 estrellas y luego aplica el prompt a una tarea real de la escuela.']],
    'm3-l5': ['fact', ['Confirme 3 afirmações do seu material em duas fontes e registre na tabela de verificação.', 'Confirm 3 claims from your material in two sources and record them in the verification table.', 'Confirma 3 afirmaciones de tu material en dos fuentes y regístralas en la tabla de verificación.'], 'lens'],
    'm4-l5': ['sheets', ['Monte a tabela “tempo antes × tempo depois” da sua automação e calcule a economia semanal.', 'Build the “time before × time after” table for your automation and calculate weekly savings.', 'Arma la tabla “tiempo antes × tiempo después” de tu automatización y calcula el ahorro semanal.']],
    'm5-l5': ['lab_fluxo', ['Monte os fluxos do Laboratório e depois desenhe o fluxo do seu agente, marcando a aprovação humana.', 'Build the Lab flows, then draw your agent’s flow, marking human approval.', 'Arma los flujos del Laboratorio y luego dibuja el flujo de tu agente, marcando la aprobación humana.']],
    'm6-l5': ['quickdraw', ['Use o Quick, Draw! como abertura da sua mini-aula: o público joga e você explica como a IA aprende.', 'Use Quick, Draw! to open your mini-lesson: the audience plays and you explain how AI learns.', 'Usa Quick, Draw! como apertura de tu mini clase: el público juega y tú explicas cómo aprende la IA.'], 'tm'],
    'm6-l4': ['lab_ensine', ['Use o “Ensine o EVO” como aula-demonstração para um grupo de crianças.', 'Use “Teach EVO” as a demo lesson for a group of children.', 'Usa “Enseña a EVO” como clase demostrativa para un grupo de niños.']],
  };
  const EVO = '<img class="sp-evo" src="assets/evo-mascote.webp?v=1" alt="EVO">';
  function html(key) {
    const a = A[key]; if (!a) return '';
    const f = F[a[0]], extra = a[2] ? F[a[2]] : null;
    const extraBt = extra ? (extra.lab ? ` <button type="button" class="btn-ghost" data-lab="${extra.lab}">${e(Array.isArray(extra.nome) ? T3(extra.nome) : extra.nome)}</button>` : ` <a class="btn-ghost" href="${e(extra.url)}" target="_blank" rel="noopener noreferrer">${e(extra.nome)} ↗</a>`) : '';
    const botao = f.lab ? `<button type="button" class="btn-primary" data-lab="${f.lab}">${e(t('jogar'))}</button>`
      : `<a class="btn-primary" href="${e(f.url)}" target="_blank" rel="noopener noreferrer">${e(t('abrir'))}</a>${f.alt ? ` <a class="btn-ghost" href="${e(f.alt.url)}" target="_blank" rel="noopener noreferrer">${e(f.alt.nome)} ↗</a>` : ''}`;
    return `<div class="sp-box" data-notr>
      <div class="sp-cab"><span class="sp-ic">${f.ic === 'evo' ? EVO : e(f.ic)}</span><div><b>${e(t('tit'))}</b><strong>${e(Array.isArray(f.nome) ? T3(f.nome) : f.nome)}</strong></div></div>
      <p class="sp-missao"><b>${e(t('missao'))}:</b> ${e(T3(a[1]))}</p>
      ${f.passos ? `<ol class="sp-passos">${f.passos.map((p) => `<li>${e(T3(p))}</li>`).join('')}</ol>` : ''}
      <div class="sp-bts">${botao}${extraBt}</div>
      ${f.nota ? `<p class="sp-nota">${e(t(f.nota))}</p>` : ''}<p class="sp-nota">${e(t('lugar'))}</p>
      <div class="sp-sente"><b>${e(t('sentir'))}</b><p>${e(T3(f.sente))}</p></div>
    </div>`;
  }
  function liga(box) {
    box.querySelectorAll('[data-lab]').forEach((b) => { b.onclick = () => { const lb = window.EA_LAB && EA_LAB.LABS.find((x) => x.id === b.dataset.lab); if (lb && window.EA_LAB.abrir) EA_LAB.abrir(lb.id); }; });
  }
  function poe(painel, key) {
    if (!painel || !A[key]) return;
    const velho = painel.querySelector(':scope > .sp-box'); if (velho) velho.remove();
    painel.insertAdjacentHTML('afterbegin', html(key)); liga(painel);
  }
  // escola (e prévia do dono)
  if (typeof window.goToLesson === 'function') {
    const _gl = window.goToLesson;
    window.goToLesson = async function (mi, li) { const r = await _gl.apply(this, arguments); try { const m = COURSE.modules[mi]; if (m) poe(document.querySelector('#view-lesson .tab-panel[data-ch="kin"]'), m.id + '-l' + (li + 1)); } catch (_) {} return r; };
    try { goToLesson = window.goToLesson; } catch (_) {}
  }
  // estudante: a aba prática é desenhada a cada troca de aba
  if (typeof renderStudentLessonTab === 'function') {
    const _rs = renderStudentLessonTab;
    renderStudentLessonTab = function (content) { const r = _rs.apply(this, arguments); try { if (STUDENT_LESSON_TAB === 'kin') poe(document.getElementById('student-lesson-content'), STUDENT_LESSON_KEY); } catch (_) {} return r; };
  }
  window.EA_SINTA = { A, F, html };
})();
