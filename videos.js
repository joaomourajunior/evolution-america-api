// videos.js — vídeo de cada aula (YouTube ou Vimeo), por idioma. O dono escolhe; todos assistem.
'use strict';
const express = require('express');
const { getDb } = require('./db');
const { requireOwner } = require('./owner');

const AULA = /^m[1-6]-l[1-9](@(facil|dificil))?$/; // @facil / @dificil = vídeo do nível (sem sufixo = intermediário)
const LANGS = ['pt-BR', 'en', 'es'];
// aceita os formatos comuns de link e guarda só o essencial
function lerLink(url) {
  const u = String(url || '').trim();
  let m = u.match(/^(?:https?:\/\/)?(?:www\.|m\.)?(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/)|youtu\.be\/|youtube-nocookie\.com\/embed\/)([A-Za-z0-9_-]{11})/);
  if (m) { const t = u.match(/[?&](?:t|start)=(\d+)/); return { tipo: 'youtube', id: m[1], inicio: t ? Number(t[1]) : 0 }; }
  m = u.match(/^(?:https?:\/\/)?(?:www\.|player\.)?vimeo\.com\/(?:video\/)?(\d{6,12})/);
  if (m) return { tipo: 'vimeo', id: m[1], inicio: 0 };
  return null;
}

const publico = express.Router();
publico.get('/', async (req, res) => { const db = await getDb(); res.json({ videos: db.data.videos || {} }); });

const dono = express.Router();
// PUT /api/owner/videos/:aula { lang, url, titulo } — url vazia tira o vídeo daquele idioma
dono.put('/:aula', requireOwner, async (req, res) => {
  const { aula } = req.params; const b = req.body || {};
  if (!AULA.test(aula) || !LANGS.includes(b.lang)) return res.status(400).json({ error: 'Dados inválidos' });
  const db = req.db; db.data.videos = db.data.videos || {};
  const reg = db.data.videos[aula] || {};
  if (!b.url) delete reg[b.lang];
  else if (b.url === 'nenhum') reg[b.lang] = { tipo: 'nenhum', em: new Date().toISOString() }; // esconde a sugestão automática
  else {
    const v = lerLink(b.url);
    if (!v) return res.status(400).json({ error: 'Link de vídeo inválido. Use um link do YouTube ou do Vimeo.' });
    reg[b.lang] = { ...v, titulo: String(b.titulo || '').slice(0, 160), em: new Date().toISOString() };
  }
  if (Object.keys(reg).length) db.data.videos[aula] = reg; else delete db.data.videos[aula];
  await db.write();
  res.json({ video: reg });
});

module.exports = { publico, dono, lerLink };
