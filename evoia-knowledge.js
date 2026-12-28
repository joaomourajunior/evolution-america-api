// evoia-knowledge.js — base de conhecimento compartilhada do EVO IA.
// Usada tanto no chat ao vivo (/api/evoia/chat) quanto na resposta automática
// de tickets abertos pelo estudante (/api/students/tickets). Cobre dúvidas
// sobre o conteúdo do curso E sobre assuntos administrativos da escola
// (mensalidade, secretaria, suporte técnico, prazos, certificado etc.) —
// tudo dentro do universo de ações que o estudante pode realizar na
// plataforma da escola em que está matriculado.

// Cada item: palavras-chave nos 3 idiomas (sem acento) e a resposta em pt-BR, en e es.
const FAQ = [
  // ----- Conteúdo do curso -----
  { words: ['inteligencia', 'artificial', 'intelligence', 'inteligencia'], answer: {
    'pt-BR': 'Inteligência Artificial é a área da tecnologia que ensina máquinas a reconhecer padrões e tomar decisões a partir de dados, em vez de seguir só regras fixas escritas por uma pessoa.',
    en: 'Artificial Intelligence is the area of technology that teaches machines to recognize patterns and make decisions from data, instead of only following fixed rules written by a person.',
    es: 'La Inteligencia Artificial es el área de la tecnología que enseña a las máquinas a reconocer patrones y tomar decisiones a partir de datos, en lugar de seguir solo reglas fijas escritas por una persona.' } },
  { words: ['prompt', 'pedir', 'perguntar', 'ask', 'preguntar'], answer: {
    'pt-BR': 'Um bom prompt é claro, dá contexto e diz exatamente o formato de resposta que você espera. Quanto mais específico, melhor a resposta da IA.',
    en: 'A good prompt is clear, gives context and says exactly what answer format you expect. The more specific it is, the better the AI’s answer.',
    es: 'Un buen prompt es claro, da contexto y dice exactamente el formato de respuesta que esperas. Cuanto más específico, mejor la respuesta de la IA.' } },
  { words: ['agente', 'agentes', 'agent', 'agents'], answer: {
    'pt-BR': 'Agentes de IA são sistemas que não só respondem, mas também executam tarefas por conta própria, usando ferramentas e tomando decisões em etapas.',
    en: 'AI agents are systems that don’t just answer: they also carry out tasks on their own, using tools and making decisions step by step.',
    es: 'Los agentes de IA son sistemas que no solo responden: también realizan tareas por su cuenta, usando herramientas y tomando decisiones por etapas.' } },
  { words: ['apostila', 'pdf', 'handout', 'workbook', 'cuadernillo'], answer: {
    'pt-BR': 'Você pode gerar a apostila em PDF da trilha completa direto na página do curso, clicando em "Gerar apostila (PDF)".',
    en: 'You can create the PDF workbook for the whole track right on the course page, by tapping "Create workbook (PDF)".',
    es: 'Puedes generar el cuadernillo en PDF de toda la ruta en la página del curso, tocando "Generar cuadernillo (PDF)".' } },
  { words: ['modulo', 'fase', 'nivel', 'module', 'level', 'phase'], answer: {
    'pt-BR': 'A trilha é dividida em 6 fases (IA Explorer, Builder, Creator, Professional, Specialist e Master). Você avança de fase completando todas as aulas e sendo aprovado na avaliação daquele módulo.',
    en: 'The track has 6 phases (AI Explorer, Builder, Creator, Professional, Specialist and Master). You move up a phase by finishing all the lessons and passing that module’s assessment.',
    es: 'La ruta tiene 6 fases (IA Explorer, Builder, Creator, Professional, Specialist y Master). Avanzas de fase al completar todas las clases y aprobar la evaluación de ese módulo.' } },
  { words: ['avaliacao', 'prova', 'teste', 'quiz', 'test', 'exam', 'assessment', 'examen', 'evaluacion'], answer: {
    'pt-BR': 'Cada módulo tem uma avaliação de 4 perguntas ao final. É preciso acertar pelo menos 70% para desbloquear a próxima fase. Você pode tentar novamente se não passar.',
    en: 'Each module ends with a 4-question assessment. You need at least 70% to unlock the next phase. You can try again if you don’t pass.',
    es: 'Cada módulo termina con una evaluación de 4 preguntas. Necesitas al menos 70% para desbloquear la siguiente fase. Puedes intentarlo de nuevo si no apruebas.' } },
  { words: ['trava', 'bloqueada', 'abre', 'locked', 'open', 'bloqueada', 'abrir'], answer: {
    'pt-BR': 'As aulas são liberadas em ordem: você só consegue abrir a próxima depois de concluir a anterior do mesmo módulo. Isso garante que ninguém pule etapas importantes do aprendizado.',
    en: 'Lessons unlock in order: you can only open the next one after finishing the previous lesson of the same module. This makes sure nobody skips important steps.',
    es: 'Las clases se liberan en orden: solo puedes abrir la siguiente después de terminar la anterior del mismo módulo. Así nadie se salta pasos importantes.' } },
  { words: ['certificado', 'certificacao', 'certificate', 'certification', 'certificacion'], answer: {
    'pt-BR': 'O certificado é emitido ao concluir todos os módulos da trilha, incluindo todas as avaliações. Fale com sua escola para confirmar como a emissão funciona na sua instituição.',
    en: 'The certificate is issued when you finish all the modules of the track, including every assessment. Check with your school how it works there.',
    es: 'El certificado se emite al terminar todos los módulos de la ruta, incluidas todas las evaluaciones. Consulta con tu escuela cómo funciona allí.' } },
  // ----- Assuntos administrativos da escola -----
  { words: ['mensalidade', 'pagamento', 'boleto', 'financeiro', 'valor', 'preco', 'tuition', 'payment', 'price', 'pago', 'mensualidad', 'precio'], answer: {
    'pt-BR': 'Questões de mensalidade e pagamento são tratadas diretamente pela secretaria da sua escola — a EVO IA não tem acesso a dados financeiros. Abra este pedido normalmente: o professor ou a direção vai te responder.',
    en: 'Tuition and payment questions are handled directly by your school’s office — EVO AI has no access to financial data. Send this question normally: your teacher or the school administration will answer you.',
    es: 'Las preguntas sobre mensualidad y pagos las atiende directamente la secretaría de tu escuela — la EVO IA no tiene acceso a datos financieros. Envía esta pregunta normalmente: tu profesor o la dirección te responderá.' } },
  { words: ['matricula', 'matricular', 'inscricao', 'inscrever', 'turma', 'enroll', 'enrollment', 'class', 'inscripcion', 'grupo'], answer: {
    'pt-BR': 'A matrícula é feita pela escola em "Minhas Turmas" → "+ Adicionar estudante". Se você é estudante e quer mudar de turma ou nível, peça para sua escola ajustar.',
    en: 'Enrollment is done by the school in "My Classes" → "+ Add student". If you are a student and want to change class or level, ask your school to adjust it.',
    es: 'La inscripción la hace la escuela en "Mis grupos" → "+ Agregar estudiante". Si eres estudiante y quieres cambiar de grupo o nivel, pide a tu escuela que lo ajuste.' } },
  { words: ['senha', 'esqueci', 'login', 'acesso', 'password', 'forgot', 'contrasena', 'olvide', 'acceso'], answer: {
    'pt-BR': 'Se você esqueceu sua senha, peça para sua escola redefinir seu acesso — isso é feito pelo painel administrativo dela, por segurança.',
    en: 'If you forgot your password, ask your school to reset your access — for safety, this is done in the school’s admin panel.',
    es: 'Si olvidaste tu contraseña, pide a tu escuela que restablezca tu acceso — por seguridad, se hace en el panel administrativo de la escuela.' } },
  { words: ['horario', 'calendario', 'quando', 'schedule', 'when', 'cuando'], answer: {
    'pt-BR': 'Horários de aula presencial ou ao vivo, quando existirem, são organizados pela sua escola. A trilha online você pode estudar no seu próprio ritmo, respeitando a ordem das aulas.',
    en: 'In-person or live class times, when there are any, are set by your school. You can study the online track at your own pace, following the lesson order.',
    es: 'Los horarios de clases presenciales o en vivo, cuando existen, los organiza tu escuela. La ruta en línea la puedes estudiar a tu ritmo, respetando el orden de las clases.' } },
  { words: ['contato', 'secretaria', 'telefone', 'email', 'falar', 'contact', 'phone', 'office', 'contacto', 'telefono', 'hablar'], answer: {
    'pt-BR': 'Para falar com a secretaria, envie um pedido como este ou use o e-mail/telefone divulgado pela sua escola.',
    en: 'To reach the school office, send a question like this one or use the email/phone your school shared.',
    es: 'Para hablar con la secretaría, envía una pregunta como esta o usa el correo/teléfono que compartió tu escuela.' } },
  { words: ['suporte', 'erro', 'funciona', 'travou', 'bug', 'support', 'error', 'broken', 'soporte', 'falla'], answer: {
    'pt-BR': 'Sinto muito pelo transtorno! Descreva com detalhes o que aconteceu (qual tela, o que você tocou) neste pedido — a equipe da sua escola vai te ajudar a resolver.',
    en: 'Sorry for the trouble! Describe in detail what happened (which screen, what you tapped) in this question — your school team will help you fix it.',
    es: '¡Perdón por la molestia! Describe con detalle qué pasó (qué pantalla, qué tocaste) en esta pregunta — el equipo de tu escuela te ayudará a resolverlo.' } },
];

const PADRAO = {
  'pt-BR': 'Obrigado por perguntar! Ainda não tenho uma resposta pronta para isso, mas já registrei sua dúvida — a equipe da sua escola vai olhar com atenção e te responder por aqui.',
  en: 'Thanks for asking! I don’t have a ready answer for that yet, but I saved your question — your school team will look at it and reply here.',
  es: '¡Gracias por preguntar! Todavía no tengo una respuesta lista para eso, pero guardé tu pregunta — el equipo de tu escuela la revisará y te responderá aquí.',
};
const semAcento = (t) => String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

function answerFromFAQ(message, lang = 'pt-BR') {
  const l = ['pt-BR', 'en', 'es'].includes(lang) ? lang : 'pt-BR';
  const words = semAcento(message).replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter((w) => w.length > 2);
  let best = null, bestScore = 0;
  FAQ.forEach((f) => {
    const score = words.filter((w) => f.words.some((fw) => w === fw || (w.length > 3 && (w.includes(fw) || fw.includes(w))))).length;
    if (score > bestScore) { bestScore = score; best = f; }
  });
  return best ? best.answer[l] : PADRAO[l];
}

module.exports = { FAQ, answerFromFAQ };
