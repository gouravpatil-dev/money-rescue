require('dotenv').config();
const path = require('path');
const fs = require('fs');
const express = require('express');
const cors = require('cors');
const session = require('express-session');
const SqliteStore = require('./sessionStore')(session);

const { requireAuth } = require('./middleware/auth');

const PORT = process.env.PORT || 4000;
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || 'http://localhost:5173';
const IS_PRODUCTION = process.env.NODE_ENV === 'production';
const DATA_DIR = process.env.DATA_DIR || __dirname;

// Never run a real deployment with the public, well-known fallback secret: anyone who
// knows it could forge a session cookie and sign in as any user.
if (IS_PRODUCTION && !process.env.SESSION_SECRET) {
  console.error('SESSION_SECRET must be set when NODE_ENV=production. Refusing to start.');
  process.exit(1);
}
const SESSION_SECRET = process.env.SESSION_SECRET || 'dev-secret-change-me';

// "none" is only needed when the React app and the API live on different sites
// (e.g. app on Vercel, API on Render). Set COOKIE_SAMESITE=lax when they share a domain.
const COOKIE_SAMESITE = process.env.COOKIE_SAMESITE || (IS_PRODUCTION ? 'none' : 'lax');

fs.mkdirSync(DATA_DIR, { recursive: true });

const app = express();
app.set('trust proxy', 1);
app.disable('x-powered-by');
// Large enough for a full JSON backup restore of several years of transactions.
app.use(express.json({ limit: '25mb' }));
app.use(cors({ origin: CLIENT_ORIGIN, credentials: true }));
app.use(session({
  store: new SqliteStore({ dir: DATA_DIR }),
  secret: SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    sameSite: COOKIE_SAMESITE,
    secure: IS_PRODUCTION,
    maxAge: 1000 * 60 * 60 * 24 * 30,
  },
}));

// CSRF protection. Session cookies are sent cross-site (SameSite=None in production),
// so a malicious page could otherwise submit a plain HTML form to e.g.
// POST /api/backup/reset and wipe the account. Browsers only let another site send
// `Content-Type: application/json` after a CORS preflight, which our CORS policy
// rejects for unknown origins, so requiring JSON on every state-changing request
// blocks those forged requests.
app.use('/api', (req, res, next) => {
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return next();
  const type = String(req.headers['content-type'] || '').toLowerCase();
  if (!type.startsWith('application/json')) {
    return res.status(415).json({ error: 'Requests must be sent as JSON.' });
  }
  next();
});

app.use('/api/auth', require('./routes/auth'));
app.use('/api/transactions', requireAuth, require('./routes/transactions'));
app.use('/api/imports', requireAuth, require('./routes/imports'));
app.use('/api/rules', requireAuth, require('./routes/rules'));
app.use('/api/categories', requireAuth, require('./routes/categories'));
app.use('/api/budgets', requireAuth, require('./routes/budgets'));
app.use('/api/goals', requireAuth, require('./routes/goals'));
app.use('/api/networth', requireAuth, require('./routes/networth'));
app.use('/api/settings', requireAuth, require('./routes/settings'));
app.use('/api/backup', requireAuth, require('./routes/backup'));

app.get('/api/health', (req, res) => res.json({ ok: true }));
app.use('/api', (req, res) => res.status(404).json({ error: 'Not found' }));

const clientDist = path.join(__dirname, '..', 'client', 'dist');
if (fs.existsSync(clientDist)) {
  app.use(express.static(clientDist));
  app.get('*', (req, res) => res.sendFile(path.join(clientDist, 'index.html')));
}

// Always answer with JSON, and never leak stack traces to the browser.
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  if (err.type === 'entity.too.large') {
    return res.status(413).json({ error: 'That upload is too large.' });
  }
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'The request body is not valid JSON.' });
  }
  console.error(err);
  res.status(500).json({ error: 'Something went wrong on the server.' });
});

app.listen(PORT, () => {
  console.log(`Money Rescue API listening on port ${PORT}`);
});
