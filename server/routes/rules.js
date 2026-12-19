const express = require('express');
const { db, newId: makeId, toNumber } = require('../db');

const router = express.Router();

const newId = () => makeId('r');

router.get('/', (req, res) => {
  const rows = db.prepare('SELECT * FROM rules WHERE user_id = ? ORDER BY priority DESC').all(req.session.userId);
  res.json(rows.map(r => ({ id: r.id, pattern: r.pattern, category: r.category, priority: r.priority, enabled: !!r.enabled })));
});

router.post('/', (req, res) => {
  const { pattern, category } = req.body || {};
  const priority = Math.round(toNumber(req.body?.priority) || 3);
  const id = newId();
  db.prepare('INSERT INTO rules (id, user_id, pattern, category, priority, enabled) VALUES (?, ?, ?, ?, ?, 1)')
    .run(id, req.session.userId, String(pattern || ''), String(category || 'Other'), priority);
  res.status(201).json({ id, pattern: String(pattern || ''), category: String(category || 'Other'), priority, enabled: true });
});

router.put('/:id', (req, res) => {
  const existing = db.prepare('SELECT * FROM rules WHERE id = ? AND user_id = ?').get(req.params.id, req.session.userId);
  if (!existing) return res.status(404).json({ error: 'Rule not found.' });
  const { pattern, category, enabled } = req.body || {};
  const priority = req.body?.priority !== undefined ? Math.round(toNumber(req.body.priority) || 1) : undefined;
  db.prepare('UPDATE rules SET pattern=?, category=?, priority=?, enabled=? WHERE id=? AND user_id=?')
    .run(
      pattern ?? existing.pattern, category ?? existing.category,
      priority ?? existing.priority, (enabled ?? existing.enabled) ? 1 : 0,
      req.params.id, req.session.userId
    );
  res.json({ ok: true });
});

router.delete('/:id', (req, res) => {
  db.prepare('DELETE FROM rules WHERE id = ? AND user_id = ?').run(req.params.id, req.session.userId);
  res.json({ ok: true });
});

// Reset to the app's default rule set
router.post('/reset', (req, res) => {
  const { DEFAULT_RULES } = require('../defaultRules');
  const run = db.transaction(() => {
    db.prepare('DELETE FROM rules WHERE user_id = ?').run(req.session.userId);
    const insert = db.prepare('INSERT INTO rules (id, user_id, pattern, category, priority, enabled) VALUES (?, ?, ?, ?, ?, 1)');
    for (const r of DEFAULT_RULES) insert.run(newId(), req.session.userId, r.pattern, r.category, r.priority);
  });
  run();
  res.json({ ok: true });
});

module.exports = router;
