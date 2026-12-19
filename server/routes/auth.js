const express = require('express');
const bcrypt = require('bcryptjs');
const { db, seedDefaultsForUser } = require('../db');

const router = express.Router();

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Simple in-memory brute-force protection: at most MAX_ATTEMPTS failed logins per
// IP + email in WINDOW_MS. Enough for a small family deployment without adding
// another dependency.
const WINDOW_MS = 15 * 60 * 1000;
const MAX_ATTEMPTS = 10;
const failures = new Map();

function attemptKey(req, email) { return `${req.ip}|${email}`; }
function isLockedOut(key) {
  const entry = failures.get(key);
  if (!entry) return false;
  if (Date.now() - entry.first > WINDOW_MS) { failures.delete(key); return false; }
  return entry.count >= MAX_ATTEMPTS;
}
function recordFailure(key) {
  const entry = failures.get(key);
  if (!entry || Date.now() - entry.first > WINDOW_MS) failures.set(key, { first: Date.now(), count: 1 });
  else entry.count++;
}
setInterval(() => {
  const now = Date.now();
  for (const [k, v] of failures) if (now - v.first > WINDOW_MS) failures.delete(k);
}, WINDOW_MS).unref();

// Start a fresh session ID on sign-in so a session ID obtained before login
// (session fixation) can't be reused to hijack the account.
function signIn(req, userId, cb) {
  req.session.regenerate((err) => {
    if (err) return cb(err);
    req.session.userId = userId;
    req.session.save(cb);
  });
}

router.post('/signup', async (req, res, next) => {
  try {
    const { name, email, password } = req.body || {};
    if (typeof name !== 'string' || typeof email !== 'string' || typeof password !== 'string'
      || !name.trim() || !email.trim() || !password) {
      return res.status(400).json({ error: 'Name, email and password are required.' });
    }
    const cleanEmail = email.toLowerCase().trim();
    const cleanName = name.trim().slice(0, 100);
    if (!EMAIL_RE.test(cleanEmail)) {
      return res.status(400).json({ error: 'Please enter a valid email address.' });
    }
    if (password.length < 8) {
      return res.status(400).json({ error: 'Password must be at least 8 characters.' });
    }
    if (password.length > 200) {
      return res.status(400).json({ error: 'Password is too long.' });
    }
    const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(cleanEmail);
    if (existing) {
      return res.status(409).json({ error: 'An account with this email already exists.' });
    }
    const hash = await bcrypt.hash(password, 10);
    const create = db.transaction(() => {
      const info = db.prepare('INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)')
        .run(cleanName, cleanEmail, hash);
      seedDefaultsForUser(info.lastInsertRowid);
      return Number(info.lastInsertRowid);
    });
    const userId = create();
    signIn(req, userId, (err) => {
      if (err) return next(err);
      res.json({ id: userId, name: cleanName, email: cleanEmail });
    });
  } catch (e) { next(e); }
});

router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body || {};
    if (typeof email !== 'string' || typeof password !== 'string' || !email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }
    const cleanEmail = email.toLowerCase().trim();
    const key = attemptKey(req, cleanEmail);
    if (isLockedOut(key)) {
      return res.status(429).json({ error: 'Too many failed attempts. Please wait 15 minutes and try again.' });
    }
    const user = db.prepare('SELECT * FROM users WHERE email = ?').get(cleanEmail);
    const ok = user ? await bcrypt.compare(password, user.password_hash) : false;
    if (!ok) {
      recordFailure(key);
      return res.status(401).json({ error: 'Incorrect email or password.' });
    }
    failures.delete(key);
    signIn(req, user.id, (err) => {
      if (err) return next(err);
      res.json({ id: user.id, name: user.name, email: user.email });
    });
  } catch (e) { next(e); }
});

router.post('/logout', (req, res) => {
  req.session.destroy(() => {
    res.clearCookie('connect.sid');
    res.json({ ok: true });
  });
});

router.get('/me', (req, res) => {
  if (!req.session || !req.session.userId) return res.status(401).json({ error: 'Not signed in.' });
  const user = db.prepare('SELECT id, name, email FROM users WHERE id = ?').get(req.session.userId);
  if (!user) return res.status(401).json({ error: 'Not signed in.' });
  res.json(user);
});

module.exports = router;
