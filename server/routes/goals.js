const express = require('express');
const { db, newId: makeId, toNumber } = require('../db');

const router = express.Router();
const newId = () => makeId('g');

router.get('/', (req, res) => {
  const rows = db.prepare('SELECT * FROM goals WHERE user_id = ?').all(req.session.userId);
  res.json(rows.map(r => ({ id: r.id, name: r.name, target: r.target, current: r.current, deadline: r.deadline, priority: r.priority })));
});

router.post('/', (req, res) => {
  const { deadline, priority } = req.body || {};
  const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
  const target = toNumber(req.body?.target);
  const current = toNumber(req.body?.current) || 0;
  if (!name || !target || target <= 0) return res.status(400).json({ error: 'Goal name and a positive target amount are required.' });
  if (current < 0) return res.status(400).json({ error: 'Current savings cannot be negative.' });
  const id = newId();
  db.prepare('INSERT INTO goals (id, user_id, name, target, current, deadline, priority) VALUES (?, ?, ?, ?, ?, ?, ?)')
    .run(id, req.session.userId, name, target, current, deadline || null, priority || 'medium');
  res.status(201).json({ id, name, target, current, deadline: deadline || null, priority: priority || 'medium' });
});

router.put('/:id', (req, res) => {
  const existing = db.prepare('SELECT * FROM goals WHERE id = ? AND user_id = ?').get(req.params.id, req.session.userId);
  if (!existing) return res.status(404).json({ error: 'Goal not found.' });
  const { name, deadline, priority } = req.body || {};
  const target = req.body?.target !== undefined ? toNumber(req.body.target) : undefined;
  const current = req.body?.current !== undefined ? toNumber(req.body.current) : undefined;
  if (target !== undefined && (target === null || target <= 0)) return res.status(400).json({ error: 'Target must be a positive amount.' });
  if (current !== undefined && (current === null || current < 0)) return res.status(400).json({ error: 'Current savings must be zero or more.' });
  db.prepare('UPDATE goals SET name=?, target=?, current=?, deadline=?, priority=? WHERE id=? AND user_id=?')
    .run(
      name ?? existing.name, target ?? existing.target, current ?? existing.current,
      deadline !== undefined ? deadline : existing.deadline, priority ?? existing.priority,
      req.params.id, req.session.userId
    );
  res.json({ ok: true });
});

router.delete('/:id', (req, res) => {
  db.prepare('DELETE FROM goals WHERE id = ? AND user_id = ?').run(req.params.id, req.session.userId);
  res.json({ ok: true });
});

module.exports = router;
