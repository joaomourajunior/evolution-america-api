// idioma.js — mensagens da API em português (Brasil), inglês e espanhol.
// O site manda o idioma escolhido no cabeçalho "X-Lang" (pt-BR | en | es).
// As rotas continuam escrevendo a mensagem em português; um middleware troca
// pela versão do idioma pedido e acrescenta um "code" estável para o site.
'use strict';

const LANGS = ['pt-BR', 'en', 'es'];

// texto em português → [código, inglês, espanhol]
const MSG = {
  'Termine a etapa anterior para liberar esta avaliação.': ['locked', 'Finish the previous step to unlock this assessment.', 'Termina la etapa anterior para habilitar esta evaluación.'],
  'Reveja a aula em qualquer canal para liberar 3 novas tentativas.': ['review_needed', 'Review the lesson in any channel to unlock 3 new attempts.', 'Repasa la clase en cualquier canal para habilitar 3 nuevos intentos.'],
  'Você já usou as 3 tentativas deste ciclo.': ['attempts_used', 'You have used the 3 attempts for this round.', 'Ya usaste los 3 intentos de este ciclo.'],
  'Certificado não encontrado': ['cert_not_found', 'Certificate not found', 'Certificado no encontrado'],
  'Link de vídeo inválido. Use um link do YouTube ou do Vimeo.': ['video_invalid', 'Invalid video link. Use a YouTube or Vimeo link.', 'Enlace de video no válido. Usa un enlace de YouTube o Vimeo.'],
  'Gravação muito longa. Grave até 10 minutos.': ['audio_too_long', 'Recording too long. Record up to 10 minutes.', 'Grabación demasiado larga. Graba hasta 10 minutos.'],
  'Gravação muito longa. Grave até 3 minutos.': ['audio_too_long', 'Recording too long. Record up to 3 minutes.', 'Grabación demasiado larga. Graba hasta 3 minutos.'],
  'O usuário deve ter de 3 a 40 caracteres: letras, números, ponto, hífen ou sublinhado (sem espaços)': ['username_invalid', 'The username must have 3 to 40 characters: letters, numbers, dot, hyphen or underscore (no spaces)', 'El usuario debe tener de 3 a 40 caracteres: letras, números, punto, guion o guion bajo (sin espacios)'],
  'Dê um nome ao curso': ['course_name_required', 'Give the course a name', 'Ponle un nombre al curso'],
  'Curso não encontrado': ['course_not_found', 'Course not found', 'Curso no encontrado'],
  'Preencha nome, usuário e senha': ['fields_required', 'Fill in name, username and password', 'Completa nombre, usuario y contraseña'],
  'A escola precisa ter pelo menos um master ativo': ['last_master', 'The school needs at least one active master', 'La escuela necesita al menos un máster activo'],
  'Acessos master são cuidados pelo Painel Evolution': ['master_owner_only', 'Master accounts are managed by the Evolution Panel', 'Los accesos máster los gestiona el Panel Evolution'],
  'Limite de usuários da escola atingido': ['users_limit', 'The school user limit has been reached', 'Se alcanzó el límite de usuarios de la escuela'],
  'Este curso não foi contratado pela sua escola': ['course_not_licensed', 'Your school has not purchased this course', 'Tu escuela no contrató este curso'],
  'Sua escola ainda não tem nenhum curso liberado. Ligue um curso em Configurações → Cursos da escola.': ['no_courses', 'Your school has no courses turned on yet. Turn one on in Settings → School courses.', 'Tu escuela aún no tiene ningún curso habilitado. Activa uno en Configuración → Cursos de la escuela.'],
  'Este curso não está liberado na sua escola': ['course_not_enabled', 'This course is not turned on at your school', 'Este curso no está habilitado en tu escuela'],
  'Este curso está pausado pela sua escola.': ['course_paused', 'This course has been paused by your school.', 'Tu escuela pausó este curso.'],
  'Seu acesso foi pausado pela escola. Fale com a direção.': ['user_paused', 'Your access has been paused by the school. Talk to the administration.', 'Tu acceso fue pausado por la escuela. Habla con la dirección.'],
  'A direção da escola sempre tem acesso completo': ['admin_full_access', 'The school administration always has full access', 'La dirección de la escuela siempre tiene acceso completo'],
  'A nova senha deve ter pelo menos 6 caracteres': ['password_short', 'The new password must have at least 6 characters', 'La nueva contraseña debe tener al menos 6 caracteres'],
  'A senha deve ter pelo menos 6 caracteres': ['password_short', 'The password must have at least 6 characters', 'La contraseña debe tener al menos 6 caracteres'],
  'A senha do administrador deve ter pelo menos 6 caracteres': ['password_short', 'The administrator password must have at least 6 characters', 'La contraseña del administrador debe tener al menos 6 caracteres'],
  'A senha precisa ter pelo menos 8 caracteres, com letras e números': ['password_weak', 'The password needs at least 8 characters, with letters and numbers', 'La contraseña necesita al menos 8 caracteres, con letras y números'],
  'Acesso restrito ao dono da plataforma': ['owner_only', 'Access restricted to the platform owner', 'Acceso restringido al dueño de la plataforma'],
  'Aula não encontrada': ['lesson_not_found', 'Lesson not found', 'Clase no encontrada'],
  'Avaliação não encontrada para este módulo': ['assessment_not_found', 'Assessment not found for this module', 'Evaluación no encontrada para este módulo'],
  'Avaliação não encontrada': ['assessment_not_found', 'Assessment not found', 'Evaluación no encontrada'],
  'Conteúdo desta aula ainda não está disponível pela API': ['lesson_unavailable', 'This lesson’s content is not available through the API yet', 'El contenido de esta clase aún no está disponible por la API'],
  'Escola não encontrada': ['school_not_found', 'School not found', 'Escuela no encontrada'],
  'Escreva uma resposta': ['reply_required', 'Write a reply', 'Escribe una respuesta'],
  'Essa aula não pertence ao seu módulo atual.': ['lesson_other_module', 'This lesson does not belong to your current module.', 'Esta clase no pertenece a tu módulo actual.'],
  'Esta avaliação não é do seu módulo atual.': ['assessment_other_module', 'This assessment is not from your current module.', 'Esta evaluación no es de tu módulo actual.'],
  'Estudante não encontrado': ['student_not_found', 'Student not found', 'Estudiante no encontrado'],
  'Imagem muito grande. Use um arquivo menor (até ~500KB).': ['image_too_big', 'Image too large. Use a smaller file (up to ~500 KB).', 'Imagen demasiado grande. Usa un archivo más pequeño (hasta ~500 KB).'],
  'Já existe outro usuário com esse login nesta escola': ['username_taken', 'Another user already has this login at this school', 'Ya existe otro usuario con ese inicio de sesión en esta escuela'],
  'Já existe um estudante com esse username nesta escola': ['username_taken', 'A student with this username already exists at this school', 'Ya existe un estudiante con ese usuario en esta escuela'],
  'Nome da turma é obrigatório': ['class_name_required', 'The class name is required', 'El nombre del grupo es obligatorio'],
  'Não autenticado': ['not_authenticated', 'Not signed in', 'No has iniciado sesión'],
  'O acesso desta escola está suspenso. Fale com a Evolution América.': ['school_suspended', 'This school’s access is suspended. Contact Evolution América.', 'El acceso de esta escuela está suspendido. Habla con Evolution América.'],
  'O acesso desta escola está suspenso.': ['school_suspended', 'This school’s access is suspended.', 'El acceso de esta escuela está suspendido.'],
  'Preencha nome da escola, nome do admin, usuário e senha': ['school_fields_required', 'Fill in the school name, admin name, username and password', 'Completa el nombre de la escuela, el nombre del administrador, el usuario y la contraseña'],
  'Preencha o assunto e a mensagem': ['ticket_fields_required', 'Fill in the subject and the message', 'Completa el asunto y el mensaje'],
  'Respostas inválidas': ['invalid_answers', 'Invalid answers', 'Respuestas no válidas'],
  'Senha atual incorreta': ['wrong_current_password', 'Current password is incorrect', 'La contraseña actual es incorrecta'],
  'Sessão expirada': ['session_expired', 'Session expired', 'Sesión expirada'],
  'Sessão inválida': ['session_invalid', 'Invalid session', 'Sesión no válida'],
  'Seu acesso a esta área foi restringido pela direção da escola': ['area_restricted', 'Your access to this area was restricted by the school administration', 'La dirección de la escuela restringió tu acceso a esta área'],
  'Só a direção da escola pode fazer isso': ['admin_only', 'Only the school administration can do this', 'Solo la dirección de la escuela puede hacer esto'],
  'Termine as aulas anteriores deste módulo antes de avançar.': ['finish_previous_lessons', 'Finish the previous lessons of this module before moving on.', 'Termina las clases anteriores de este módulo antes de avanzar.'],
  'Termine todas as aulas do módulo antes de fazer a avaliação.': ['finish_all_lessons', 'Finish all the lessons of the module before taking the assessment.', 'Termina todas las clases del módulo antes de hacer la evaluación.'],
  'Ticket não encontrado': ['ticket_not_found', 'Question not found', 'Pregunta no encontrada'],
  'Turma não encontrada': ['class_not_found', 'Class not found', 'Grupo no encontrado'],
  'Usuário não encontrado nesta escola': ['user_not_found', 'User not found at this school', 'Usuario no encontrado en esta escuela'],
  'Usuário não encontrado': ['user_not_found', 'User not found', 'Usuario no encontrado'],
  'Usuário ou senha inválidos': ['invalid_credentials', 'Invalid username or password', 'Usuario o contraseña no válidos'],
  'message é obrigatório': ['message_required', 'Write the message', 'Escribe el mensaje'],
  'name, username e password são obrigatórios': ['student_fields_required', 'Name, username and password are required', 'Nombre, usuario y contraseña son obligatorios'],
  'permissions é obrigatório': ['permissions_required', 'Permissions are required', 'Los permisos son obligatorios'],
  // novas (segurança)
  'Muitas tentativas. Espere 15 minutos e tente de novo.': ['too_many_attempts', 'Too many attempts. Wait 15 minutes and try again.', 'Demasiados intentos. Espera 15 minutos e inténtalo de nuevo.'],
  'Troque sua senha para continuar.': ['must_change_password', 'Change your password to continue.', 'Cambia tu contraseña para continuar.'],
  'A nova senha precisa ser diferente da atual': ['same_password', 'The new password must be different from the current one', 'La nueva contraseña debe ser diferente de la actual'],
  'Esta senha é pública e não pode ser usada': ['password_public', 'This password is public and cannot be used', 'Esta contraseña es pública y no se puede usar'],
  'Algo deu errado. Tente de novo.': ['server_error', 'Something went wrong. Try again.', 'Algo salió mal. Inténtalo de nuevo.'],
  'Endereço não encontrado': ['route_not_found', 'Address not found', 'Dirección no encontrada'],
  'Dados inválidos': ['invalid_input', 'Invalid data', 'Datos no válidos'],
  'O estudante ainda não concluiu todas as avaliações': ['not_eligible', 'The student has not passed all assessments yet', 'El estudiante aún no aprobó todas las evaluaciones'],
};

function langDe(req) {
  const h = String((req && (req.get('x-lang') || req.query.lang)) || '').trim();
  if (LANGS.includes(h)) return h;
  const al = String((req && req.get('accept-language')) || '').toLowerCase();
  if (al.startsWith('es')) return 'es';
  if (al.startsWith('en')) return 'en';
  return 'pt-BR';
}

function traduz(texto, lang) {
  const m = MSG[texto];
  if (!m) return { error: texto, code: undefined };
  return { error: lang === 'en' ? m[1] : lang === 'es' ? m[2] : texto, code: m[0] };
}

// middleware: res.json({ error: 'texto em português' }) sai no idioma pedido, com "code"
function middlewareIdioma(req, res, next) {
  req.lang = langDe(req);
  const json = res.json.bind(res);
  res.json = (body) => {
    if (body && typeof body.error === 'string') {
      const t = traduz(body.error, req.lang);
      body = { ...body, error: t.error, ...(t.code && !body.code ? { code: t.code } : {}) };
    }
    return json(body);
  };
  next();
}

module.exports = { LANGS, langDe, traduz, middlewareIdioma };
