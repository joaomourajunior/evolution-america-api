/* Evolution America — 🧪 Laboratório de IA: quatro desafios interativos, um para cada fase do caminho.
   • 🤖 Ensine o EVO (IA Explorer): a criança ensina com exemplos e vê o robô acertar ou errar no teste.
   • ✍️ Laboratório de prompt (IA Builder): nota de 0 a 5 estrelas, com dicas, em 3 missões.
   • 🔎 Detetive de fatos (IA Creator): confiar ou conferir o que a IA disse.
   • 🔗 Monte o fluxo (IA Professional em diante): colocar as etapas de uma automação na ordem certa.
   Funciona no aparelho, sem custo. Vencer com 70% ou mais vale 10 pontos (uma vez por desafio). */
'use strict';
(function () {
  const L = (window.EA && EA.lang) || 'pt-BR';
  const I = { 'pt-BR': 0, en: 1, es: 2 }[L] || 0;
  const T3 = (a) => a[I] || a[0];
  const EVO_IMG = '<img class="lb-evo-mini" src="assets/evo-mascote.webp?v=1" alt="EVO">';
  const D = {
    lab: ['🧪 Laboratório de IA', '🧪 AI Lab', '🧪 Laboratorio de IA'], labDica: ['Desafios para aprender brincando. Vencer com 70% ou mais vale +10 pontos.', 'Challenges to learn by playing. Winning with 70% or more earns +10 points.', 'Desafíos para aprender jugando. Ganar con 70% o más vale +10 puntos.'],
    jogar: ['▶ Jogar', '▶ Play', '▶ Jugar'], deNovo: ['↻ Jogar de novo', '↻ Play again', '↻ Jugar otra vez'], fechar: ['Fechar', 'Close', 'Cerrar'], abreNo: ['🔒 Abre no {c}', '🔒 Opens in {c}', '🔒 Se abre en {c}'],
    melhor: ['Melhor: {p}%', 'Best: {p}%', 'Mejor: {p}%'], venceu: ['✅ Vencido', '✅ Won', '✅ Ganado'], ganhou: ['🎉 Desafio vencido! +10 pontos', '🎉 Challenge won! +10 points', '🎉 ¡Desafío ganado! +10 puntos'],
    resultado: ['Resultado: {a} de {t} ({p}%)', 'Result: {a} of {t} ({p}%)', 'Resultado: {a} de {t} ({p}%)'], quase: ['Quase! Com 70% você vence. Tente de novo.', 'Almost! You win with 70%. Try again.', '¡Casi! Con 70% ganas. Inténtalo otra vez.'], parabens: ['Parabéns! Você venceu este desafio.', 'Congratulations! You won this challenge.', '¡Felicidades! Ganaste este desafío.'],
    // ensine
    e_t: ['Ensine o EVO', 'Teach EVO', 'Enseña a EVO'], e_d: ['Mostre exemplos e veja se o EVO, nosso robô, aprende a separar frutas e hortaliças.', 'Show examples and see if EVO, our robot, learns to sort fruits and vegetables.', 'Muestra ejemplos y mira si EVO, nuestro robot, aprende a separar frutas y hortalizas.'],
    e_fase1: ['Fase 1 · Ensinar: diga ao EVO o que é cada um.', 'Step 1 · Teach: tell EVO what each one is.', 'Fase 1 · Enseñar: dile a EVO qué es cada uno.'], e_fase2: ['Fase 2 · Teste: agora o EVO tenta sozinho!', 'Step 2 · Test: now EVO tries alone!', 'Fase 2 · Prueba: ¡ahora EVO lo intenta solo!'],
    fruta: ['🍎 Fruta', '🍎 Fruit', '🍎 Fruta'], legume: ['🥬 Hortaliça', '🥬 Vegetable', '🥬 Hortaliza'], classe: ['Classificação da Embrapa Hortaliças: hortaliça é a planta da horta de que comemos raiz, tubérculo, bulbo, folha, flor ou fruto (como o pepino).', 'Classification used: a vegetable is a garden plant whose root, tuber, bulb, leaf, flower or fruit (like cucumber) we eat.', 'Clasificación usada: una hortaliza es una planta de huerta de la que comemos raíz, tubérculo, bulbo, hoja, flor o fruto (como el pepino).'], robo: ['O EVO acha que é:', 'EVO thinks it is:', 'EVO cree que es:'], certo: ['Certo!', 'Right!', '¡Correcto!'], errado: ['Errou! Era', 'Wrong! It was', '¡Falló! Era'], prox: ['Próximo ▶', 'Next ▶', 'Siguiente ▶'],
    e_licao: ['💡 O EVO só sabe o que aprendeu com os seus exemplos. Exemplos errados ou poucos exemplos fazem a IA errar. É assim com toda IA: ela aprende com dados!', '💡 EVO only knows what it learned from your examples. Wrong or few examples make AI fail. Every AI works like this: it learns from data!', '💡 EVO solo sabe lo que aprendió con tus ejemplos. Ejemplos equivocados o pocos ejemplos hacen fallar a la IA. ¡Así es toda IA: aprende con datos!'],
    e_mais: ['Ensinar com 10 exemplos', 'Teach with 10 examples', 'Enseñar con 10 ejemplos'], pensando: ['pensando…', 'thinking…', 'pensando…'],
    // prompt
    p_t: ['✍️ Laboratório de prompt', '✍️ Prompt lab', '✍️ Laboratorio de prompt'], p_d: ['Transforme pedidos fracos em prompts campeões. Ganhe 4 estrelas ou mais em cada missão.', 'Turn weak requests into champion prompts. Get 4 stars or more in each mission.', 'Convierte pedidos débiles en prompts campeones. Logra 4 estrellas o más en cada misión.'],
    p_missao: ['Missão {n} de 3 · melhore este pedido:', 'Mission {n} of 3 · improve this request:', 'Misión {n} de 3 · mejora este pedido:'], p_escreva: ['Escreva aqui o seu prompt melhorado…', 'Write your improved prompt here…', 'Escribe aquí tu prompt mejorado…'], p_avaliar: ['Avaliar meu prompt', 'Rate my prompt', 'Evaluar mi prompt'],
    p_obj: ['Objetivo claro (explique, crie, resuma…)', 'Clear goal (explain, create, summarize…)', 'Objetivo claro (explica, crea, resume…)'], p_ctx: ['Contexto (quem é você, para quem é)', 'Context (who you are, who it is for)', 'Contexto (quién eres, para quién es)'], p_fmt: ['Formato (lista, tópicos, tabela, nº de palavras)', 'Format (list, bullet points, table, word count)', 'Formato (lista, puntos, tabla, nº de palabras)'], p_ex: ['Exemplo ou modelo', 'Example or model', 'Ejemplo o modelo'], p_det: ['Detalhes suficientes (mais de 80 letras)', 'Enough detail (over 80 letters)', 'Detalles suficientes (más de 80 letras)'],
    p_ok4: ['Ótimo! Missão cumprida.', 'Great! Mission complete.', '¡Genial! Misión cumplida.'], p_falta: ['Falta pouco. Acrescente o que está sem ✔.', 'Almost there. Add what is missing a ✔.', 'Falta poco. Agrega lo que no tiene ✔.'],
    // detetive
    d_t: ['🔎 Detetive de fatos', '🔎 Fact detective', '🔎 Detective de datos'], d_d: ['A IA disse... dá para confiar ou é melhor conferir? Descubra as alucinações.', 'The AI said... can you trust it or should you check? Find the hallucinations.', 'La IA dijo... ¿se puede confiar o mejor verificar? Descubre las alucinaciones.'],
    d_disse: ['A IA disse:', 'The AI said:', 'La IA dijo:'], d_conf: ['✅ Pode confiar', '✅ You can trust it', '✅ Se puede confiar'], d_desc: ['🔎 Desconfie e confira', '🔎 Be suspicious and check', '🔎 Desconfía y verifica'],
    // fluxo
    f_t: ['🔗 Monte o fluxo', '🔗 Build the flow', '🔗 Arma el flujo'], f_d: ['Toque nas etapas na ordem certa para montar uma automação com IA.', 'Tap the steps in the right order to build an AI automation.', 'Toca las etapas en el orden correcto para armar una automatización con IA.'],
    f_toque: ['Toque na etapa que vem primeiro:', 'Tap the step that comes first:', 'Toca la etapa que va primero:'], f_desfaz: ['↶ Desfazer', '↶ Undo', '↶ Deshacer'], f_conferir: ['Conferir', 'Check', 'Verificar'], f_cenario: ['Cenário {n} de 3', 'Scenario {n} of 3', 'Escenario {n} de 3'], f_dica: ['💡 Todo fluxo tem: gatilho → a IA entende → busca ou faz → uma pessoa aprova o que é importante → ação e registro.', '💡 Every flow has: trigger → AI understands → looks up or acts → a person approves what matters → action and log.', '💡 Todo flujo tiene: disparador → la IA entiende → busca o hace → una persona aprueba lo importante → acción y registro.'],
  };
  const t = (k, v) => { let s = T3(D[k]); if (v) Object.keys(v).forEach((n) => { s = s.split('{' + n + '}').join(v[n]); }); return s; };
  const e = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const emb = (a) => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  const toast = (m) => { if (typeof showToast === 'function') showToast(m); };

  /* ---------- dados dos desafios ---------- */
  // [emoji, nomes pt/en/es, fruta?, doce, verde, cresce sob a terra, redondo]
  // Classificação revisada pela Embrapa Hortaliças: hortaliça inclui raízes, tubérculos, bulbos, folhas, flores e frutos (ex.: pepino);
  // milho (cereal) e ervilha (grão) ficaram fora para não confundir. [emoji, nomes, fruta?, doce, verde, sob a terra, redondo, tipo]
  const TIPO = { fruta: ['fruta', 'fruit', 'fruta'], raiz: ['hortaliça-raiz', 'root vegetable', 'hortaliza de raíz'], tuberculo: ['hortaliça-tubérculo', 'tuber vegetable', 'hortaliza de tubérculo'], bulbo: ['hortaliça bulbosa', 'bulb vegetable', 'hortaliza de bulbo'], folha: ['hortaliça folhosa', 'leafy vegetable', 'hortaliza de hoja'], flor: ['hortaliça de inflorescência (flor)', 'flower vegetable (inflorescence)', 'hortaliza de inflorescencia (flor)'], fruto: ['hortaliça-fruto', 'fruit vegetable', 'hortaliza de fruto'] };
  const ITENS = [
    ['🍎', ['maçã', 'apple', 'manzana'], 1, .8, .1, 0, 1, 'fruta'], ['🍌', ['banana', 'banana', 'plátano'], 1, .9, 0, 0, 0, 'fruta'], ['🍇', ['uva', 'grapes', 'uva'], 1, .9, .2, 0, 1, 'fruta'], ['🍓', ['morango', 'strawberry', 'fresa'], 1, .9, 0, 0, .6, 'fruta'],
    ['🍊', ['laranja', 'orange', 'naranja'], 1, .7, 0, 0, 1, 'fruta'], ['🍉', ['melancia', 'watermelon', 'sandía'], 1, .8, .6, 0, 1, 'fruta'], ['🍍', ['abacaxi', 'pineapple', 'piña'], 1, .8, .2, 0, .4, 'fruta'], ['🍐', ['pera', 'pear', 'pera'], 1, .8, .6, 0, .7, 'fruta'],
    ['🍑', ['pêssego', 'peach', 'durazno'], 1, .9, 0, 0, 1, 'fruta'], ['🥝', ['kiwi', 'kiwi', 'kiwi'], 1, .7, .7, 0, .8, 'fruta'], ['🍒', ['cereja', 'cherries', 'cerezas'], 1, .9, 0, 0, 1, 'fruta'], ['🥭', ['manga', 'mango', 'mango'], 1, .9, .2, 0, .6, 'fruta'],
    ['🥕', ['cenoura', 'carrot', 'zanahoria'], 0, .3, 0, 1, 0, 'raiz'], ['🍠', ['batata-doce', 'sweet potato', 'batata'], 0, .5, 0, 1, .4, 'raiz'], ['🥔', ['batata', 'potato', 'papa'], 0, .1, 0, 1, .8, 'tuberculo'],
    ['🧅', ['cebola', 'onion', 'cebolla'], 0, .1, 0, 1, 1, 'bulbo'], ['🧄', ['alho', 'garlic', 'ajo'], 0, 0, 0, 1, .9, 'bulbo'], ['🥬', ['alface', 'lettuce', 'lechuga'], 0, 0, 1, 0, .5, 'folha'],
    ['🥦', ['brócolis', 'broccoli', 'brócoli'], 0, 0, 1, 0, .5, 'flor'], ['🥒', ['pepino', 'cucumber', 'pepino'], 0, .1, 1, 0, 0, 'fruto'], ['🍆', ['berinjela', 'eggplant', 'berenjena'], 0, 0, .1, 0, .3, 'fruto'], ['🫑', ['pimentão', 'bell pepper', 'pimiento'], 0, .2, .8, 0, .6, 'fruto'],
  ];
  const PROMPTS = [['fale sobre dinossauros', 'talk about dinosaurs', 'habla de dinosaurios'], ['me ajuda na prova', 'help me with the test', 'ayúdame con el examen'], ['faz um texto de aniversário', 'write a birthday text', 'haz un texto de cumpleaños']];
  const RX = {
    obj: [/\b(explique|explica|crie|cria|fa[çc]a|escreva|resuma|liste|compare|sugira|monte|gere|ajude|elabore|mostre|d[êe])\b/i, /\b(explain|create|make|write|summari[sz]e|list|compare|suggest|build|generate|help|show|give|draft)\b/i, /\b(explica|crea|haz|escribe|resume|lista|compara|sugiere|arma|genera|ayuda|muestra|da|elabora)\b/i],
    ctx: [/\b(sou|estou|tenho|minha|meu|para (o|a|os|as|um|uma|minha|meu|crian[çc]as|alunos)|anos|s[ée]rie|\d+º ano|turma|p[úu]blico|professor|aluno)\b/i, /\b(i am|i'm|my|for (my|a|an|kids|students|children)|grade|years old|audience|teacher|student|class)\b/i, /\b(soy|estoy|tengo|mi|para (mi|un|una|los|las|niños|alumnos)|grado|años|público|profesor|alumno|clase)\b/i],
    fmt: [/\b(t[óo]picos|lista|tabela|passos|par[áa]grafos?|palavras|linhas|frases|itens|resumo|em \d+|\d+ (dicas|ideias|pontos))\b/i, /\b(bullet|points|list|table|steps|paragraphs?|words|lines|sentences|items|in \d+|\d+ (tips|ideas|points))\b/i, /\b(puntos|lista|tabla|pasos|p[áa]rrafos?|palabras|l[íi]neas|frases|[íi]tems|en \d+|\d+ (consejos|ideas|puntos))\b/i],
    ex: [/\b(exemplo|por exemplo|modelo|tipo assim|como este|assim:)/i, /\b(example|for instance|such as|like this|sample|model)\b/i, /\b(ejemplo|por ejemplo|modelo|como este|así:)/i],
  };
  const FATOS = [
    [1, ['A água ferve a 100 °C ao nível do mar.', 'Water boils at 100 °C at sea level.', 'El agua hierve a 100 °C al nivel del mar.'], ['Correto: é um fato científico confirmado em qualquer livro de Ciências.', 'Correct: a scientific fact confirmed in any Science book.', 'Correcto: es un hecho científico confirmado en cualquier libro de Ciencias.']],
    [0, ['A Grande Muralha da China pode ser vista da Lua a olho nu.', 'The Great Wall of China can be seen from the Moon with the naked eye.', 'La Gran Muralla China se puede ver desde la Luna a simple vista.'], ['É um mito famoso. Astronautas confirmam que não dá para ver. A IA repete mitos que aparecem muito na internet.', 'It is a famous myth. Astronauts confirm you cannot see it. AI repeats myths that appear a lot online.', 'Es un mito famoso. Los astronautas confirman que no se ve. La IA repite mitos que aparecen mucho en internet.']],
    [0, ['Segundo um estudo de 2021 do Dr. Marcos Ribeiro, 87% dos alunos aprendem melhor com IA.', 'According to a 2021 study by Dr. Mark Ribeiro, 87% of students learn better with AI.', 'Según un estudio de 2021 del Dr. Marcos Ribeiro, el 87% de los alumnos aprende mejor con IA.'], ['Nome, ano e número bem certinhos podem ser inventados (alucinação). Procure o estudo de verdade antes de usar.', 'Precise names, years and numbers can be invented (hallucination). Look for the real study before using it.', 'Nombres, años y números muy precisos pueden ser inventados (alucinación). Busca el estudio real antes de usarlo.']],
    [1, ['O coração humano tem quatro cavidades.', 'The human heart has four chambers.', 'El corazón humano tiene cuatro cavidades.'], ['Correto: dois átrios e dois ventrículos. Está em qualquer livro de Biologia.', 'Correct: two atria and two ventricles. It is in any Biology book.', 'Correcto: dos aurículas y dos ventrículos. Está en cualquier libro de Biología.']],
    [0, ['Einstein tirou notas baixas em Matemática na escola.', 'Einstein got bad grades in Math at school.', 'Einstein sacaba malas notas en Matemáticas en la escuela.'], ['Mito! Ele era excelente em Matemática. Histórias curiosas que viralizam nem sempre são verdade.', 'Myth! He was excellent at Math. Viral fun stories are not always true.', '¡Mito! Era excelente en Matemáticas. Las historias curiosas virales no siempre son verdad.']],
    [0, ['Esta foto mostra um famoso dançando na rua ontem (imagem viral, sem fonte).', 'This photo shows a celebrity dancing in the street yesterday (viral image, no source).', 'Esta foto muestra a un famoso bailando en la calle ayer (imagen viral, sin fuente).'], ['Pode ser deepfake. Imagem sem fonte deve ser conferida em veículos confiáveis antes de compartilhar.', 'It may be a deepfake. An image with no source must be checked in reliable outlets before sharing.', 'Puede ser deepfake. Una imagen sin fuente debe verificarse en medios confiables antes de compartir.']],
    [1, ['O Brasil tem 26 estados e o Distrito Federal.', 'Brazil has 26 states and the Federal District.', 'Brasil tiene 26 estados y el Distrito Federal.'], ['Correto: dá para confirmar no site oficial do IBGE.', 'Correct: you can confirm it on the official IBGE (Brazilian statistics) website.', 'Correcto: se puede confirmar en el sitio oficial del IBGE (estadística de Brasil).']],
    [0, ['Morcegos são completamente cegos.', 'Bats are completely blind.', 'Los murciélagos son completamente ciegos.'], ['Mito: morcegos enxergam, e muitos também usam o eco para se orientar.', 'Myth: bats can see, and many also use echoes to find their way.', 'Mito: los murciélagos ven, y muchos también usan el eco para orientarse.']],
  ];
  const FLUXOS = [
    [['Atendimento da padaria', 'Bakery customer service', 'Atención de la panadería'], [['Cliente manda mensagem no WhatsApp', 'A customer sends a WhatsApp message', 'Un cliente manda un mensaje por WhatsApp'], ['A IA entende a dúvida (preço, horário ou encomenda)', 'The AI understands the question (price, hours or order)', 'La IA entiende la duda (precio, horario o pedido)'], ['A IA busca a resposta na tabela da padaria', 'The AI looks up the answer in the bakery table', 'La IA busca la respuesta en la tabla de la panadería'], ['Encomendas vão para a dona aprovar', 'Orders go to the owner for approval', 'Los pedidos van a la dueña para aprobar'], ['A resposta é enviada e tudo fica registrado', 'The answer is sent and everything is logged', 'Se envía la respuesta y todo queda registrado']]],
    [['Matrícula na escola', 'School enrollment', 'Matrícula en la escuela'], [['Chega o formulário de matrícula', 'The enrollment form arrives', 'Llega el formulario de matrícula'], ['Um agente confere se faltam documentos', 'An agent checks for missing documents', 'Un agente verifica si faltan documentos'], ['Outro agente escreve o e-mail para a família', 'Another agent writes the email to the family', 'Otro agente escribe el correo a la familia'], ['A secretaria revisa e aprova', 'The school office reviews and approves', 'La secretaría revisa y aprueba'], ['O e-mail sai e o registro é salvo', 'The email goes out and the record is saved', 'Sale el correo y se guarda el registro']]],
    [['Relatório de vendas', 'Sales report', 'Informe de ventas'], [['Toda sexta às 17h o fluxo começa sozinho', 'Every Friday at 5 pm the flow starts on its own', 'Cada viernes a las 17 h el flujo empieza solo'], ['Junta as vendas da semana da planilha', 'Collects the week’s sales from the spreadsheet', 'Junta las ventas de la semana de la hoja'], ['A IA resume os números e destaca mudanças', 'The AI summarizes the numbers and highlights changes', 'La IA resume los números y destaca cambios'], ['O gestor confere o resumo', 'The manager checks the summary', 'El gerente revisa el resumen'], ['O relatório é enviado para a equipe', 'The report is sent to the team', 'El informe se envía al equipo']]],
  ];
  const LABS = [
    { id: 'ensine', m: 'm1', ic: 'evo', tit: 'e_t', desc: 'e_d', jogo: jogoEnsine },
    { id: 'prompt', m: 'm2', ic: '✍️', tit: 'p_t', desc: 'p_d', jogo: jogoPrompt },
    { id: 'detetive', m: 'm3', ic: '🔎', tit: 'd_t', desc: 'd_d', jogo: jogoDetetive },
    { id: 'fluxo', m: 'm4', ic: '🔗', tit: 'f_t', desc: 'f_d', jogo: jogoFluxo },
  ];

  /* ---------- janela e resultado ---------- */
  function janela() {
    const f = document.createElement('div'); f.className = 'modal-overlay active ea-janela lb-janela'; f.setAttribute('data-notr', '');
    f.innerHTML = '<div class="modal-card ea-form-card"><button type="button" class="lb-x" aria-label="x">✕</button><div class="lb-corpo"></div></div>';
    f.querySelector('.lb-x').onclick = () => f.remove();
    document.body.appendChild(f); return f.querySelector('.lb-corpo');
  }
  async function fim(c, lab, acertos, total, extra) {
    const p = Math.round(acertos / total * 100);
    c.innerHTML = `<div class="lb-fim"><div class="lb-grande">${p >= 70 ? '🏆' : '💪'}</div><h2>${e(t('resultado', { a: acertos, t: total, p }))}</h2><p>${e(p >= 70 ? t('parabens') : t('quase'))}</p>${extra ? `<p class="ea-dica">${e(extra)}</p>` : ''}<div class="ea-janela-bt"><button type="button" class="btn-ghost" data-a="sai">${e(t('fechar'))}</button><button type="button" class="btn-primary" data-a="de">${e(t('deNovo'))}</button></div></div>`;
    c.querySelector('[data-a="sai"]').onclick = () => c.closest('.lb-janela').remove();
    c.querySelector('[data-a="de"]').onclick = () => lab.jogo(c, lab);
    if (document.body.classList.contains('ea-resp')) return;
    try { const r = await apiFetch('/students/reconhecimento/lab/' + lab.id, { method: 'POST', body: JSON.stringify({ acertos, total }) }); if (r.ganhou) toast(t('ganhou')); LAB_RES[lab.id] = r.lab; desenhaCards(); } catch (_) {}
  }
  const nome = (it) => T3(it[1]);

  /* ---------- 🤖 Ensine o robô ---------- */
  function jogoEnsine(c, lab, n) {
    n = n || 6;
    const ordem = emb(ITENS); const frutas = ordem.filter((x) => x[2]), leg = ordem.filter((x) => !x[2]);
    const ensino = emb(frutas.slice(0, Math.ceil(n / 2)).concat(leg.slice(0, Math.floor(n / 2))));
    const teste = emb(frutas.slice(Math.ceil(n / 2), Math.ceil(n / 2) + 3).concat(leg.slice(Math.floor(n / 2), Math.floor(n / 2) + 3)));
    const memoria = [];
    let i = 0;
    const passoEnsino = () => {
      if (i >= ensino.length) { i = 0; return passoTeste(0); }
      const it = ensino[i];
      c.innerHTML = `<h2>${EVO_IMG} ${e(t('e_t'))}</h2><p class="lb-fase">${e(t('e_fase1'))} (${i + 1}/${ensino.length})</p><div class="lb-item"><span>${it[0]}</span><b>${e(nome(it))}</b></div>${i === 0 ? `<p class="lb-classe">${e(t('classe'))}</p>` : ''}
        <div class="lb-bts"><button type="button" class="btn-primary" data-r="1">${e(t('fruta'))}</button><button type="button" class="btn-primary" data-r="0">${e(t('legume'))}</button></div>
        <div class="lb-mem">${EVO_IMG} ${memoria.map((x) => `<span title="${e(nome(x.it))}">${x.it[0]}${x.r ? '🍎' : '🥕'}</span>`).join('')}</div>`;
      c.querySelectorAll('[data-r]').forEach((b) => { b.onclick = () => { memoria.push({ it, r: Number(b.dataset.r) }); i++; passoEnsino(); }; });
    };
    let acertos = 0;
    const palpite = (it) => { let best = null, d = 1e9; memoria.forEach((m) => { const dd = [3, 4, 5, 6].reduce((s, k) => s + (m.it[k] - it[k]) ** 2, 0); if (dd < d) { d = dd; best = m; } }); return best ? best.r : 1; };
    const passoTeste = (j) => {
      if (j >= teste.length) return fim(c, lab, acertos, teste.length, t('e_licao'));
      const it = teste[j]; const g = palpite(it); const ok = g === it[2]; if (ok) acertos++;
      c.innerHTML = `<h2>${EVO_IMG} ${e(t('e_t'))}</h2><p class="lb-fase">${e(t('e_fase2'))} (${j + 1}/${teste.length})</p><div class="lb-item"><span>${it[0]}</span><b>${e(nome(it))}</b><small class="lb-tipo">${e(T3(TIPO[it[7]]))}</small></div><div class="lb-robo">${EVO_IMG} ${e(t('pensando'))}</div>`;
      setTimeout(() => {
        const r = c.querySelector('.lb-robo'); if (!r) return;
        r.innerHTML = `${EVO_IMG} ${e(t('robo'))} <b>${e(g ? t('fruta') : t('legume'))}</b><div class="lb-veredito ${ok ? 'ok' : 'erro'}">${ok ? '✅ ' + e(t('certo')) : '❌ ' + e(t('errado')) + ' ' + e(it[2] ? t('fruta') : t('legume'))}</div><button type="button" class="btn-primary">${e(t('prox'))}</button>`;
        r.querySelector('button').onclick = () => passoTeste(j + 1);
      }, 700);
    };
    passoEnsino();
  }

  /* ---------- ✍️ Laboratório de prompt ---------- */
  function notaPrompt(s) {
    const r = { obj: RX.obj[I].test(s) || RX.obj[0].test(s), ctx: RX.ctx[I].test(s) || RX.ctx[0].test(s), fmt: RX.fmt[I].test(s) || RX.fmt[0].test(s), ex: RX.ex[I].test(s) || RX.ex[0].test(s), det: s.trim().length > 80 };
    return { r, n: Object.values(r).filter(Boolean).length };
  }
  function jogoPrompt(c, lab) {
    let k = 0, venceu = 0;
    const missao = () => {
      if (k >= PROMPTS.length) return fim(c, lab, venceu, PROMPTS.length);
      let jaVenceu = false;
      c.innerHTML = `<h2>${e(t('p_t'))}</h2><p class="lb-fase">${e(t('p_missao', { n: k + 1 }))}</p><div class="lb-fraco">“${e(T3(PROMPTS[k]))}”</div>
        <textarea class="lb-txt" rows="5" placeholder="${e(t('p_escreva'))}"></textarea><button type="button" class="btn-primary" data-a="av">${e(t('p_avaliar'))}</button><div class="lb-nota"></div>`;
      c.querySelector('[data-a="av"]').onclick = () => {
        const s = c.querySelector('.lb-txt').value; const { r, n } = notaPrompt(s);
        const it = [['obj', 'p_obj'], ['ctx', 'p_ctx'], ['fmt', 'p_fmt'], ['ex', 'p_ex'], ['det', 'p_det']];
        c.querySelector('.lb-nota').innerHTML = `<div class="lb-estrelas">${'★'.repeat(n)}<span>${'★'.repeat(5 - n)}</span></div><ul class="lb-crit">${it.map(([a, b]) => `<li class="${r[a] ? 'ok' : ''}">${r[a] ? '✔' : '○'} ${e(t(b))}</li>`).join('')}</ul>
          <p><b>${e(n >= 4 ? t('p_ok4') : t('p_falta'))}</b></p>${n >= 4 ? `<button type="button" class="btn-primary" data-a="px">${e(t('prox'))}</button>` : ''}`;
        const px = c.querySelector('[data-a="px"]'); if (px) px.onclick = () => { if (!jaVenceu) { venceu++; jaVenceu = true; } k++; missao(); };
      };
    };
    missao();
  }

  /* ---------- 🔎 Detetive de fatos ---------- */
  function jogoDetetive(c, lab) {
    const lista = emb(FATOS); let j = 0, acertos = 0;
    const passo = () => {
      if (j >= lista.length) return fim(c, lab, acertos, lista.length);
      const f = lista[j];
      c.innerHTML = `<h2>${e(t('d_t'))}</h2><p class="lb-fase">${j + 1}/${lista.length}</p><div class="lb-fala"><small>🤖 ${e(t('d_disse'))}</small><p>“${e(T3(f[1]))}”</p></div>
        <div class="lb-bts"><button type="button" class="btn-primary" data-r="1">${e(t('d_conf'))}</button><button type="button" class="btn-primary" data-r="0">${e(t('d_desc'))}</button></div><div class="lb-exp"></div>`;
      c.querySelectorAll('[data-r]').forEach((b) => { b.onclick = () => {
        const ok = Number(b.dataset.r) === f[0]; if (ok) acertos++;
        c.querySelectorAll('[data-r]').forEach((x) => { x.disabled = true; });
        c.querySelector('.lb-exp').innerHTML = `<div class="lb-veredito ${ok ? 'ok' : 'erro'}">${ok ? '✅ ' + e(t('certo')) : '❌'} ${e(T3(f[2]))}</div><button type="button" class="btn-primary">${e(t('prox'))}</button>`;
        c.querySelector('.lb-exp button').onclick = () => { j++; passo(); };
      }; });
    };
    passo();
  }

  /* ---------- 🔗 Monte o fluxo ---------- */
  function jogoFluxo(c, lab) {
    let k = 0, acertos = 0, total = 0;
    const cenario = () => {
      if (k >= FLUXOS.length) return fim(c, lab, acertos, total, t('f_dica'));
      const [tit, passos] = FLUXOS[k]; const ids = passos.map((_, i) => i); const mistura = emb(ids); const escolha = [];
      const desenha = () => {
        c.innerHTML = `<h2>${e(t('f_t'))}</h2><p class="lb-fase">${e(t('f_cenario', { n: k + 1 }))} · <b>${e(T3(tit))}</b></p>
          <ol class="lb-ordem">${escolha.map((i) => `<li>${e(T3(passos[i]))}</li>`).join('')}</ol>
          ${escolha.length < passos.length ? `<p class="lb-fase">${e(t('f_toque'))}</p><div class="lb-op">${mistura.filter((i) => !escolha.includes(i)).map((i) => `<button type="button" data-i="${i}">${e(T3(passos[i]))}</button>`).join('')}</div>` : ''}
          <div class="ea-janela-bt">${escolha.length ? `<button type="button" class="btn-ghost" data-a="un">${e(t('f_desfaz'))}</button>` : ''}${escolha.length === passos.length ? `<button type="button" class="btn-primary" data-a="ok">${e(t('f_conferir'))}</button>` : ''}</div>`;
        c.querySelectorAll('[data-i]').forEach((b) => { b.onclick = () => { escolha.push(Number(b.dataset.i)); desenha(); }; });
        const un = c.querySelector('[data-a="un"]'); if (un) un.onclick = () => { escolha.pop(); desenha(); };
        const ok = c.querySelector('[data-a="ok"]'); if (ok) ok.onclick = () => {
          let a = 0; escolha.forEach((v, i) => { if (v === i) a++; }); acertos += a; total += passos.length;
          c.querySelector('.lb-ordem').innerHTML = escolha.map((v, i) => `<li class="${v === i ? 'ok' : 'erro'}">${v === i ? '✅' : '❌'} ${e(T3(passos[v]))}</li>`).join('');
          c.querySelector('.ea-janela-bt').innerHTML = `<div class="lb-certa"><b>✔</b> ${passos.map((p) => e(T3(p))).join(' → ')}</div><button type="button" class="btn-primary" data-a="px">${e(t('prox'))}</button>`;
          c.querySelector('[data-a="px"]').onclick = () => { k++; cenario(); };
        };
      };
      desenha();
    };
    cenario();
  }

  /* ---------- seção no painel do estudante ---------- */
  let LAB_RES = {}, MODS = [];
  function desenhaCards() {
    const box = document.getElementById('lb-painel'); if (!box) return;
    const st = (m) => { const x = MODS.find((k) => k.id === m); return x ? x.status : 'bloqueado'; };
    const nomeC = (m) => { const x = MODS.find((k) => k.id === m); return x ? x.levelLabel : m; };
    box.innerHTML = `<div class="lb-cab"><h2>${e(t('lab'))}</h2><small>${e(t('labDica'))}</small></div><div class="lb-grade">` + LABS.map((lb) => {
      const aberto = ['concluido', 'atual'].includes(st(lb.m)) || (lb.id === 'fluxo' && ['m5', 'm6'].some((m) => ['concluido', 'atual'].includes(st(m))));
      const r = LAB_RES[lb.id];
      return `<div class="lb-card ${aberto ? '' : 'bloq'}"><span class="lb-ic">${lb.ic === 'evo' ? '<img class="lb-evo" src="assets/evo-mascote.webp?v=1" alt="EVO">' : lb.ic}</span><b>${e(t(lb.tit))}</b><small>${e(t(lb.desc))}</small>
        ${r ? `<i>${r.ok ? e(t('venceu')) + ' · ' : ''}${e(t('melhor', { p: r.melhor }))}</i>` : ''}
        ${aberto ? `<button type="button" class="btn-primary mini" data-lab="${lb.id}">${e(r ? t('deNovo') : t('jogar'))}</button>` : `<em>${e(t('abreNo', { c: nomeC(lb.m) }))}</em>`}</div>`;
    }).join('') + '</div>';
    box.querySelectorAll('[data-lab]').forEach((b) => { b.onclick = () => { const lb = LABS.find((x) => x.id === b.dataset.lab); lb.jogo(janela(), lb); }; });
  }
  async function montaPainel(modules) {
    MODS = modules || [];
    const gp = document.getElementById('student-game-path'); if (!gp || !IS_STUDENT || document.body.classList.contains('ea-resp')) return;
    let box = document.getElementById('lb-painel');
    if (!box) { box = document.createElement('section'); box.id = 'lb-painel'; box.className = 'lb-painel'; box.setAttribute('data-notr', ''); }
    const area = document.getElementById('student-current-module-box');
    const ref = area || gp; if (box.previousElementSibling !== ref) ref.after(box);
    desenhaCards();
    try { LAB_RES = (await apiFetch('/students/reconhecimento/lab')).labs || {}; desenhaCards(); } catch (_) {}
  }
  if (typeof renderGamePath === 'function') {
    const _gp = renderGamePath;
    renderGamePath = function (modules) { const r = _gp.apply(this, arguments); setTimeout(() => montaPainel(modules), 80); return r; };
  }
  window.EA_LAB = { notaPrompt, LABS, abrir: (id) => { const lb = LABS.find((x) => x.id === id); if (lb) lb.jogo(janela(), lb); } };
})();
