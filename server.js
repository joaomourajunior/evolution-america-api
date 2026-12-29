const express = require('express');
const cors = require('cors');
const { seedIfEmpty } = require('./db');
const { middlewareIdioma } = require('./idioma');
const { cabecalhos } = require('./seguranca');

const authRoutes = require('./auth');
const classesRoutes = require('./classes');
const schoolsRoutes = require('./schools');
const reportsRoutes = require('./reports');
const coursesRoutes = require('./courses');
const progressRoutes = require('./progress');
const evoiaRoutes = require('./evoia');
const { router: ownerRoutes, requireOwner } = require('./owner');
const CONVERSAS = require('./conversas');
const SECRETARIA = require('./secretaria');
const suggestionsRoutes = require('./suggestions');
const studentsRoutes = require('./students');
const studentTicketsRoutes = require('./student-tickets');
const ticketsRoutes = require('./tickets');

function createApp() {
  const app = express();
  app.set('trust proxy', 1); // Railway fica na frente: o IP real vem do proxy
  app.disable('x-powered-by');
  // CORS: por padrão aceita qualquer site (o acesso é por token, não por cookie).
  // Para travar no domínio do site, crie no Railway ALLOWED_ORIGINS=https://seu-site,https://outro
  const origens = (process.env.ALLOWED_ORIGINS || '').split(',').map((o) => o.trim()).filter(Boolean);
  app.use(cors(origens.length ? { origin: origens } : {}));
  app.use(cabecalhos);
  app.use(middlewareIdioma); // mensagens em pt-BR, en ou es (cabeçalho X-Lang)
  app.use('/api/owner/tlt-audio', require('./tlt-audio').dono); // antes do json geral: gravação pode passar de 2 MB
  app.use(['/api/conversas', '/api/students/conversas', '/api/owner/conversas', '/api/projetos', '/api/students/projetos'], express.json({ limit: '7mb' })); // anexos (imagem/PDF até 4 MB)
  app.use(express.json({ limit: '2mb' })); // limite maior por causa do upload de logo em base64

  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  // capas dos cursos (imagens públicas de divulgação, sem dados de ninguém)
  app.get('/api/capas/:id', async (req, res) => {
    const db = await require('./db').getDb();
    const c = (db.data.catalog || []).find((x) => x.id === req.params.id);
    const cv = (c && c.covers) || {};
    const v = cv[req.query.lang] || cv['pt-BR'] || cv.en || cv.es;
    if (!v) return res.status(404).json({ error: 'Endereço não encontrado' });
    const m = /^data:(image\/[a-z]+);base64,(.+)$/.exec(v);
    res.set('Cache-Control', 'public, max-age=604800, immutable');
    res.type(m[1]).send(Buffer.from(m[2], 'base64'));
  });
  app.use('/api/tlt-audio', require('./tlt-audio').publico);
  app.use('/api/videos', require('./videos').publico);
  app.use('/api/owner/videos', require('./videos').dono);
  // conferência pública de certificado: /api/certificados/CODIGO
  app.get('/api/certificados/:codigo', async (req, res) => {
    const cod = String(req.params.codigo || '').toUpperCase().trim();
    if (!/^[0-9A-F]{5}-[0-9A-F]{5}$/.test(cod)) return res.status(404).json({ error: 'Certificado não encontrado' });
    const db = await require('./db').getDb();
    for (const sc of db.data.schools) for (const c of sc.classes) for (const st of c.students) {
      const c1 = Object.values(st.certs || {}).find((c) => c.codigo === cod);
      if (c1) return res.json({ valido: true, nome: st.name, escola: sc.name, cidade: [sc.city, sc.state].filter(Boolean).join('/'), media: c1.media, conceito: c1.conceito, emitido: c1.em, curso: 'Evolution America — ' + c1.cursoNome, registro: c1.registro || null });
      if (st.cert && st.cert.codigo === cod) return res.json({ valido: true, nome: st.name, escola: sc.name, media: st.cert.media, conceito: st.cert.conceito, emitido: st.cert.em, curso: 'Evolution America — Inteligência Artificial' });
    }
    res.status(404).json({ error: 'Certificado não encontrado' });
  });
  app.use('/api/auth', authRoutes);
  app.use('/api/classes', classesRoutes);
  app.use('/api/schools', schoolsRoutes);
  app.use('/api/reports', reportsRoutes);
  app.use('/api/courses', coursesRoutes);
  app.use('/api/progress', progressRoutes);
  app.use('/api/evoia', evoiaRoutes);
  app.use('/api/owner/conversas', CONVERSAS.painel(requireOwner));
  app.use('/api/owner', ownerRoutes);
  app.use('/api/conversas', CONVERSAS.equipe);
  app.use('/api/reconhecimento', require('./reconhecimento').escola);
  app.use('/api/projetos', require('./projetos').escola);
  app.use('/api/secretaria', SECRETARIA.router);
  app.use('/api/inscricao', SECRETARIA.publico);
  app.use('/api/suggestions', suggestionsRoutes);
  app.use('/api/students/tickets', studentTicketsRoutes);
  app.use('/api/students/conversas', CONVERSAS.aluno);
  app.use('/api/students/reconhecimento', require('./reconhecimento').aluno);
  app.use('/api/students/projetos', require('./projetos').aluno);
  app.use('/api/students', studentsRoutes);
  app.use('/api/tickets', ticketsRoutes);

  app.use('/api', (req, res) => res.status(404).json({ error: 'Endereço não encontrado' }));
  // o próprio site (pasta site/, cópia do repositório evolution-america-site): link curto, site e API no mesmo endereço
  const pastaSite = require('path').join(__dirname, 'site');
  app.use(express.static(pastaSite, { index: 'index.html', maxAge: '10m', setHeaders: (res, f) => { if (f.endsWith('.html')) res.set('Cache-Control', 'no-cache'); } }));
  // erro inesperado: nunca derruba o servidor nem mostra detalhes técnicos
  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, next) => {
    if (err && (err.type === 'entity.parse.failed' || err.type === 'entity.too.large')) return res.status(400).json({ error: 'Dados inválidos' });
    console.error('[erro]', req.method, req.path, err && err.message);
    res.status(500).json({ error: 'Algo deu errado. Tente de novo.' });
  });

  return app;
}

async function boot() {
  await seedIfEmpty();
  const app = createApp();
  const PORT = process.env.PORT || 3001;
  app.listen(PORT, () => console.log(`Evolution América API rodando na porta ${PORT}`));
}

if (require.main === module) {
  boot();
}

module.exports = { createApp, boot };
