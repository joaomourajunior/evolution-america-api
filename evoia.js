const express = require('express');
const { requireSchoolAuth, requirePermission } = require('./auth-middleware');
const { answerFromFAQ } = require('./evoia-knowledge');

const router = express.Router();
router.use(requireSchoolAuth);
router.use(requirePermission('evoia'));

// POST /api/evoia/chat { message }
router.post('/chat', async (req, res) => {
  const message = String((req.body && req.body.message) || '').slice(0, 2000);
  const reply = answerFromFAQ(message, req.lang);
  res.json({ reply, source: 'local' });
});

module.exports = router;
