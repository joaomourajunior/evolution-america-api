const { getDb } = require('./db');
const token = require('./token');

// Middleware: exige um token válido de ESTUDANTE (separado do token de escola/dono).
// Anexa req.school / req.klass / req.student com os dados carregados do banco.
async function requireStudentAuth(req, res, next) {
  const auth = req.header('authorization') || '';
  const t = auth.startsWith('Bearer ') ? auth.slice(7) : null;
  const payload = token.verify(t);
  if (!payload || !payload.student) return res.status(401).json({ error: 'Não autenticado' });

  const db = await getDb();
  const school = db.data.schools.find((s) => s.id === payload.schoolId);
  if (!school) return res.status(401).json({ error: 'Sessão inválida' });
  let klass = null, student = null;
  for (const c of school.classes) {
    const s = c.students.find((st) => st.id === payload.studentId);
    if (s) { klass = c; student = s; break; }
  }
  if (!student) return res.status(401).json({ error: 'Sessão inválida' });
  if (school.active === false) return res.status(403).json({ error: 'O acesso desta escola está suspenso.' });
  const resp = !!payload.resp;
  if (resp && !(student.resp && student.resp.username)) return res.status(401).json({ error: 'Sessão inválida' });
  // responsável: só perfil, boletim, idioma, troca de senha e conversas (nunca faz aula nem prova pelo estudante)
  if (resp) {
    const livre = /\/conversas$/.test(req.baseUrl) || (/\/(reconhecimento|projetos)$/.test(req.baseUrl) && req.method === 'GET') || (req.method === 'GET' && (['/me', '/boletim'].includes(req.path) || /^\/certificado\/m\d$/.test(req.path))) || (req.method === 'PUT' && ['/change-password', '/lang'].includes(req.path));
    if (!livre) return res.status(403).json({ error: 'Área do responsável: aqui você acompanha o boletim e conversa com a escola.' });
  }
  // 👁 "Ver como" do dono: só visualização (nada é gravado, nem tentativa de checkpoint ou prova)
  if (payload.previa && (req.method !== 'GET' || /^\/(aula\/[^/]+\/checkpoint|prova\/m\d)$/.test(req.path))) return res.status(403).json({ error: '👁 Modo Ver como: só visualização. Nada é gravado.' });
  // senha publicada: só deixa ver o perfil e trocar a senha
  const trocar = !payload.previa && (resp ? student.resp.mustChangePassword : student.mustChangePassword);
  if (trocar && !['/me', '/change-password'].includes(req.path)) return res.status(403).json({ error: 'Troque sua senha para continuar.' });

  req.db = db;
  req.school = school;
  req.klass = klass;
  req.student = student;
  req.resp = resp;
  req.previa = !!payload.previa;
  next();
}

module.exports = { requireStudentAuth };
