// quiz-i18n.js — avaliações dos módulos em inglês e espanhol.
// A ordem das perguntas e das opções é a MESMA do português (quiz-data.js): a resposta certa vem de lá.
'use strict';

module.exports = {
  en: {
    m1: { title: 'Assessment — AI Explorer', questions: [
      { q: 'What is Artificial Intelligence, in practice?', options: ['A robot with its own consciousness, like in the movies', 'A system that recognizes patterns in data and uses them to predict or decide something', 'A program that only works with very fast internet', 'A person controlling the computer remotely'] },
      { q: 'When you get a video or music suggestion, what really happened?', options: ['Someone at the company picked it for you by hand', 'A system compared your behavior with that of similar people and made a bet on a suggestion', 'It was picked at random', 'The AI "felt" you would like it'] },
      { q: 'Which of the options below is NOT a good practice when talking with an AI?', options: ['Giving clear context about what you need', 'Asking for format examples when needed', 'Accepting any answer without checking if it makes sense', 'Rephrasing the question if the answer didn’t help'] },
      { q: 'Why did AI "leave the labs" in recent years?', options: ['Because it was banned from research', 'Because storing data got cheaper, computers got faster and better learning techniques appeared', 'Because people stopped using computers', 'There is no reason, it was a coincidence'] },
    ] },
    m2: { title: 'Assessment — AI Builder', questions: [
      { q: 'What is a "prompt"?', options: ['A system error', 'The instruction or question you give an AI', 'A type of computer virus', 'The name of the AI model'] },
      { q: 'What helps an AI give a better answer?', options: ['Vague questions, without context', 'Context, examples and the expected answer format', 'Very short, one-word questions', 'Never explaining what you want'] },
      { q: 'Data is important for AI because...', options: ['It has no real importance', 'It is the "raw material" AI uses to recognize patterns', 'It only takes up space on the computer', 'It is used only in video games'] },
      { q: 'What is automation, in the context of AI?', options: ['Having a repetitive task carried out automatically by a system', 'Turning the computer off by itself', 'A type of virus', 'The same thing as artificial intelligence'] },
    ] },
    m3: { title: 'Assessment — AI Creator', questions: [
      { q: 'What is generative AI?', options: ['An AI that only analyzes numbers', 'An AI that can create new content, like text, images or sound', 'An AI that deletes files', 'A type of computer virus'] },
      { q: 'Why is it important to check the information a generative AI gives?', options: ['It isn’t important, AI never makes mistakes', 'Because AI can "hallucinate" and present wrong information with confidence', 'Because all AI information is forbidden by law', 'Because the internet is slow'] },
      { q: 'What does it mean to use AI ethically?', options: ['Using it without worrying about copyright or bias', 'Considering bias, copyright and the impact of what is being created', 'Never using generative AI', 'Copying any result without citing the source'] },
      { q: 'A good use of AI for studying is:', options: ['Asking the AI to take the whole test for you', 'Using AI to create summaries and mind maps that help you understand the content better', 'Never reviewing what the AI produced', 'Completely avoiding AI in any educational context'] },
    ] },
    m4: { title: 'Assessment — AI Professional', questions: [
      { q: 'How can AI help a team’s productivity?', options: ['By completely replacing all employees', 'By automating repetitive tasks and supporting emails, spreadsheets and presentations', 'It has no practical use at work', 'Only in tech companies'] },
      { q: 'What is an AI customer-service chatbot?', options: ['An employee disguised as a robot', 'An automated assistant that helps answer customers', 'A computer virus', 'A type of marketing email'] },
      { q: 'When using AI to create reports, it is important to:', options: ['Accept any number without checking the data source', 'Review and validate the information before using it in an important decision', 'Never use AI for this', 'Delete the original data afterwards'] },
      { q: 'What is a good professional use of AI for emails?', options: ['Ask the AI to write from bullet points and then review the tone before sending', 'Send exactly what the AI writes, without reading it', 'Never use AI for professional communication', 'Use it only to write emojis'] },
    ] },
    m5: { title: 'Assessment — AI Specialist', questions: [
      { q: 'What is an AI agent?', options: ['A software salesperson', 'A system that makes decisions and carries out multi-step tasks more autonomously', 'A type of virus', 'The same thing as a simple chatbot'] },
      { q: 'What does it mean to "integrate" an AI with other tools?', options: ['Connecting the AI to systems and automations so it can act beyond just answering in text', 'Installing the AI on a USB drive', 'Disconnecting the AI from the internet', 'Changing the AI’s password regularly'] },
      { q: 'What are "multi-agents"?', options: ['A single robot with several arms', 'Several AIs working together, each with a role, to solve something more complex', 'A system error', 'A type of computer virus'] },
      { q: 'Why is it important to technically evaluate different AI solutions before adopting one?', options: ['It isn’t important, they are all the same', 'To choose the one that best meets your context’s technical and business criteria', 'Because it is required by law in every country', 'Because there is only one option on the market'] },
    ] },
    m6: { title: 'Assessment — AI Master & Trainer', questions: [
      { q: 'What is essential when teaching AI to other people?', options: ['Using only difficult technical terms to look more like an expert', 'Having good teaching skills, adapting the language to the audience', 'Never giving practical examples', 'Avoiding any hands-on activity'] },
      { q: 'What is formative assessment?', options: ['A single test at the end of the course, with no feedback', 'Ongoing follow-up of learning, with feedback along the way', 'An assessment that doesn’t count toward the grade', 'The same as a certificate'] },
      { q: 'When building your own teaching path, what should be considered?', options: ['Only the trainer’s opinion, without thinking about the audience', 'The target audience, the learning goals and a logical content progression', 'There is no need to plan anything', 'Copying another course’s content exactly, without adapting it'] },
      { q: 'What is a good sign that a class is ready to graduate?', options: ['Everyone attended the classes, regardless of learning', 'Students show practical mastery of the content, assessed consistently', 'The course simply reached the end of the calendar', 'Nobody complained during the classes'] },
    ] },
  },
  es: {
    m1: { title: 'Evaluación — IA Explorer', questions: [
      { q: '¿Qué es, en la práctica, la Inteligencia Artificial?', options: ['Un robot con conciencia propia, como en las películas', 'Un sistema que reconoce patrones en los datos y los usa para predecir o decidir algo', 'Un programa que solo funciona con internet muy rápido', 'Una persona controlando la computadora a distancia'] },
      { q: 'Cuando recibes una sugerencia de video o música, ¿qué pasó realmente?', options: ['Alguien de la empresa la eligió a mano para ti', 'Un sistema comparó tu comportamiento con el de personas parecidas y apostó por una sugerencia', 'Fue sorteada al azar', 'La IA "sintió" que te gustaría'] },
      { q: '¿Cuál de las opciones de abajo NO es una buena práctica al conversar con una IA?', options: ['Dar un contexto claro sobre lo que necesitas', 'Pedir ejemplos de formato cuando haga falta', 'Aceptar cualquier respuesta sin comprobar si tiene sentido', 'Reformular la pregunta si la respuesta no ayudó'] },
      { q: '¿Por qué la IA "salió de los laboratorios" en los últimos años?', options: ['Porque se prohibió usarla en investigación', 'Porque guardar datos se volvió más barato, las computadoras se volvieron más rápidas y surgieron mejores técnicas de aprendizaje', 'Porque la gente dejó de usar computadoras', 'No hay relación, fue una coincidencia'] },
    ] },
    m2: { title: 'Evaluación — IA Builder', questions: [
      { q: '¿Qué es un "prompt"?', options: ['Un error del sistema', 'La instrucción o pregunta que le das a una IA', 'Un tipo de virus informático', 'El nombre del modelo de IA'] },
      { q: '¿Qué ayuda a una IA a dar una mejor respuesta?', options: ['Preguntas vagas, sin contexto', 'Contexto, ejemplos y el formato de respuesta esperado', 'Preguntas muy cortas, de una sola palabra', 'Nunca explicar lo que quieres'] },
      { q: 'Los datos son importantes para la IA porque...', options: ['No tienen ninguna importancia real', 'Son la "materia prima" que la IA usa para reconocer patrones', 'Solo sirven para ocupar espacio en la computadora', 'Se usan solo en videojuegos'] },
      { q: '¿Qué es la automatización, en el contexto de la IA?', options: ['Hacer que un sistema realice automáticamente una tarea repetitiva', 'Apagar la computadora sola', 'Un tipo de virus', 'Lo mismo que la inteligencia artificial'] },
    ] },
    m3: { title: 'Evaluación — IA Creator', questions: [
      { q: '¿Qué es la IA generativa?', options: ['Una IA que solo analiza números', 'Una IA capaz de crear contenido nuevo, como texto, imágenes o sonido', 'Una IA que borra archivos', 'Un tipo de virus informático'] },
      { q: '¿Por qué es importante verificar la información que da una IA generativa?', options: ['No es importante, la IA nunca se equivoca', 'Porque la IA puede "alucinar" y presentar información incorrecta con seguridad', 'Porque toda información de IA está prohibida por ley', 'Porque internet es lento'] },
      { q: '¿Qué significa usar la IA de forma ética?', options: ['Usarla sin preocuparse por los derechos de autor ni los sesgos', 'Considerar los sesgos, los derechos de autor y el impacto de lo que se está creando', 'No usar nunca IA generativa', 'Copiar cualquier resultado sin citar la fuente'] },
      { q: 'Un buen uso de la IA para estudiar es:', options: ['Pedirle a la IA que haga todo el examen por ti', 'Usar la IA para generar resúmenes y mapas mentales que te ayuden a entender mejor el contenido', 'Nunca revisar lo que generó la IA', 'Evitar por completo la IA en cualquier contexto educativo'] },
    ] },
    m4: { title: 'Evaluación — IA Professional', questions: [
      { q: '¿Cómo puede la IA ayudar a la productividad de un equipo?', options: ['Reemplazando por completo a todos los empleados', 'Automatizando tareas repetitivas y apoyando correos, hojas de cálculo y presentaciones', 'No tiene ninguna aplicación práctica en el trabajo', 'Solo en empresas de tecnología'] },
      { q: '¿Qué es un chatbot de atención con IA?', options: ['Un empleado disfrazado de robot', 'Un asistente automatizado que ayuda a responder a los clientes', 'Un virus informático', 'Un tipo de correo de marketing'] },
      { q: 'Al usar IA para generar informes, es importante:', options: ['Aceptar cualquier número sin revisar la fuente de los datos', 'Revisar y validar la información antes de usarla en una decisión importante', 'Nunca usar IA para esto', 'Borrar los datos originales después'] },
      { q: '¿Cuál es un buen uso profesional de la IA para correos?', options: ['Pedirle a la IA que redacte a partir de puntos y luego revisar el tono antes de enviar', 'Enviar exactamente lo que escriba la IA, sin leerlo', 'Nunca usar IA para la comunicación profesional', 'Usarla solo para escribir emojis'] },
    ] },
    m5: { title: 'Evaluación — IA Specialist', questions: [
      { q: '¿Qué es un agente de IA?', options: ['Un vendedor de software', 'Un sistema que toma decisiones y realiza tareas de varias etapas de forma más autónoma', 'Un tipo de virus', 'Lo mismo que un chatbot simple'] },
      { q: '¿Qué significa "integrar" una IA con otras herramientas?', options: ['Conectar la IA a sistemas y automatizaciones para que pueda actuar más allá de responder texto', 'Instalar la IA en una memoria USB', 'Desconectar la IA de internet', 'Cambiar la contraseña de la IA con regularidad'] },
      { q: '¿Qué son los "multiagentes"?', options: ['Un único robot con varios brazos', 'Varias IAs trabajando juntas, cada una con una función, para resolver algo más complejo', 'Un error del sistema', 'Un tipo de virus informático'] },
      { q: '¿Por qué es importante evaluar técnicamente distintas soluciones de IA antes de adoptar una?', options: ['No es importante, todas son iguales', 'Para elegir la que mejor cumple los criterios técnicos y de negocio de tu contexto', 'Porque es obligatorio por ley en cualquier país', 'Porque solo existe una opción en el mercado'] },
    ] },
    m6: { title: 'Evaluación — IA Master & Trainer', questions: [
      { q: '¿Qué es fundamental al enseñar IA a otras personas?', options: ['Usar solo términos técnicos difíciles para parecer más experto', 'Tener una buena didáctica, adaptando el lenguaje al público', 'Nunca dar ejemplos prácticos', 'Evitar cualquier actividad práctica'] },
      { q: '¿Qué es la evaluación formativa?', options: ['Un único examen al final del curso, sin retroalimentación', 'Un seguimiento continuo del aprendizaje, con retroalimentación a lo largo del camino', 'Una evaluación que no cuenta para la nota', 'Lo mismo que un certificado'] },
      { q: 'Al construir tu propia ruta de enseñanza, ¿qué se debe considerar?', options: ['Solo la opinión del formador, sin pensar en el público', 'El público objetivo, los objetivos de aprendizaje y una progresión lógica del contenido', 'No hace falta planear nada', 'Copiar exactamente el contenido de otro curso, sin adaptarlo'] },
      { q: '¿Cuál es una buena señal de que un grupo está listo para graduarse?', options: ['Todos asistieron a las clases, sin importar el aprendizaje', 'Los estudiantes demuestran dominio práctico del contenido, evaluado de forma consistente', 'El curso simplemente llegó al final del calendario', 'Nadie se quejó durante las clases'] },
    ] },
  },
};
