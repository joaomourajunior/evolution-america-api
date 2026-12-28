// tlt-audio.js — gravações de voz do dono para as estações do TLT Fácil.
// O áudio fica em arquivo (DATA_DIR/audios), não dentro do banco: o banco continua leve.
'use strict';
const express = require('express');
const fs = require('fs');
const path = require('path');
const { getDb, DATA_DIR } = require('./db');
const { requireOwner } = require('./owner');

const PASTA = path.join(DATA_DIR, 'audios');
const TIPOS = { 'audio/webm': 'webm', 'audio/ogg': 'ogg', 'audio/mp4': 'm4a', 'audio/mpeg': 'mp3', 'audio/aac': 'aac', 'audio/x-m4a': 'm4a' };
const chaveOk = (t, e, l) => ['dono', 'master', 'equipe', 'aula'].includes(t) && /^[a-z0-9-]{2,40}$/.test(e) && ['pt-BR', 'en', 'es'].includes(l);
const arquivo = (t, e, l, ext) => path.join(PASTA, `${t}__${e}__${l}.${ext}`);

const publico = express.Router();
// GET /api/tlt-audio — quais estações têm a voz gravada (lista pública, sem dados pessoais)
publico.get('/', async (req, res) => {
  const db = await getDb();
  const idx = db.data.tltAudio || {};
  res.json({ audios: Object.fromEntries(Object.entries(idx).map(([k, v]) => [k, v.v])) });
});
// GET /api/tlt-audio/:trilha/:estacao/:lang — toca a gravação
publico.get('/:t/:e/:l', async (req, res) => {
  const { t, e, l } = req.params;
  if (!chaveOk(t, e, l)) return res.status(404).json({ error: 'Endereço não encontrado' });
  const db = await getDb();
  const reg = (db.data.tltAudio || {})[`${t}/${e}/${l}`];
  if (!reg || !fs.existsSync(arquivo(t, e, l, reg.ext))) return res.status(404).json({ error: 'Endereço não encontrado' });
  res.set('Cache-Control', 'public, max-age=604800, immutable');
  res.type(reg.mime);
  res.sendFile(arquivo(t, e, l, reg.ext));
});

const dono = express.Router();
// PUT /api/owner/tlt-audio/:trilha/:estacao/:lang { audio: dataUrl } — só o dono grava
dono.put('/:t/:e/:l', express.json({ limit: '10mb' }), requireOwner, async (req, res) => {
  const { t, e, l } = req.params;
  if (!chaveOk(t, e, l)) return res.status(400).json({ error: 'Dados inválidos' });
  const m = /^data:(audio\/[a-z0-9.+-]+)(?:;[^,]*)?;base64,([A-Za-z0-9+/=]+)$/.exec((req.body || {}).audio || '');
  const mime = m && m[1].toLowerCase();
  if (!m || !TIPOS[mime]) return res.status(400).json({ error: 'Dados inválidos' });
  const buf = Buffer.from(m[2], 'base64');
  if (buf.length > (t === 'aula' ? 7 : 3) * 1024 * 1024) return res.status(413).json({ error: t === 'aula' ? 'Gravação muito longa. Grave até 10 minutos.' : 'Gravação muito longa. Grave até 3 minutos.' });
  fs.mkdirSync(PASTA, { recursive: true });
  const db = req.db;
  db.data.tltAudio = db.data.tltAudio || {};
  const k = `${t}/${e}/${l}`, ant = db.data.tltAudio[k];
  if (ant && ant.ext !== TIPOS[mime]) { try { fs.unlinkSync(arquivo(t, e, l, ant.ext)); } catch (_) {} }
  fs.writeFileSync(arquivo(t, e, l, TIPOS[mime]), buf);
  db.data.tltAudio[k] = { ext: TIPOS[mime], mime, v: ((ant && ant.v) || 0) + 1, em: new Date().toISOString(), bytes: buf.length };
  await db.write();
  res.json({ ok: true, v: db.data.tltAudio[k].v });
});
// DELETE /api/owner/tlt-audio/:trilha/:estacao/:lang — volta para a voz automática
dono.delete('/:t/:e/:l', requireOwner, async (req, res) => {
  const { t, e, l } = req.params;
  if (!chaveOk(t, e, l)) return res.status(400).json({ error: 'Dados inválidos' });
  const db = req.db, k = `${t}/${e}/${l}`, reg = (db.data.tltAudio || {})[k];
  if (reg) { try { fs.unlinkSync(arquivo(t, e, l, reg.ext)); } catch (_) {} delete db.data.tltAudio[k]; await db.write(); }
  res.json({ ok: true });
});

module.exports = { publico, dono };
