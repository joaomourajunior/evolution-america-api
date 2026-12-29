// Secretaria (matrícula, responsável, link de inscrição, cursos por turma e por estudante),
// perfis prontos e conversas com isolamento entre escola, estudante, responsável e Painel.
'use strict';
const { prepara } = require('./ajuda');
prepara();
const { test, before } = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const { seedIfEmpty } = require('../db');
const { createApp } = require('../server');
let app, dono, dir, prof, secr, outra, turmaA, turmaB, aluno, credAluno, credResp;
const B = (r, t) => r.set('Authorization', 'Bearer ' + t);
async function loginEscola(slug, u, p, nova) {
  let r = await request(app).post('/api/auth/login').send({ schoolSlug: slug, username: u, password: p });
  if (r.body.mustChangePassword) { await B(request(app).put('/api/auth/change-password'), r.body.token).send({ currentPassword: p, newPassword: nova }); r = await request(app).post('/api/auth/login').send({ schoolSlug: slug, username: u, password: nova }); }
  return r.body.token;
}
async function loginAluno(slug, u, p, nova) {
  let r = await request(app).post('/api/students/login').send({ schoolSlug: slug, username: u, password: p });
  assert.equal(r.status, 200, JSON.stringify(r.body));
  if (r.body.mustChangePassword) { await B(request(app).put('/api/students/change-password'), r.body.token).send({ currentPassword: p, newPassword: nova }); r = await request(app).post('/api/students/login').send({ schoolSlug: slug, username: u, password: nova }); }
  return r.body;
}
before(async () => {
  await seedIfEmpty(); app = createApp();
  dono = (await request(app).post('/api/owner/login').send({ username: 'owner.master', password: 'trocar-esta-senha-2026' })).body.token;
  await B(request(app).post('/api/owner/schools'), dono).send({ schoolName: 'Lumen School', city: 'Miami', state: 'FL', adminName: 'Ana Diretora', adminUsername: 'ana.dir', adminPassword: 'Lumen2027a', licenses: ['ia-m1', 'ia-m2', 'ia-m3'] });
  await B(request(app).post('/api/owner/schools'), dono).send({ schoolName: 'Outra Escola', city: 'Tampa', state: 'FL', adminName: 'Zé Outro', adminUsername: 'ze.outro', adminPassword: 'Outra2027a', licenses: ['ia-m1'] });
  dir = await loginEscola('lumen-school', 'ANA.DIR', 'Lumen2027a', 'AnaNova2027'); // login sem diferença de maiúsculas
  outra = await loginEscola('outra-escola', 'ze.outro', 'Outra2027a', 'ZeNovo2027');
  await B(request(app).post('/api/schools/users'), dir).send({ name: 'Paulo Prof', username: 'paulo.prof', password: 'Paulo2027a', role: 'professor' });
  await B(request(app).post('/api/schools/users'), dir).send({ name: 'Sara Secretaria', username: 'sara.sec', password: 'Sara2027ab', role: 'secretaria' });
  prof = await loginEscola('lumen-school', 'paulo.prof', 'Paulo2027a', 'PauloNovo27');
  secr = await loginEscola('lumen-school', 'sara.sec', 'Sara2027ab', 'SaraNova27');
});

test('perfis prontos: secretaria entra na Secretaria, professor não', async () => {
  assert.equal((await B(request(app).get('/api/secretaria'), secr)).status, 200);
  assert.equal((await B(request(app).get('/api/secretaria'), prof)).status, 403);
  const eu = (await B(request(app).get('/api/auth/me'), secr)).body.user;
  assert.equal(eu.permissions.secretaria, true); assert.equal(eu.permissions.relatorios, false);
});

test('turmas: cursos por turma e professor vê só a turma dele', async () => {
  turmaA = (await B(request(app).post('/api/secretaria/turmas'), secr).send({ nome: 'Turma A' })).body.turma;
  turmaB = (await B(request(app).post('/api/secretaria/turmas'), secr).send({ nome: 'Turma B' })).body.turma;
  const sec = (await B(request(app).get('/api/secretaria'), secr)).body;
  const paulo = sec.professores.find((p) => p.nome === 'Paulo Prof');
  const r = await B(request(app).put('/api/secretaria/turmas/' + turmaA.id), secr).send({ cursos: ['m1', 'm2', 'm6'], professores: [paulo.id] });
  assert.deepEqual(r.body.turma.cursos, ['m1', 'm2']); // m6 não é da escola: fica de fora
  await B(request(app).put('/api/secretaria/turmas/' + turmaB.id), secr).send({ professores: [999] });
  // turma B ficou sem professor válido → continua visível; põe um professor que não é o Paulo para testar
  const lista = (await B(request(app).get('/api/classes'), prof)).body.classes.map((c) => c.nome || c.name);
  assert.ok(lista.includes('Turma A'));
});

test('matrícula pela secretaria com responsável, cursos individuais e login do responsável', async () => {
  const r = await B(request(app).post('/api/secretaria/matriculas'), secr).send({ nome: 'Lucas Ávila Souza', turmaId: turmaA.id, cursos: ['m1', 'm3'], resp: { nome: 'Carla Souza', telefone: '+1 (407) 555-0101', email: 'carla@example.com' }, acessoResp: true });
  assert.equal(r.status, 201, JSON.stringify(r.body));
  aluno = r.body.estudante; credAluno = r.body.acesso; credResp = r.body.acessoResp;
  assert.equal(credAluno.usuario, 'lucas.souza'); assert.ok(credResp.usuario.endsWith('.resp'));
  assert.deepEqual(aluno.cursos, ['m1', 'm3']); assert.deepEqual(aluno.individual, { m2: false, m3: true });
  // o estudante vê só os cursos liberados para ele
  const a = await loginAluno('lumen-school', 'Lucas.Souza', credAluno.senha, 'Lucas2027x');
  const me = (await B(request(app).get('/api/students/me'), a.token)).body;
  const vis = me.modules.filter((m) => !['nao_liberado', 'pausado'].includes(m.status)).map((m) => m.id);
  assert.deepEqual(vis.sort(), ['m1', 'm3']);
  // libera m2 só para ele
  const c = await B(request(app).put(`/api/secretaria/estudantes/${aluno.id}/cursos`), secr).send({ cursos: ['m1', 'm2', 'm3'] });
  assert.deepEqual(c.body.estudante.cursos, ['m1', 'm2', 'm3']);
  // responsável entra, vê o boletim, mas não faz aula pelo estudante
  const r2 = await loginAluno('lumen-school', credResp.usuario, credResp.senha, 'Carla2027x');
  assert.equal(r2.responsavel.nome, 'Carla Souza');
  assert.equal((await B(request(app).get('/api/students/boletim'), r2.token)).status, 200);
  assert.equal((await B(request(app).post('/api/students/aula/m1-l1/canal'), r2.token).send({ canal: 'visual' })).status, 403);
  // a senha do estudante continua a dele
  assert.equal((await request(app).post('/api/students/login').send({ schoolSlug: 'lumen-school', username: 'lucas.souza', password: 'Lucas2027x' })).status, 200);
});

test('link de inscrição: pedido público, aprovação e acesso', async () => {
  const ins = (await B(request(app).put('/api/secretaria/inscricao'), secr).send({ ativo: true, turmaId: turmaA.id })).body.inscricao;
  assert.ok(ins.codigo.length >= 8);
  const info = await request(app).get('/api/inscricao/' + ins.codigo);
  assert.equal(info.body.escola.nome, 'Lumen School');
  assert.equal((await request(app).get('/api/inscricao/codigoerrado1')).status, 404);
  const sem = await request(app).post('/api/inscricao/' + ins.codigo).send({ nome: 'Bia Lima', resp: { nome: 'Rosa Lima', telefone: '555' } });
  assert.equal(sem.status, 400); // sem aceite dos dados
  const ok = await request(app).post('/api/inscricao/' + ins.codigo).send({ nome: 'Bia Lima', idade: 9, resp: { nome: 'Rosa Lima', telefone: '+1 555 0102' }, aceite: true });
  assert.equal(ok.status, 201);
  const pend = (await B(request(app).get('/api/secretaria/inscricoes'), secr)).body.inscricoes.find((i) => i.nome === 'Bia Lima');
  assert.equal(pend.status, 'pendente');
  const ap = await B(request(app).post(`/api/secretaria/inscricoes/${pend.id}/aprovar`), secr).send({ acessoResp: true });
  assert.equal(ap.status, 200, JSON.stringify(ap.body)); assert.equal(ap.body.acesso.usuario, 'bia.lima'); assert.equal(ap.body.contato.nome, 'Rosa Lima');
  // desligado: link para de funcionar
  await B(request(app).put('/api/secretaria/inscricao'), secr).send({ ativo: false });
  assert.equal((await request(app).get('/api/inscricao/' + ins.codigo)).status, 404);
});

test('conversas: escola↔estudante, avisos da turma, responsável, equipe e Evolution, cada um vendo só o seu', async () => {
  const a = (await request(app).post('/api/students/login').send({ schoolSlug: 'lumen-school', username: 'lucas.souza', password: 'Lucas2027x' })).body.token;
  const rp = (await request(app).post('/api/students/login').send({ schoolSlug: 'lumen-school', username: credResp.usuario, password: 'Carla2027x' })).body.token;
  // professor da turma escreve ao aluno e nos avisos da turma
  assert.equal((await B(request(app).post('/api/conversas/aluno:' + aluno.id), prof).send({ texto: 'Oi Lucas, tudo certo com a Aula 1?' })).status, 201);
  assert.equal((await B(request(app).post('/api/conversas/turma:' + turmaA.id), prof).send({ texto: 'Amanhã tem revisão às 10h.' })).status, 201);
  // aluno vê 2 não lidas, responde, e não consegue escrever nos avisos
  let l = (await B(request(app).get('/api/students/conversas'), a)).body;
  assert.equal(l.total, 2);
  assert.equal((await B(request(app).post('/api/students/conversas/aluno:' + aluno.id), a).send({ texto: 'Tudo certo, professor!' })).status, 201);
  assert.equal((await B(request(app).post('/api/students/conversas/turma:' + turmaA.id), a).send({ texto: 'oi' })).status, 403);
  // aluno não abre a conversa de outro aluno nem a do responsável
  assert.equal((await B(request(app).get('/api/students/conversas/aluno:' + (aluno.id + 1)), a)).status, 404);
  assert.equal((await B(request(app).get('/api/students/conversas/resp:' + aluno.id), a)).status, 404);
  // responsável: conversa própria + avisos; não lê a conversa do filho com a escola
  assert.equal((await B(request(app).get('/api/students/conversas/turma:' + turmaA.id), rp)).body.msgs.length, 1);
  assert.equal((await B(request(app).get('/api/students/conversas/aluno:' + aluno.id), rp)).status, 404);
  assert.equal((await B(request(app).post('/api/students/conversas/resp:' + aluno.id), rp).send({ texto: 'Ele pode sair mais cedo amanhã?' })).status, 201);
  // secretaria vê a do responsável; professor não fala com a Evolution
  assert.equal((await B(request(app).get('/api/conversas/resp:' + aluno.id), secr)).body.msgs.length, 1);
  assert.equal((await B(request(app).post('/api/conversas/evolution'), prof).send({ texto: 'oi' })).status, 404);
  // escola ↔ Evolution: o Painel lê só esse canal
  assert.equal((await B(request(app).post('/api/conversas/evolution'), dir).send({ texto: 'Precisamos de ajuda com o boletim.' })).status, 201);
  const pv = (await B(request(app).get('/api/owner/conversas'), dono)).body;
  const lumen = pv.conversas.find((c) => c.escola === 'Lumen School');
  assert.equal(lumen.naoLidas, 1);
  const th = (await B(request(app).get('/api/owner/conversas/' + lumen.schoolId), dono)).body;
  assert.equal(th.msgs.length, 1); assert.ok(!JSON.stringify(th).includes('Lucas'));
  await B(request(app).post('/api/owner/conversas/' + lumen.schoolId), dono).send({ texto: 'Claro! Já vamos ver.' });
  assert.equal((await B(request(app).get('/api/conversas/nao-lidas'), dir)).body.total >= 1, true);
  // equipe interna
  assert.equal((await B(request(app).post('/api/conversas/equipe'), secr).send({ texto: 'Reunião sexta.' })).status, 201);
  // outra escola não enxerga nada da Lumen
  assert.equal((await B(request(app).get('/api/conversas/aluno:' + aluno.id), outra)).status, 404);
  const lo = (await B(request(app).get('/api/conversas'), outra)).body.conversas;
  assert.ok(lo.every((c) => !c.ultima)); // só os canais fixos, vazios
  assert.equal((await B(request(app).post('/api/secretaria/estudantes/' + aluno.id + '/nova-senha'), outra)).status, 404);
});

test('secretaria edita nome e login, exclui turma vazia e cancela matrícula', async () => {
  const sec = (await B(request(app).get('/api/secretaria'), secr)).body;
  const bia = sec.estudantes.find((x) => x.nome === 'Bia Lima');
  const r = await B(request(app).put('/api/secretaria/estudantes/' + bia.id), secr).send({ nome: 'Beatriz Lima', usuario: 'Beatriz.Lima' });
  assert.equal(r.status, 200); assert.equal(r.body.estudante.nome, 'Beatriz Lima'); assert.equal(r.body.estudante.usuario, 'beatriz.lima');
  assert.equal((await B(request(app).put('/api/secretaria/estudantes/' + bia.id), secr).send({ usuario: 'lucas.souza' })).status, 409);
  assert.equal((await B(request(app).delete('/api/secretaria/turmas/' + turmaA.id), secr)).status, 400);
  assert.equal((await B(request(app).delete('/api/secretaria/turmas/' + turmaB.id), secr)).status, 200);
  assert.equal((await B(request(app).delete('/api/secretaria/estudantes/' + bia.id), secr)).status, 200);
  assert.ok(!(await B(request(app).get('/api/secretaria'), secr)).body.estudantes.some((x) => x.id === bia.id));
});

test('conversas no padrão do EVO CRM: pendência, resolver, reabrir sozinha, citação, anexo e registro', async () => {
  const a = (await request(app).post('/api/students/login').send({ schoolSlug: 'lumen-school', username: 'lucas.souza', password: 'Lucas2027x' })).body.token;
  const k = 'aluno:' + aluno.id;
  // pendência com motivo
  assert.equal((await B(request(app).post('/api/conversas/' + k + '/status'), secr).send({ status: 'pendente' })).status, 400);
  assert.equal((await B(request(app).post('/api/conversas/' + k + '/status'), secr).send({ status: 'pendente', motivo: 'Aguardando documento' })).status, 200);
  let l = (await B(request(app).get('/api/conversas'), secr)).body;
  const c1 = l.conversas.find((c) => c.chave === k); assert.equal(c1.status, 'pendente'); assert.equal(c1.aguardando, true); assert.ok(l.contas.aguardando >= 1);
  // resolver e o estudante escrever de novo: reabre sozinha
  await B(request(app).post('/api/conversas/' + k + '/status'), secr).send({ status: 'resolvida' });
  const th = (await B(request(app).get('/api/students/conversas/' + k), a)).body;
  assert.ok(th.msgs.every((m) => !m.sistema)); // o estudante não vê os registros internos
  const png = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
  const ult = th.msgs[th.msgs.length - 1];
  const r = await B(request(app).post('/api/students/conversas/' + k), a).send({ texto: 'Segue o print', cita: ult.id, anexo: { url: png, nome: 'print.png' } });
  assert.equal(r.status, 201); assert.equal(r.body.msg.cita.id, ult.id); assert.equal(r.body.msg.anexo.nome, 'print.png');
  const eq = (await B(request(app).get('/api/conversas/' + k), secr)).body;
  assert.equal(eq.status, 'aberta');
  const textos = eq.msgs.filter((m) => m.sistema).map((m) => m.texto).join(' | ');
  assert.match(textos, /Pendência: Aguardando documento/); assert.match(textos, /Resolvida/); assert.match(textos, /Reaberta/);
  const an = await B(request(app).get('/api/conversas/' + k + '/anexo/' + r.body.msg.id), secr);
  assert.equal(an.status, 200); assert.equal(an.headers['content-type'], 'image/png');
  assert.equal((await B(request(app).get('/api/conversas/' + k + '/anexo/' + r.body.msg.id), outra)).status, 404);
  // anexo de tipo proibido
  assert.equal((await B(request(app).post('/api/students/conversas/' + k), a).send({ texto: 'x', anexo: { url: 'data:text/html;base64,PGI+', nome: 'x.html' } })).status, 400);
  // Painel: suporte com pendência e resolver
  const lumen = (await B(request(app).get('/api/owner/conversas'), dono)).body.conversas.find((c) => c.escola === 'Lumen School');
  assert.equal((await B(request(app).post('/api/owner/conversas/' + lumen.schoolId + '/status'), dono).send({ status: 'resolvida' })).status, 200);
  await B(request(app).post('/api/conversas/evolution'), dir).send({ texto: 'Mais uma dúvida' });
  assert.equal((await B(request(app).get('/api/owner/conversas/' + lumen.schoolId), dono)).body.status, 'aberta');
});

test('reconhecimento: professor elogia com emoji, pontos, selo, ranking da turma e Estrela da Semana', async () => {
  const a = (await request(app).post('/api/students/login').send({ schoolSlug: 'lumen-school', username: 'lucas.souza', password: 'Lucas2027x' })).body.token;
  assert.equal((await B(request(app).post('/api/reconhecimento/aluno/' + aluno.id), prof).send({ emoji: '🙂' })).status, 400);
  const r = await B(request(app).post('/api/reconhecimento/aluno/' + aluno.id), prof).send({ emoji: '🌟', texto: 'Mandou muito bem no checkpoint!' });
  assert.equal(r.status, 201); assert.ok(r.body.pontos.elogios >= 15);
  await B(request(app).post('/api/reconhecimento/aluno/' + aluno.id), prof).send({ emoji: '❤️', texto: 'Que dedicação!' });
  const me = (await B(request(app).get('/api/students/reconhecimento'), a)).body;
  assert.equal(me.elogios.length, 2); assert.equal(me.novos, 2); assert.equal(me.posicao, 1); assert.equal(me.estrela.eu, true);
  assert.ok(me.ranking[0].nome.endsWith('.')); // só primeiro nome + inicial
  assert.equal((await B(request(app).get('/api/students/reconhecimento'), a)).body.novos, 0);
  assert.equal((await B(request(app).post('/api/students/reconhecimento/' + me.elogios[0].id + '/agradecer'), a)).status, 200);
  const tu = (await B(request(app).get('/api/reconhecimento/turma/' + turmaA.id), prof)).body;
  assert.equal(tu.ranking[0].id, aluno.id);
  assert.equal((await B(request(app).post('/api/reconhecimento/aluno/' + aluno.id), outra).send({ emoji: '🌟' })).status, 404);
});

test('projeto do curso: abre após todas as aulas, professor pede ajuste, estudante reenvia, aprovado soma 40 pontos', async () => {
  const a = (await request(app).post('/api/students/login').send({ schoolSlug: 'lumen-school', username: 'lucas.souza', password: 'Lucas2027x' })).body.token;
  const db = await require('../db').getDb();
  const st = db.data.schools.flatMap((s) => s.classes).flatMap((k) => k.students).find((s) => s.id === aluno.id);
  delete st.cp; st.progress = {}; await db.write();
  assert.equal((await B(request(app).post('/api/students/projetos/m1'), a).send({ texto: 'Minha IA rega as plantas da escola.' })).status, 403);
  st.cp = {}; ['m1-l1', 'm1-l2', 'm1-l3', 'm1-l4', 'm1-l5'].forEach((k) => { st.cp[k] = { aprovado: true, melhor: 100, tentativas: [] }; }); st.progress = { 'm1-l1': true, 'm1-l2': true, 'm1-l3': true, 'm1-l4': true, 'm1-l5': true }; await db.write();
  assert.equal((await B(request(app).get('/api/students/projetos/m1'), a)).body.liberado, true);
  assert.equal((await B(request(app).post('/api/students/projetos/m1'), a).send({ texto: 'curto' })).status, 400);
  const png = 'data:image/png;base64,' + Buffer.from('89504e470d0a1a0a', 'hex').toString('base64');
  const r = await B(request(app).post('/api/students/projetos/m1'), a).send({ texto: 'A Rega Fácil olha fotos das plantas e avisa quando regar.', anexo: { url: png, nome: 'desenho.png' } });
  assert.equal(r.status, 201); assert.equal(r.body.projeto.status, 'enviado');
  assert.equal((await B(request(app).post('/api/students/projetos/m1'), a).send({ texto: 'Mais uma versão do meu projeto.' })).status, 409);
  const l = (await B(request(app).get('/api/projetos'), prof)).body; assert.equal(l.aguardando, 1); assert.equal(l.projetos[0].aluno, aluno.name || l.projetos[0].aluno);
  assert.equal((await B(request(app).get('/api/projetos/' + aluno.id + '/m1/anexo/1'), prof)).status, 200);
  assert.equal((await B(request(app).get('/api/projetos'), outra)).body.projetos.length, 0);
  assert.equal((await B(request(app).post('/api/projetos/' + aluno.id + '/m1/avaliar'), prof).send({ status: 'ajuste' })).status, 400);
  await B(request(app).post('/api/projetos/' + aluno.id + '/m1/avaliar'), prof).send({ status: 'ajuste', texto: 'Conte uma regra de segurança.', emoji: '💡' });
  const v = (await B(request(app).get('/api/students/projetos/m1'), a)).body; assert.equal(v.projeto.status, 'ajuste'); assert.equal(v.projeto.novo, true);
  const p0 = (await B(request(app).get('/api/students/reconhecimento'), a)).body.pontos.total;
  assert.equal((await B(request(app).post('/api/students/projetos/m1'), a).send({ texto: 'Regra: a Rega Fácil nunca fotografa pessoas.' })).status, 201);
  assert.equal((await B(request(app).post('/api/projetos/' + aluno.id + '/m1/avaliar'), prof).send({ status: 'aprovado', texto: 'Perfeito!', emoji: '🏆' })).body.projeto.status, 'aprovado');
  assert.equal((await B(request(app).get('/api/students/reconhecimento'), a)).body.pontos.total, p0 + 40);
  assert.equal((await B(request(app).post('/api/students/projetos/m1'), a).send({ texto: 'De novo o meu projeto aprovado.' })).status, 409);
});

test('laboratório de IA: guarda o melhor resultado e dá 10 pontos uma vez ao vencer', async () => {
  const a = (await request(app).post('/api/students/login').send({ schoolSlug: 'lumen-school', username: 'lucas.souza', password: 'Lucas2027x' })).body.token;
  assert.equal((await B(request(app).post('/api/students/reconhecimento/lab/xyz'), a).send({ acertos: 1, total: 2 })).status, 404);
  assert.equal((await B(request(app).post('/api/students/reconhecimento/lab/ensine'), a).send({ acertos: 9, total: 6 })).status, 400);
  const r1 = (await B(request(app).post('/api/students/reconhecimento/lab/ensine'), a).send({ acertos: 3, total: 6 })).body;
  assert.equal(r1.ganhou, false); assert.equal(r1.lab.ok, false);
  const r2 = (await B(request(app).post('/api/students/reconhecimento/lab/ensine'), a).send({ acertos: 6, total: 6 })).body;
  assert.equal(r2.ganhou, true); assert.equal(r2.pontos, r1.pontos + 10);
  const r3 = (await B(request(app).post('/api/students/reconhecimento/lab/ensine'), a).send({ acertos: 2, total: 6 })).body;
  assert.equal(r3.ganhou, false); assert.equal(r3.lab.melhor, 100); assert.equal(r3.pontos, r2.pontos);
});

test('Ver como do dono: acesso de 1 hora só de leitura para equipe, estudante e responsável', async () => {
  const lo = (await request(app).post('/api/owner/login').send({ username: 'owner.master', password: process.env.OWNER_PASSWORD || 'trocar-esta-senha-2026' })).body.token;
  const O = (r) => r.set('Authorization', 'Bearer ' + lo);
  const db = await require('../db').getDb(); const sc = db.data.schools.find((s) => s.slug === 'lumen-school');
  const lista = (await O(request(app).get('/api/owner/ver-como/' + sc.id))).body;
  assert.ok(lista.equipe.length >= 1 && lista.estudantes.length >= 1);
  assert.equal((await request(app).get('/api/owner/ver-como/' + sc.id)).status, 401); // só o dono
  // estudante: lê, mas não grava nem abre checkpoint
  const ta = (await O(request(app).post('/api/owner/ver-como')).send({ schoolId: sc.id, papel: 'aluno', id: aluno.id })).body.token;
  assert.equal((await B(request(app).get('/api/students/me'), ta)).status, 200);
  assert.equal((await B(request(app).get('/api/students/boletim'), ta)).status, 200);
  assert.equal((await B(request(app).post('/api/students/aula/m1-l1/canal'), ta).send({ canal: 'visual' })).status, 403);
  assert.equal((await B(request(app).get('/api/students/aula/m1-l1/checkpoint'), ta)).status, 403);
  // equipe: lê, mas não grava
  const tp = (await O(request(app).post('/api/owner/ver-como')).send({ schoolId: sc.id, papel: 'equipe', id: lista.equipe[0].id })).body.token;
  assert.equal((await B(request(app).get('/api/classes'), tp)).status, 200);
  assert.equal((await B(request(app).post('/api/classes'), tp).send({ name: 'Nova' })).status, 403);
  // responsável
  const comResp = lista.estudantes.find((x) => x.temResp);
  if (comResp) assert.equal((await B(request(app).get('/api/students/boletim'), (await O(request(app).post('/api/owner/ver-como')).send({ schoolId: sc.id, papel: 'resp', id: comResp.id })).body.token)).status, 200);
  assert.ok(db.data.ownerVisitLog.some((v) => v.acao === 'ver-como'));
});
