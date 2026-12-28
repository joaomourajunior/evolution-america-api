// db.js — banco de dados 100% JavaScript puro (lowdb), sem dependências nativas.
// Lição aprendida: better-sqlite3 causava Segmentation fault no Railway.
// Nota técnica: lowdb 7.x é ESM-only (só funciona com "import", não com "require").
// Por isso carregamos ele com import() dinâmico dentro de uma função async,
// mantendo o resto do projeto 100% CommonJS (require).
//
// ⚠️ PERSISTÊNCIA DE DADOS — LEIA ANTES DE PUBLICAR EM PRODUÇÃO:
// Por padrão, o Railway apaga o sistema de arquivos do servidor a cada novo
// deploy (é um "container" novo, do zero). Se DATA_DIR não for configurado,
// o banco vive dentro da própria pasta do app e é perdido a cada atualização.
// Para persistir de verdade: no Railway, crie um "Volume" no serviço (Settings
// → Volumes → New Volume, mount path por exemplo "/data") e defina a variável
// de ambiente DATA_DIR=/data. A partir daí, os dados sobrevivem a qualquer
// novo deploy.
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const { PRODUCAO, hashEhPublico, ehSenhaPublica } = require('./seguranca');

const DATA_DIR = process.env.DATA_DIR || __dirname;
const DB_FILE = path.join(DATA_DIR, 'evolution-america.json');
// cria a pasta dos dados se ela ainda não existir (ex.: DATA_DIR=/data antes de ligar o Volume): o sistema nunca cai por isso
try { fs.mkdirSync(DATA_DIR, { recursive: true }); } catch (e) { console.error('[dados] não consegui criar a pasta', DATA_DIR, e.message); }
// dados realmente permanentes: no Railway só com um Volume ligado (o Railway avisa pela variável RAILWAY_VOLUME_MOUNT_PATH)
const NO_RAILWAY = !!(process.env.RAILWAY_PROJECT_ID || process.env.RAILWAY_ENVIRONMENT || process.env.RAILWAY_SERVICE_ID);
const DADOS_PERMANENTES = NO_RAILWAY ? !!process.env.RAILWAY_VOLUME_MOUNT_PATH : !!process.env.DATA_DIR;

const defaultData = {
  schools: [],        // { id, slug, name, city, state, users:[...], classes:[{id,name,students:[...]}] }
  owner: null,         // { username, passwordHash }
  suggestions: [],     // { id, schoolId, schoolName, author, message, createdAt }
  ownerVisitLog: [],   // { id, quando, acao, escolaId, escolaNome, detalhe }
  counters: { classId: 0, studentId: 0, ticketId: 0 },
};
// Cada estudante (dentro de school.classes[].students[]):
// { id, name, username, passwordHash, enrolledModule: "m1", progress: {"m1-l1": true, ...},
//   assessments: { m1: { passed: true, score: 85, attemptedAt } } }

let dbInstance = null;

async function getDb() {
  if (dbInstance) return dbInstance;
  const { Low } = await import('lowdb');
  const { JSONFile } = await import('lowdb/node');
  const adapter = new JSONFile(DB_FILE);
  const db = new Low(adapter, defaultData);
  await db.read();
  db.data ||= structuredClone(defaultData);
  db.data.counters ||= { classId: 0, studentId: 0, ticketId: 0 };
  dbInstance = db;
  return db;
}

function hash(pw) {
  return bcrypt.hashSync(pw, 10);
}

function nextId(db, key) {
  db.data.counters[key] = (db.data.counters[key] || 0) + 1;
  return db.data.counters[key];
}

async function seedIfEmpty() {
  const db = await getDb();
  let changed = false;

  // Dono da plataforma: nunca nasce com uma senha conhecida em produção.
  // Sem OWNER_PASSWORD (ou com uma senha pública), gera uma senha provisória,
  // mostra UMA vez nos Deploy Logs do Railway e exige a troca no primeiro acesso.
  const envPw = process.env.OWNER_PASSWORD;
  const envOk = envPw && !ehSenhaPublica(envPw);
  let avisouAgora = false;
  if (!db.data.owner) {
    const prov = envOk ? envPw : (PRODUCAO ? senhaProvisoria() : 'trocar-esta-senha-2026');
    db.data.owner = { username: 'owner.master', passwordHash: hash(prov), mustChangePassword: !envOk && PRODUCAO };
    if (!envOk && PRODUCAO) { avisoSenha(prov, 'criada'); avisouAgora = true; }
    changed = true;
  } else if (PRODUCAO && !db.data.owner.pwChecked && hashEhPublico(db.data.owner.passwordHash)) {
    const prov = envOk ? envPw : senhaProvisoria();
    db.data.owner.passwordHash = hash(prov);
    db.data.owner.mustChangePassword = !envOk;
    if (!envOk) { avisoSenha(prov, 'trocada (a antiga estava publicada no GitHub)'); avisouAgora = true; }
    changed = true;
  }
  if (PRODUCAO && db.data.owner && !db.data.owner.pwChecked) { db.data.owner.pwChecked = true; changed = true; }
  // Variável OWNER_PASSWORD (criada pelo dono no Railway): vale uma vez para cada valor novo.
  // Depois, se o dono trocar a senha pelo painel, a do painel continua valendo até ele mudar o valor da variável.
  if (db.data.owner && envOk) {
    const marca = crypto.createHash('sha256').update('evo-owner:' + envPw).digest('hex');
    if (db.data.owner.envMarca !== marca) {
      db.data.owner.passwordHash = hash(envPw); db.data.owner.mustChangePassword = false; db.data.owner.envMarca = marca; changed = true;
      console.log('[SENHA-DO-DONO] A senha do dono (owner.master) agora é a da variável OWNER_PASSWORD do Railway.');
    }
  } else if (PRODUCAO && db.data.owner && db.data.owner.mustChangePassword && !avisouAgora) {
    // enquanto o dono não criar a senha dele, cada reinício mostra uma provisória nova (a anterior deixa de valer)
    const prov = senhaProvisoria();
    db.data.owner.passwordHash = hash(prov); changed = true;
    avisoSenha(prov, 'renovada (a anterior deixou de valer)');
  }

  // Escolas de demonstração (Colégio Atlas e Instituto Nova Era): só fora de produção,
  // ou se a variável SEED_DEMO=1 for criada no Railway.
  if (db.data.schools.length === 0 && (!PRODUCAO || process.env.SEED_DEMO === '1')) {
    db.data.schools.push(
      {
        id: 1,
        slug: 'colegio-atlas',
        name: 'Colégio Atlas',
        city: 'Sorocaba',
        state: 'SP',
        active: true,
        logoDataUrl: null,
        email: '',
        phone: '',
        cpfCnpj: '',
        users: [
          { id: 1, username: 'professor.demo', name: 'Professor Demo', role: 'professor', passwordHash: hash('demo1234'), email: '', phone: '', cpf: '', permissions: { turmas: true, relatorios: true, evoia: true, tickets: true } },
          { id: 2, username: 'admin', name: 'Administrador', role: 'admin', passwordHash: hash('demo1234'), email: '', phone: '', cpf: '', permissions: { turmas: true, relatorios: true, evoia: true, tickets: true } },
        ],
        classes: [],
        tickets: [],
      },
      {
        id: 2,
        slug: 'instituto-nova-era',
        name: 'Instituto Nova Era',
        city: 'Curitiba',
        state: 'PR',
        active: true,
        logoDataUrl: null,
        email: '',
        phone: '',
        cpfCnpj: '',
        users: [
          { id: 1, username: 'professor.demo', name: 'Professor Demo', role: 'professor', passwordHash: hash('demo1234'), email: '', phone: '', cpf: '', permissions: { turmas: true, relatorios: true, evoia: true, tickets: true } },
        ],
        classes: [],
        tickets: [],
      }
    );
    changed = true;
  }

  if (changed) await db.write();

  // Migração leve: escolas/usuários criados antes desta versão ganham os
  // campos novos com valores padrão seguros, sem perder nenhum dado existente.
  let migrated = require('./catalogo').garantirCatalogo(db);
  db.data.schools.forEach((s) => {
    // cursos contratados: escolas antigas continuam com todos os níveis da trilha de IA
    if (!Array.isArray(s.licenses)) { s.licenses = require('./catalogo').IDS_BASE.slice(); migrated = true; }
    if (!Array.isArray(s.enabledCourses)) { s.enabledCourses = s.licenses.slice(); migrated = true; }
    if (s.active === undefined) { s.active = true; migrated = true; }
    if (s.logoDataUrl === undefined) { s.logoDataUrl = null; migrated = true; }
    if (s.email === undefined) { s.email = ''; migrated = true; }
    if (s.phone === undefined) { s.phone = ''; migrated = true; }
    if (s.cpfCnpj === undefined) { s.cpfCnpj = ''; migrated = true; }
    if (s.tickets === undefined) { s.tickets = []; migrated = true; }
    if (s.taxId === undefined) { s.taxId = s.cpfCnpj || ''; migrated = true; } // EUA: EIN (antes CPF/CNPJ)
    if (s.zip === undefined) { s.zip = ''; migrated = true; }
    if (s.lang === undefined) { s.lang = 'en'; migrated = true; }
    s.users.forEach((u) => {
      if (u.email === undefined) { u.email = ''; migrated = true; }
      if (u.phone === undefined) { u.phone = ''; migrated = true; }
      if (u.cpf === undefined) { u.cpf = ''; migrated = true; }
      if (u.permissions === undefined) { u.permissions = { turmas: true, relatorios: true, evoia: true, tickets: true }; migrated = true; }
      if (u.permissions && u.permissions.tickets === undefined) { u.permissions.tickets = true; migrated = true; }
      if (u.permissions && u.permissions.treinamento === undefined) { u.permissions.treinamento = true; migrated = true; }
      if (u.active === undefined) { u.active = true; migrated = true; }
      // senha de demonstração publicada no GitHub: em produção, obriga a trocar no próximo acesso
      if (PRODUCAO && !u.pwChecked) { if (hashEhPublico(u.passwordHash)) u.mustChangePassword = true; u.pwChecked = true; migrated = true; }
    });
    s.classes.forEach((c) => {
      c.students.forEach((st) => {
        if (st.enrolledModule === undefined) { st.enrolledModule = 'm1'; migrated = true; }
        if (st.progress === undefined) { st.progress = {}; migrated = true; }
        if (st.assessments === undefined) { st.assessments = {}; migrated = true; }
        if (PRODUCAO && !st.pwChecked) { if (hashEhPublico(st.passwordHash)) st.mustChangePassword = true; st.pwChecked = true; migrated = true; }
      });
    });
  });
  if (migrated) await db.write();

  if (PRODUCAO && !DADOS_PERMANENTES) {
    console.warn('⚠️  [dados] Sem Volume ligado: os dados SOMEM a cada atualização.');
    console.warn('⚠️  [dados] No Railway: serviço da API → Settings → Volumes → New Volume (mount path /data) e variável DATA_DIR=/data.');
  }
  fazerBackup();
}

function senhaProvisoria() {
  // fácil de digitar no celular: 3 blocos de letras minúsculas + números
  const a = 'abcdefghjkmnpqrstuvwxyz23456789';
  const bloco = () => Array.from(crypto.randomBytes(4), (b) => a[b % a.length]).join('');
  return bloco() + '-' + bloco() + '-' + bloco() + '7';
}
function avisoSenha(prov, como) {
  // uma linha só, fácil de achar no Railway: busque por SENHA-DO-DONO
  console.log('[SENHA-DO-DONO] usuario: owner.master | senha provisoria: ' + prov + ' | ' + como + ' | no 1o acesso o sistema pede para criar a sua senha. Nao compartilhe este log.');
}

// Cópia de segurança diária em DATA_DIR/backups (guarda as 14 mais recentes)
function fazerBackup() {
  try {
    if (!fs.existsSync(DB_FILE)) return null;
    const dir = path.join(DATA_DIR, 'backups');
    fs.mkdirSync(dir, { recursive: true });
    const nome = 'evolution-america-' + new Date().toISOString().slice(0, 10) + '.json';
    fs.copyFileSync(DB_FILE, path.join(dir, nome));
    const todos = fs.readdirSync(dir).filter((f) => /^evolution-america-\d{4}-\d{2}-\d{2}\.json$/.test(f)).sort();
    todos.slice(0, Math.max(0, todos.length - 14)).forEach((f) => fs.unlinkSync(path.join(dir, f)));
    return nome;
  } catch (e) { console.error('[backup] falhou:', e.message); return null; }
}
const timerBackup = setInterval(fazerBackup, 24 * 60 * 60 * 1000);
if (timerBackup.unref) timerBackup.unref();

module.exports = { getDb, seedIfEmpty, hash, nextId, fazerBackup, DB_FILE, DATA_DIR, DADOS_PERMANENTES };
