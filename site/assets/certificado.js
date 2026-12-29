/* Evolution America — certificado de conclusão de curso (frente e verso), no modelo oficial.
   Tudo é preenchido sozinho com o que a plataforma registrou: estudante, escola, turma, curso, período,
   carga horária, notas, tentativas, canais de aprendizagem, dias de estudo, medalhas e o registro
   (livro, folha e número), com QR Code para a conferência pública. */
'use strict';
(function () {
  const L = (window.EA && EA.lang) || 'pt-BR';
  const K = { 'pt-BR': 0, en: 1, es: 2 }[L] || 0;
  const LOC = (window.EA && EA.locale) || L;
  const X = (a) => (Array.isArray(a) ? a[K] || a[0] : a);
  const T = {
    sub: ['PLATAFORMA DIGITAL DE EDUCAÇÃO EM INTELIGÊNCIA ARTIFICIAL', 'DIGITAL PLATFORM FOR ARTIFICIAL INTELLIGENCE EDUCATION', 'PLATAFORMA DIGITAL DE EDUCACIÓN EN INTELIGENCIA ARTIFICIAL'],
    regDig: ['REGISTRO DIGITAL VERIFICÁVEL', 'VERIFIABLE DIGITAL RECORD', 'REGISTRO DIGITAL VERIFICABLE'], codigo: ['Código', 'Code', 'Código'],
    reconhece: ['RECONHECIMENTO OFICIAL DA ESCOLA', 'OFFICIAL SCHOOL RECOGNITION', 'RECONOCIMIENTO OFICIAL DE LA ESCUELA'],
    cert: ['CERTIFICADO', 'CERTIFICATE', 'CERTIFICADO'], concl: ['DE CONCLUSÃO DE CURSO', 'OF COURSE COMPLETION', 'DE FINALIZACIÓN DE CURSO'],
    certifica: ['{e} certifica que', '{e} certifies that', '{e} certifica que'],
    matricula: ['matrícula nº {m}, concluiu com êxito o curso de', 'enrollment no. {m}, has successfully completed the course', 'matrícula nº {m}, concluyó con éxito el curso de'],
    cumprindo: ['cumprindo integralmente os requisitos acadêmicos, atividades práticas e avaliações previstos na matriz curricular, com carga horária total de {h} horas e aproveitamento de {n}% (conceito {c}).', 'fully meeting the academic requirements, hands-on activities and assessments of the curriculum, with a total workload of {h} hours and a final score of {n}% (grade {c}).', 'cumpliendo íntegramente los requisitos académicos, actividades prácticas y evaluaciones previstos en la matriz curricular, con carga horaria total de {h} horas y aprovechamiento de {n}% (concepto {c}).'],
    periodo: ['PERÍODO DE REALIZAÇÃO', 'COMPLETION PERIOD', 'PERÍODO DE REALIZACIÓN'], emissao: ['DATA DE EMISSÃO', 'ISSUE DATE', 'FECHA DE EMISIÓN'], modalidade: ['MODALIDADE', 'MODALITY', 'MODALIDAD'], local: ['LOCAL / UNIDADE', 'LOCATION / SCHOOL', 'LUGAR / UNIDAD'],
    a: [' a ', ' to ', ' a '], ead: ['EAD · plataforma digital', 'Online · digital platform', 'A distancia · plataforma digital'],
    direcao: ['Direção · {e}', 'Principal · {e}', 'Dirección · {e}'], professor: ['Professor(a) responsável · {t}', 'Responsible teacher · {t}', 'Profesor(a) responsable · {t}'],
    autonoma: ['Certificação autônoma da plataforma', 'Autonomous platform certification', 'Certificación autónoma de la plataforma'],
    autentic: ['AUTENTICIDADE DIGITAL', 'DIGITAL AUTHENTICITY', 'AUTENTICIDAD DIGITAL'], verifique: ['Verifique em:', 'Verify at:', 'Verifique en:'], registro: ['Registro', 'Record', 'Registro'],
    conceito: ['CONCEITO', 'GRADE', 'CONCEPTO'], aprovado: ['APROVADO', 'APPROVED', 'APROBADO'],
    rodape1: ['Certificado emitido por {e} · curso realizado pela plataforma Evolution America', 'Certificate issued by {e} · course taken on the Evolution America platform', 'Certificado emitido por {e} · curso realizado en la plataforma Evolution America'],
    rodape2: ['O estudante realizou este curso pela plataforma Evolution America, com o acompanhamento de {e}.', 'The student took this course on the Evolution America platform, with the guidance of {e}.', 'El estudiante realizó este curso en la plataforma Evolution America, con el acompañamiento de {e}.'],
    subEsc: ['CERTIFICADO EMITIDO PELA ESCOLA', 'CERTIFICATE ISSUED BY THE SCHOOL', 'CERTIFICADO EMITIDO POR LA ESCUELA'],
    coord: ['Coordenação pedagógica', 'Academic coordination', 'Coordinación pedagógica'],
    verso: ['VERSO DO CERTIFICADO · DETALHAMENTO DO CURSO', 'BACK OF CERTIFICATE · COURSE DETAILS', 'REVERSO DEL CERTIFICADO · DETALLE DEL CURSO'], regDoc: ['REGISTRO DO DOCUMENTO', 'DOCUMENT RECORD', 'REGISTRO DEL DOCUMENTO'],
    s1: ['1. CONTEÚDO PROGRAMÁTICO, CARGA HORÁRIA E DESEMPENHO', '1. SYLLABUS, WORKLOAD AND PERFORMANCE', '1. CONTENIDO PROGRAMÁTICO, CARGA HORARIA Y DESEMPEÑO'],
    cUnid: ['MÓDULO / UNIDADE', 'MODULE / UNIT', 'MÓDULO / UNIDAD'], cDesc: ['DESCRIÇÃO DO CONTEÚDO', 'CONTENT', 'DESCRIPCIÓN DEL CONTENIDO'], cCh: ['CARGA HORÁRIA', 'WORKLOAD', 'CARGA HORARIA'], cSit: ['SITUAÇÃO', 'STATUS', 'SITUACIÓN'],
    aula: ['Aula', 'Lesson', 'Clase'], prova: ['Prova final do módulo', 'Final module exam', 'Examen final del módulo'], provaDesc: ['Avaliação final do curso, com questões sorteadas do banco da plataforma', 'Final course assessment, with questions drawn from the platform bank', 'Evaluación final del curso, con preguntas sorteadas del banco de la plataforma'],
    tent: ['{n} tentativa(s)', '{n} attempt(s)', '{n} intento(s)'], total: ['Carga horária total do curso: {c} ({f})', 'Total course workload: {c} ({f})', 'Carga horaria total del curso: {c} ({f})'],
    s2: ['2. DETALHES DO CURSO E DA AVALIAÇÃO', '2. COURSE AND ASSESSMENT DETAILS', '2. DETALLES DEL CURSO Y DE LA EVALUACIÓN'],
    compet: ['Competências desenvolvidas:', 'Skills developed:', 'Competencias desarrolladas:'],
    criterios: ['Critérios de aprovação:', 'Passing criteria:', 'Criterios de aprobación:'],
    critTx: ['nota mínima de {m}% em cada checkpoint de aula e na prova final, com até 3 tentativas por avaliação (perguntas diferentes a cada tentativa, vale a melhor nota). Média ponderada: checkpoints peso 1 e prova final peso {p}.', 'minimum score of {m}% on each lesson checkpoint and the final exam, with up to 3 attempts per assessment (different questions each time, best score counts). Weighted average: checkpoints weight 1, final exam weight {p}.', 'nota mínima de {m}% en cada checkpoint de clase y en el examen final, con hasta 3 intentos por evaluación (preguntas diferentes en cada intento, vale la mejor nota). Promedio ponderado: checkpoints peso 1 y examen final peso {p}.'],
    metodo: ['Metodologia:', 'Methodology:', 'Metodología:'],
    metodoTx: ['cada aula é oferecida em três canais de aprendizagem (visual, auditivo e cinestésico), além de vídeo; o estudante escolhe o canal que melhor aprende e avança só depois de aprovado.', 'each lesson is offered in three learning channels (visual, audio and hands-on), plus video; the student picks the channel that works best and moves on only after passing.', 'cada clase se ofrece en tres canales de aprendizaje (visual, auditivo y kinestésico), además de video; el estudiante elige el canal con el que mejor aprende y avanza solo después de aprobar.'],
    s3: ['3. DESTAQUES DO ESTUDANTE', '3. STUDENT HIGHLIGHTS', '3. DESTACADOS DEL ESTUDIANTE'],
    elogioA: ['{n} demonstrou desempenho de excelência, com domínio pleno dos conteúdos do curso.', '{n} showed outstanding performance, with full command of the course content.', '{n} demostró un desempeño de excelencia, con pleno dominio de los contenidos del curso.'],
    elogioB: ['{n} demonstrou desempenho muito bom, com sólido domínio dos conteúdos do curso.', '{n} showed very good performance, with solid command of the course content.', '{n} demostró un desempeño muy bueno, con sólido dominio de los contenidos del curso.'],
    elogioC: ['{n} concluiu o curso com dedicação, alcançando todos os objetivos de aprendizagem exigidos.', '{n} completed the course with dedication, reaching every required learning objective.', '{n} concluyó el curso con dedicación, alcanzando todos los objetivos de aprendizaje exigidos.'],
    dPrimeira: ['Aprovado(a) na primeira tentativa em {a} de {t} avaliações.', 'Passed on the first attempt in {a} of {t} assessments.', 'Aprobado(a) en el primer intento en {a} de {t} evaluaciones.'],
    dPersist: ['Mostrou persistência: refez avaliações até alcançar a nota exigida.', 'Showed persistence: retook assessments until reaching the required score.', 'Mostró persistencia: rehízo evaluaciones hasta alcanzar la nota exigida.'],
    dCanais: ['Estudou pelos canais: {c}.', 'Studied through the channels: {c}.', 'Estudió por los canales: {c}.'],
    dDias: ['{d} dia(s) de estudo registrados no período.', '{d} study day(s) recorded in the period.', '{d} día(s) de estudio registrados en el período.'],
    dMax: ['Alcançou nota máxima (100%) em avaliação do curso.', 'Reached the top score (100%) in a course assessment.', 'Alcanzó la nota máxima (100%) en una evaluación del curso.'],
    dMedalhas: ['Medalhas conquistadas: {m}.', 'Badges earned: {m}.', 'Medallas conquistadas: {m}.'],
    s4: ['4. A INSTITUIÇÃO', '4. THE INSTITUTION', '4. LA INSTITUCIÓN'],
    inst: ['{e}{c} oferece aos seus estudantes a Caminho Evolution America de Inteligência Artificial, com aulas em três canais de aprendizagem, avaliações automáticas, boletim individual e certificação verificável.', '{e}{c} offers its students the Evolution America Artificial Intelligence Track, with lessons in three learning channels, automatic assessments, an individual report card and verifiable certification.', '{e}{c} ofrece a sus estudiantes el Trayecto Evolution America de Inteligencia Artificial, con clases en tres canales de aprendizaje, evaluaciones automáticas, boletín individual y certificación verificable.'],
    parceira: ['Escola parceira Evolution America desde {d}.', 'Evolution America partner school since {d}.', 'Escuela aliada de Evolution America desde {d}.'],
    turma: ['Turma: {t}.', 'Class: {t}.', 'Grupo: {t}.'], dirTx: ['Direção: {n}.', 'Principal: {n}.', 'Dirección: {n}.'], profTx: ['Professor(es): {n}.', 'Teacher(s): {n}.', 'Profesor(es): {n}.'],
    regEm: ['REGISTRO DE EMISSÃO E AUTENTICIDADE DIGITAL', 'ISSUE RECORD AND DIGITAL AUTHENTICITY', 'REGISTRO DE EMISIÓN Y AUTENTICIDAD DIGITAL'],
    livro: ['Livro', 'Book', 'Libro'], folha: ['Folha', 'Page', 'Folio'], emitidoEm: ['Emitido eletronicamente por {e} em {d}.', 'Issued electronically by {e} on {d}.', 'Emitido electrónicamente por {e} el {d}.'],
    validacao: ['Validação online:', 'Online validation:', 'Validación en línea:'],
    canal: { visual: ['Visual', 'Visual', 'Visual'], audio: ['Auditivo', 'Audio', 'Auditivo'], kin: ['Cinestésico', 'Hands-on', 'Kinestésico'], video: ['Vídeo', 'Video', 'Video'] },
    medalha: { 'tres-canais': ['Três canais', 'Three channels', 'Tres canales'], cinefilo: ['Cinéfilo', 'Movie buff', 'Cinéfilo'], 'nota-maxima': ['Nota máxima', 'Top score', 'Nota máxima'], 'de-primeira': ['De primeira', 'First try', 'A la primera'], persistente: ['Persistente', 'Persistent', 'Persistente'], 'sequencia-3': ['3 dias seguidos', '3-day streak', '3 días seguidos'], 'sequencia-7': ['7 dias seguidos', '7-day streak', '7 días seguidos'] },
  };
  const f = (k, v) => { let s = X(T[k]); if (v) Object.keys(v).forEach((n) => { s = s.split('{' + n + '}').join(v[n]); }); return s; };
  const data = (iso) => (iso ? new Date(iso).toLocaleDateString(LOC, { day: '2-digit', month: '2-digit', year: 'numeric' }) : '—');
  const num = (h) => (Math.round(h * 10) / 10).toLocaleString(LOC, { maximumFractionDigits: 1 });
  const PET = [11, 58, 72], OURO = [184, 144, 52], TXT = [40, 56, 62], CINZA = [110, 124, 128], CREME = [253, 252, 248];

  // imagens: webp → png (o jsPDF não lê webp)
  function png(src, max) {
    return new Promise((ok) => {
      const im = new Image(); im.crossOrigin = 'anonymous';
      im.onload = () => { const r = Math.min(1, (max || 600) / Math.max(im.naturalWidth, im.naturalHeight)); const c = document.createElement('canvas'); c.width = Math.round(im.naturalWidth * r); c.height = Math.round(im.naturalHeight * r); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); ok({ url: c.toDataURL('image/png'), w: c.width, h: c.height }); };
      im.onerror = () => ok(null); im.src = src;
    });
  }
  function qr(doc, texto, x, y, tam) {
    if (!window.qrcode) return;
    const q = window.qrcode(0, 'M'); q.addData(texto); q.make();
    const n = q.getModuleCount(), c = tam / n;
    doc.setFillColor(255, 255, 255); doc.rect(x - 1, y - 1, tam + 2, tam + 2, 'F');
    doc.setFillColor(...PET);
    for (let r = 0; r < n; r++) for (let k = 0; k < n; k++) if (q.isDark(r, k)) doc.rect(x + k * c, y + r * c, c + 0.02, c + 0.02, 'F');
  }
  function moldura(doc, W, H) {
    doc.setFillColor(...CREME); doc.rect(0, 0, W, H, 'F');
    doc.setDrawColor(...PET); doc.setLineWidth(2.4); doc.rect(9, 9, W - 18, H - 18);
    doc.setDrawColor(...OURO); doc.setLineWidth(0.4); doc.rect(12.5, 12.5, W - 25, H - 25);
  }
  function marcaDagua(doc, img, W, H) {
    if (!img) return;
    try { doc.saveGraphicsState(); doc.setGState(new doc.GState({ opacity: 0.06 })); const w = 95, h = w * img.h / img.w; doc.addImage(img.url, 'PNG', (W - w) / 2, (H - h) / 2 + 6, w, h); doc.restoreGraphicsState(); } catch (_) {}
  }
  function cabecalho(doc, W, logo, titulo, subtitulo, dirTit, codigo) {
    let lw = 0; if (logo) { const h = 19; lw = Math.min(46, h * logo.w / logo.h); const hh = lw * logo.h / logo.w; doc.addImage(logo.url, 'PNG', 24, 19 + (19 - hh) / 2, lw, hh); }
    const x0 = logo ? 24 + lw + 5 : 24;
    doc.setFont('times', 'bold'); let fz = 17; doc.setFontSize(fz); doc.setCharSpace(1.2); while (doc.getTextWidth(titulo) + titulo.length * 1.2 > W - 86 - x0 && fz > 9) { fz -= 0.5; doc.setFontSize(fz); } doc.setTextColor(...PET); doc.text(titulo, x0, 29); doc.setCharSpace(0);
    doc.setFont('helvetica', 'normal'); doc.setFontSize(7.6); doc.setTextColor(...OURO); doc.setCharSpace(0.6); doc.text(subtitulo, x0, 35); doc.setCharSpace(0);
    doc.setFillColor(...OURO); doc.rect(W - 80, 23, 0.9, 12, 'F');
    doc.setFont('helvetica', 'bold'); doc.setFontSize(8.5); doc.setTextColor(...PET); doc.text(dirTit, W - 24, 27.5, { align: 'right' });
    doc.setFont('helvetica', 'normal'); doc.setFontSize(8.5); doc.setTextColor(...TXT); doc.text(f('codigo') + ': ', W - 24 - doc.getTextWidth(codigo) - 0.5, 33, { align: 'right' });
    doc.setFont('helvetica', 'bold'); doc.text(codigo, W - 24, 33, { align: 'right' });
    doc.setDrawColor(...OURO); doc.setLineWidth(0.5); doc.line(24, 43, W - 24, 43);
  }
  function rodape(doc, W, H, tx, pag) {
    doc.setFont('helvetica', 'normal'); doc.setFontSize(6.2); doc.setTextColor(150, 160, 166);
    doc.text(tx, 12, H - 4); doc.text(pag, W - 12, H - 4, { align: 'right' });
  }
  function selo(doc, cx, cy, conceito, marca) {
    doc.setDrawColor(...OURO); doc.setFillColor(250, 241, 214); doc.setLineWidth(0.9); doc.circle(cx, cy, 13, 'FD');
    doc.setLineWidth(0.3); doc.circle(cx, cy, 11, 'S');
    doc.setFont('times', 'bold'); doc.setFontSize(20); doc.setTextColor(...PET); doc.text(conceito || '—', cx, cy + 2.5, { align: 'center' });
    doc.setFont('helvetica', 'bold'); doc.setFontSize(4.6); doc.setTextColor(...OURO); doc.text(f('conceito'), cx, cy - 5, { align: 'center' }); doc.text(f('aprovado'), cx, cy + 7, { align: 'center' });
    doc.setFontSize(3.6); doc.setTextColor(...PET); doc.text(String(marca || '').toUpperCase().slice(0, 24), cx, cy + 9.6, { align: 'center' });
  }
  // carga horária: a oficial do curso (definida no Painel) ou calculada pelo conteúdo: cada aula nos 3 canais + checkpoint; prova final 30 min
  function cargas(dados, mod) {
    const aulas = (mod && mod.lessons || []).map((l) => { const min = parseInt(String(l.duration || '').replace(/\D/g, ''), 10) || 15; return (min * 3 + 10) / 60; });
    const prova = 0.5;
    let total = aulas.reduce((a, b) => a + b, 0) + prova;
    const oficial = dados.curso.cargaHoraria;
    if (oficial) { const fator = oficial / total; return { aulas: aulas.map((h) => h * fator), prova: prova * fator, total: oficial }; }
    total = Math.max(1, Math.round(total * 2) / 2);
    return { aulas, prova, total };
  }

  async function gerar(d) {
    if (!window.jspdf) { showToast('⚠️ PDF'); return; }
    const doc = new window.jspdf.jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
    const W = 297, H = 210;
    const [logo, simb, logoEsc] = await Promise.all([png('assets/simbolo-icone.webp?v=3', 400), png('assets/simbolo.webp?v=3', 500), d.escola.logo ? png(d.escola.logo, 400) : Promise.resolve(null)]);
    const mi = (typeof COURSE !== 'undefined' && COURSE.modules) ? COURSE.modules.findIndex((m) => m.id === d.curso.id) : -1;
    let mod = mi >= 0 ? COURSE.modules[mi] : null;
    // certificado emitido antes de a aula 5 existir: mostra só as aulas que o estudante realmente cursou
    if (mod && d.aulas && d.aulas.some((a) => !a.tentativas && a.melhor == null)) {
      const fica = d.aulas.map((a) => !!(a.tentativas || a.melhor != null));
      mod = { ...mod, lessons: mod.lessons.filter((_, i) => fica[i]) }; d = { ...d, aulas: d.aulas.filter((_, i) => fica[i]) };
    }
    const ch = cargas(d, mod);
    const url = (location.origin + location.pathname).replace(/index\.html$/, '') + '?certificado=' + d.codigo;
    const local = d.escola.nome + (d.escola.cidade ? ' · ' + d.escola.cidade + (d.escola.estado ? '/' + d.escola.estado : '') : '');

    /* ================= FRENTE ================= */
    const nomeEsc = String(d.escola.nome || '').toUpperCase(), subEsc = f('subEsc') + (d.escola.cidade ? ' · ' + String(d.escola.cidade).toUpperCase() + (d.escola.estado ? '/' + d.escola.estado : '') : '');
    moldura(doc, W, H); marcaDagua(doc, logoEsc, W, H);
    cabecalho(doc, W, logoEsc, nomeEsc, subEsc, f('regDig'), d.codigo);
    let y = 55;
    doc.setFont('helvetica', 'bold'); doc.setFontSize(8); doc.setTextColor(...OURO); doc.setCharSpace(1.6); doc.text(f('reconhece'), W / 2, y, { align: 'center' }); doc.setCharSpace(0);
    doc.setFont('times', 'bold'); doc.setFontSize(32); doc.setTextColor(...PET); doc.setCharSpace(2.4); doc.text(f('cert'), W / 2, y + 13, { align: 'center' }); doc.setCharSpace(0);
    doc.setFont('helvetica', 'normal'); doc.setFontSize(9); doc.setTextColor(...CINZA); doc.setCharSpace(0.8); doc.text(f('concl'), W / 2, y + 19.5, { align: 'center' }); doc.setCharSpace(0);
    doc.setFont('times', 'normal'); doc.setFontSize(11.5); doc.setTextColor(...TXT); doc.text(f('certifica', { e: d.escola.nome }), W / 2, y + 29, { align: 'center', maxWidth: 230 });
    doc.setFont('times', 'bold'); let fs = 27; doc.setFontSize(fs); while (doc.getTextWidth(d.aluno.nome) > 220 && fs > 16) { fs -= 1; doc.setFontSize(fs); }
    doc.setTextColor(...PET); doc.text(d.aluno.nome, W / 2, y + 42, { align: 'center' });
    doc.setDrawColor(...OURO); doc.setLineWidth(0.6); doc.line(W / 2 - 92, y + 45.5, W / 2 + 92, y + 45.5);
    doc.setFont('times', 'normal'); doc.setFontSize(11.5); doc.setTextColor(...TXT); doc.text(f('matricula', { m: d.aluno.matricula }), W / 2, y + 53, { align: 'center' });
    doc.setFont('times', 'bold'); doc.setFontSize(15.5); doc.setTextColor(...PET); doc.text(d.curso.nome + ' — ' + d.curso.faixa, W / 2, y + 62, { align: 'center' });
    doc.setFont('times', 'normal'); doc.setFontSize(11); doc.setTextColor(...TXT);
    const par = doc.splitTextToSize(f('cumprindo', { h: num(ch.total), n: d.media, c: d.conceito }), 228);
    doc.text(par, W / 2, y + 70, { align: 'center', lineHeightFactor: 1.35 });
    // tabela
    y = y + 70 + par.length * 5.3 + 3;
    const cols = [72, 46, 58, 73], x0 = 24, heads = [f('periodo'), f('emissao'), f('modalidade'), f('local')];
    const vals = [data(d.inicio) + f('a') + data(d.conclusao), data(d.emitidoEm), f('ead'), local];
    let x = x0; doc.setFillColor(...PET); doc.rect(x0, y, cols.reduce((a, b) => a + b, 0), 7, 'F');
    doc.setFont('helvetica', 'bold'); doc.setFontSize(7.5); doc.setTextColor(255, 255, 255);
    heads.forEach((h, i) => { doc.text(h, x + cols[i] / 2, y + 4.7, { align: 'center' }); x += cols[i]; });
    x = x0; doc.setFont('helvetica', 'normal'); doc.setFontSize(8); doc.setTextColor(...TXT); doc.setDrawColor(205, 214, 220); doc.setLineWidth(0.25);
    const alt = vals.some((v, i) => doc.splitTextToSize(v, cols[i] - 4).length > 1) ? 10.5 : 7.5;
    vals.forEach((v, i) => { doc.rect(x, y + 7, cols[i], alt); const t = doc.splitTextToSize(v, cols[i] - 4).slice(0, 2); doc.text(t, x + cols[i] / 2, y + 7 + (t.length > 1 ? 4.3 : 4.9), { align: 'center', lineHeightFactor: 1.15 }); x += cols[i]; });
    // assinaturas, selo e autenticidade
    const ya = 178;
    doc.setDrawColor(...PET); doc.setLineWidth(0.5);
    const dir = d.escola.direcao[0] || d.escola.nome;
    doc.line(24, ya, 92, ya); doc.setFont('helvetica', 'bold'); doc.setFontSize(8.5); doc.setTextColor(...PET); doc.text(dir, 58, ya + 4.5, { align: 'center', maxWidth: 70 });
    doc.setFont('helvetica', 'normal'); doc.setFontSize(7.3); doc.setTextColor(...TXT); doc.text(f('direcao', { e: d.escola.nome }), 58, ya + 8.5, { align: 'center', maxWidth: 72 });
    const prof = d.turma.professores[0];
    doc.line(100, ya, 168, ya); doc.setFont('helvetica', 'bold'); doc.setFontSize(8.5); doc.setTextColor(...PET);
    doc.text(prof || d.escola.nome, 134, ya + 4.5, { align: 'center', maxWidth: 70 });
    doc.setFont('helvetica', 'normal'); doc.setFontSize(7.3); doc.setTextColor(...TXT); doc.text(prof ? f('professor', { t: d.turma.nome }) : f('coord'), 134, ya + 8.5, { align: 'center', maxWidth: 72 });
    selo(doc, 186, ya - 3, d.conceito, d.escola.nome);
    doc.setDrawColor(...OURO); doc.setLineWidth(0.35); doc.setFillColor(255, 255, 255); doc.rect(204, ya - 20, 69, 31, 'FD');
    qr(doc, url, 206.5, ya - 17.5, 25);
    doc.setFont('helvetica', 'bold'); doc.setFontSize(7.2); doc.setTextColor(...PET); doc.text(f('autentic'), 235, ya - 14.5);
    doc.setFont('helvetica', 'normal'); doc.setFontSize(6.6); doc.setTextColor(...TXT); doc.text(f('verifique'), 235, ya - 9.5);
    doc.setFont('helvetica', 'bold'); doc.setFontSize(6.2); doc.text(doc.splitTextToSize(url.replace(/^https?:\/\//, ''), 36), 235, ya - 5.5);
    doc.setFont('helvetica', 'normal'); doc.setFontSize(6.6); doc.text(f('registro') + ': ' + d.registro.numero, 235, ya + 5.5);
    rodape(doc, W, H, f('rodape1', { e: d.escola.nome }), '1 / 2');

    /* ================= VERSO ================= */
    doc.addPage('a4', 'landscape');
    moldura(doc, W, H); marcaDagua(doc, logoEsc, W, H);
    cabecalho(doc, W, logoEsc, nomeEsc, f('verso'), f('regDoc'), d.codigo);
    y = 51;
    const secao = (t, yy) => { doc.setFont('helvetica', 'bold'); doc.setFontSize(9); doc.setTextColor(...PET); doc.setCharSpace(0.4); doc.text(t, 24, yy); doc.setCharSpace(0); doc.setDrawColor(...OURO); doc.setLineWidth(0.4); doc.line(24, yy + 1.6, W - 24, yy + 1.6); };
    secao(f('s1'), y);
    const cw = [40, 125, 32, 52], tx0 = 24; y += 4;
    x = tx0; doc.setFillColor(...PET); doc.rect(tx0, y, 249, 6.5, 'F'); doc.setFont('helvetica', 'bold'); doc.setFontSize(7.3); doc.setTextColor(255, 255, 255);
    [f('cUnid'), f('cDesc'), f('cCh'), f('cSit')].forEach((h, i) => { doc.text(h, i === 0 || i === 1 ? x + 2.5 : x + cw[i] / 2, y + 4.4, { align: i < 2 ? 'left' : 'center' }); x += cw[i]; });
    y += 6.5;
    const linha = (cel, negrito) => {
      x = tx0; doc.setDrawColor(205, 214, 220); doc.setLineWidth(0.25);
      cel.forEach((v, i) => { doc.rect(x, y, cw[i], 5.8); doc.setFont('helvetica', (negrito || i === 0) ? 'bold' : 'normal'); doc.setFontSize(7.2); doc.setTextColor(...(i === 0 ? PET : TXT)); const t = doc.splitTextToSize(String(v), cw[i] - 4)[0]; doc.text(t, i < 2 ? x + 2.5 : x + cw[i] / 2, y + 3.9, { align: i < 2 ? 'left' : 'center' }); x += cw[i]; });
      y += 5.8;
    };
    d.aulas.forEach((a, i) => {
      const l = mod && mod.lessons[i];
      linha([f('aula') + ' ' + (i + 1), l ? l.title : a.aula, num(ch.aulas[i] || 0) + ' h', (a.melhor != null && a.melhor >= d.minima ? f('aprovado') : '—') + ' · ' + (a.melhor != null ? a.melhor + '%' : '—') + ' · ' + f('tent', { n: a.tentativas })]);
    });
    linha([f('prova'), f('provaDesc'), num(ch.prova) + ' h', f('aprovado') + ' · ' + (d.prova.melhor != null ? d.prova.melhor + '%' : '—') + ' · ' + f('tent', { n: d.prova.tentativas })]);
    x = tx0; doc.setFillColor(238, 243, 246); doc.rect(tx0, y, 249, 7, 'F'); doc.setDrawColor(...PET); doc.setLineWidth(0.5); doc.line(tx0, y, tx0 + 249, y);
    doc.setFont('helvetica', 'bold'); doc.setFontSize(7.8); doc.setTextColor(...PET);
    doc.text(f('total', { c: d.curso.nome, f: d.curso.faixa }), tx0 + 2.5, y + 4.7);
    doc.text(num(ch.total) + ' h', tx0 + cw[0] + cw[1] + cw[2] / 2, y + 4.7, { align: 'center' });
    doc.text(f('aprovado') + ' · ' + d.media + '% · ' + d.conceito, tx0 + cw[0] + cw[1] + cw[2] + cw[3] / 2, y + 4.7, { align: 'center' });
    y += 12;
    // 2. detalhes
    secao(f('s2'), y); y += 5.5;
    const bloco = (rot, texto, larg) => { doc.setFont('helvetica', 'bold'); doc.setFontSize(7.6); doc.setTextColor(...PET); doc.text(rot, 27, y + 3); const wr = doc.getTextWidth(rot) + 1.5; doc.setFont('helvetica', 'normal'); doc.setTextColor(...TXT); const ls = doc.splitTextToSize(texto, (larg || 243) - wr); doc.text(ls[0], 27 + wr, y + 3); if (ls.length > 1) doc.text(doc.splitTextToSize(ls.slice(1).join(' '), (larg || 243)), 27, y + 6.6, { lineHeightFactor: 1.3 }); y += 1.4 + Math.max(1, ls.length) * 3.5; };
    const yBarra = y;
    const compet = mod ? mod.title + ': ' + mod.lessons.map((l) => l.title).join('; ') + '.' : d.curso.nome;
    bloco(f('compet'), compet); bloco(f('criterios'), f('critTx', { m: d.minima, p: d.pesoProva })); bloco(f('metodo'), f('metodoTx'));
    doc.setFillColor(...OURO); doc.rect(24, yBarra, 0.9, y - yBarra, 'F');
    y += 4;
    // 3. destaques (coluna esquerda) e 4. instituição (coluna direita)
    const yTop = y; const colW = 120;
    secaoCol(doc, f('s3'), 24, y, colW);
    let yl = y + 6.5;
    const nome1 = d.aluno.nome.split(' ')[0];
    const elogio = d.conceito === 'A' ? 'elogioA' : d.conceito === 'B' ? 'elogioB' : 'elogioC';
    const dest = [f(elogio, { n: nome1 }), f('dPrimeira', { a: d.destaques.deprimeira, t: d.destaques.avaliacoes })];
    if (d.destaques.tentativas > d.destaques.avaliacoes) dest.push(f('dPersist'));
    if (d.destaques.canais.length) dest.push(f('dCanais', { c: d.destaques.canais.map((c) => X(T.canal[c] || [c])).join(', ') }));
    if (d.destaques.diasEstudo) dest.push(f('dDias', { d: d.destaques.diasEstudo }));
    if (d.destaques.notaMaxima) dest.push(f('dMax'));
    const med = (d.destaques.medalhas || []).filter((m) => T.medalha[m]).map((m) => X(T.medalha[m]));
    if (med.length) dest.push(f('dMedalhas', { m: med.join(', ') }));
    doc.setFontSize(7.3);
    dest.forEach((t, i) => { doc.setFont('helvetica', i === 0 ? 'bold' : 'normal'); doc.setTextColor(...(i === 0 ? PET : TXT)); doc.setFillColor(...OURO); doc.circle(26.2, yl - 1, 0.7, 'F'); const ls = doc.splitTextToSize(t, colW - 6); doc.text(ls, 28.5, yl, { lineHeightFactor: 1.2 }); yl += ls.length * 3.1 + 0.9; });
    const xr = 24 + colW + 9, wr2 = 249 - colW - 9;
    secaoCol(doc, f('s4'), xr, yTop, wr2);
    let yr = yTop + 6.5;
    if (logoEsc) { const h = 12, w = Math.min(32, h * logoEsc.w / logoEsc.h); doc.addImage(logoEsc.url, 'PNG', xr, yr - 2.5, w, w * logoEsc.h / logoEsc.w); }
    const ox = logoEsc ? xr + 35 : xr, ow = logoEsc ? wr2 - 35 : wr2;
    const instT = [f('inst', { e: d.escola.nome, c: d.escola.cidade ? ' (' + d.escola.cidade + (d.escola.estado ? '/' + d.escola.estado : '') + ')' : '' })];
    if (d.escola.parceiraDesde) instT.push(f('parceira', { d: new Date(d.escola.parceiraDesde).toLocaleDateString(LOC, { month: 'long', year: 'numeric' }) }));
    instT.push(f('turma', { t: d.turma.nome }));
    if (d.escola.direcao.length) instT.push(f('dirTx', { n: d.escola.direcao.join(', ') }));
    if (d.turma.professores.length) instT.push(f('profTx', { n: d.turma.professores.join(', ') }));
    doc.setFont('helvetica', 'normal'); doc.setFontSize(7.5); doc.setTextColor(...TXT);
    instT.forEach((t, i) => { const ls = doc.splitTextToSize(t, (i === 0 ? ow : wr2) - 1); doc.text(ls, i === 0 ? ox : xr, yr, { lineHeightFactor: 1.25 }); yr += ls.length * 3.3 + 1.2; if (i === 0 && logoEsc) yr = Math.max(yr, yTop + 6.5 + 12); });
    // registro de emissão
    const yb = Math.min(176, Math.max(168, Math.max(yl, yr) + 1));
    doc.setDrawColor(...OURO); doc.setLineWidth(0.35); doc.setFillColor(255, 255, 255); doc.rect(24, yb, 249, 18.5, 'FD');
    doc.setFont('helvetica', 'bold'); doc.setFontSize(7.8); doc.setTextColor(...PET); doc.text(f('regEm'), 28, yb + 5);
    doc.setFont('helvetica', 'normal'); doc.setFontSize(7.6); doc.setTextColor(...TXT);
    doc.text(f('livro') + ': ' + d.registro.livro + '   |   ' + f('folha') + ': ' + d.registro.folha + '   |   ' + f('registro') + ': ' + d.registro.numero + '   |   ' + f('codigo') + ': ' + d.codigo, 28, yb + 10);
    doc.text(f('emitidoEm', { e: d.escola.nome, d: data(d.emitidoEm) }), 28, yb + 14.5);
    qr(doc, url, 254, yb + 1.5, 16);
    doc.setFont('helvetica', 'normal'); doc.setFontSize(6.8); doc.text(f('validacao'), 250, yb + 7, { align: 'right' });
    doc.setFont('helvetica', 'bold'); doc.setFontSize(6.4); doc.text(url.replace(/^https?:\/\//, ''), 250, yb + 11, { align: 'right' });
    rodape(doc, W, H, f('rodape2', { e: d.escola.nome }), '2 / 2');

    const arq = ('certificado-' + d.curso.nome + '-' + d.aluno.nome).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    doc.save(arq + '.pdf');
    return doc;
  }
  function secaoCol(doc, t, x, y, w) { doc.setFont('helvetica', 'bold'); doc.setFontSize(9); doc.setTextColor(...PET); doc.setCharSpace(0.4); doc.text(t, x, y); doc.setCharSpace(0); doc.setDrawColor(...OURO); doc.setLineWidth(0.4); doc.line(x, y + 1.6, x + w, y + 1.6); }

  async function baixar(caminho) {
    try { const r = await apiFetch(caminho); await gerar(r.certificado); }
    catch (err) { showToast('⚠️ ' + ((err && err.message) || 'PDF')); }
  }
  window.EA_CERT = {
    gerar,
    aluno: (m) => baixar('/students/certificado/' + m),
    escola: (turmaId, alunoId, m) => baixar('/classes/' + turmaId + '/students/' + alunoId + '/certificado/' + m),
  };
})();
