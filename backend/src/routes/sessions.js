const express = require('express');
const router = express.Router();
const { getDbSync } = require('../config/db');

router.get('/:id', (req, res) => {
  try {
    const db = getDbSync();
    const session = db.prepare('SELECT * FROM rooms WHERE id = ?').get(req.params.id);
    if (!session) return res.status(404).json({ error: 'Session not found' });

    const participants = db.prepare('SELECT * FROM participants WHERE room_id = ?').all(req.params.id);
    const recordings = db.prepare('SELECT * FROM recordings WHERE room_id = ?').all(req.params.id);
    const reactions = db.prepare('SELECT * FROM emoji_reactions WHERE room_id = ? ORDER BY timestamp ASC').all(req.params.id);
    const messages = db.prepare('SELECT * FROM messages WHERE room_id = ? ORDER BY timestamp ASC').all(req.params.id);

    res.json({ session, participants, recordings, reactions, messages });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/', (req, res) => {
  try {
    const db = getDbSync();
    const sessions = db.prepare('SELECT * FROM rooms ORDER BY created_at DESC LIMIT 50').all();
    res.json(sessions);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
