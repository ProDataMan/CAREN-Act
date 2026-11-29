// Federal CAREN Act server: serves the static site and a small API backed by Azure SQL.
const express = require('express');
const crypto = require('crypto');
const path = require('path');
const fs = require('fs');
const { sql, getPool, configured } = require('./db');

const app = express();
const PORT = parseInt(process.env.PORT || '8080', 10);
const ROOT = process.env.SITE_ROOT || path.join(__dirname, '..', '..');
const PUBLIC_BASE_URL = (process.env.PUBLIC_BASE_URL || '').replace(/\/$/, '');
const ADMIN_EMAILS = (process.env.ADMIN_EMAILS || '').toLowerCase().split(',').map(s => s.trim()).filter(Boolean);
const CORS_ORIGINS = (process.env.CORS_ORIGINS || 'https://prodataman.github.io').split(',').map(s => s.trim()).filter(Boolean);
const SESSION_DAYS = 30;
const STATES = new Set('AL AK AZ AR CA CO CT DE DC FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND OH OK OR PA RI SC SD TN TX UT VT VA WA WV WI WY'.split(' '));
const ROLES = new Set(['law-verifier', 'case-verifier', 'cdc-exporter', 'local-deliverer', 'legal-reviewer', 'researcher', 'history-reviewer']);

app.disable('x-powered-by');
app.set('trust proxy', true);
app.use(express.json({ limit: '32kb' }));

// ---------------------------------------------------------------- helpers
function cookies(req) {
  const out = {};
  (req.headers.cookie || '').split(';').forEach(p => {
    const i = p.indexOf('=');
    if (i > 0) out[p.slice(0, i).trim()] = decodeURIComponent(p.slice(i + 1).trim());
  });
  return out;
}
function setCookie(res, name, value, maxAgeSec) {
  const parts = [`${name}=${encodeURIComponent(value)}`, 'Path=/', 'HttpOnly', 'SameSite=Lax', `Max-Age=${maxAgeSec}`];
  if (process.env.NODE_ENV === 'production') parts.push('Secure');
  res.append('Set-Cookie', parts.join('; '));
}
function baseUrl(req) { return PUBLIC_BASE_URL || `${req.protocol}://${req.get('host')}`; }
const str = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const isEmail = e => /^[^\s@]{1,64}@[^\s@]{1,255}\.[^\s@]{2,}$/.test(e);

// Simple per-IP rate limiter (per container instance)
const hits = new Map();
function rateLimit(max, windowMs) {
  return (req, res, next) => {
    const key = req.ip + req.path, now = Date.now();
    const arr = (hits.get(key) || []).filter(t => now - t < windowMs);
    if (arr.length >= max) return res.status(429).json({ error: 'Too many requests. Please try again later.' });
    arr.push(now); hits.set(key, arr); next();
  };
}
setInterval(() => { const now = Date.now(); for (const [k, v] of hits) if (!v.some(t => now - t < 3600e3)) hits.delete(k); }, 600e3).unref();

// CORS for the GitHub Pages copy of the site (public endpoints only, no cookies)
function cors(req, res, next) {
  const o = req.headers.origin;
  if (o && CORS_ORIGINS.includes(o)) {
    res.set('Access-Control-Allow-Origin', o);
    res.set('Vary', 'Origin');
    res.set('Access-Control-Allow-Methods', 'GET, POST, PATCH, DELETE, OPTIONS');
    res.set('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    res.set('Access-Control-Max-Age', '600');
  }
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  next();
}

// Session id comes from the first-party cookie (Azure-hosted pages) or an
// "Authorization: Bearer <id>" header (GitHub Pages, where cross-site cookies are blocked).
function sessionId(req) {
  const m = /^Bearer ([a-f0-9]{64})$/.exec(req.headers.authorization || '');
  return m ? m[1] : cookies(req).caren_sid;
}
// Where to send the browser after sign-in: a path on this site, or a page on an allowed origin (GitHub Pages).
function safeReturn(v) {
  const s = str(v, 500);
  if (s.startsWith('/') && !s.startsWith('//')) return s;
  try { const u = new URL(s); if (CORS_ORIGINS.includes(u.origin)) return u.origin + u.pathname + u.search; } catch (e) { /* not a URL */ }
  return '/website/volunteer.html';
}

async function currentUser(req) {
  const sid = sessionId(req);
  if (!sid || !/^[a-f0-9]{64}$/.test(sid) || !configured()) return null;
  const pool = await getPool();
  const r = await pool.request().input('id', sql.Char(64), sid)
    .query('SELECT u.id, u.email, u.name, u.picture, u.provider FROM dbo.sessions s JOIN dbo.users u ON u.id = s.user_id WHERE s.id = @id AND s.expires_at > SYSUTCDATETIME()');
  const u = r.recordset[0];
  if (!u) return null;
  u.isAdmin = !!u.email && ADMIN_EMAILS.includes(u.email.toLowerCase());
  return u;
}
function requireAdmin(req, res, next) {
  currentUser(req).then(u => {
    if (!u) return res.status(401).json({ error: 'Sign in required' });
    if (!u.isAdmin) return res.status(403).json({ error: 'Admins only' });
    req.user = u; next();
  }).catch(next);
}

// ---------------------------------------------------------------- OAuth (Google, Facebook)
const PROVIDERS = {
  google: {
    enabled: () => !!(process.env.GOOGLE_OAUTH_CLIENT_ID && process.env.GOOGLE_OAUTH_CLIENT_SECRET),
    authorize: (redirect, state) => 'https://accounts.google.com/o/oauth2/v2/auth?' + new URLSearchParams({
      client_id: process.env.GOOGLE_OAUTH_CLIENT_ID, redirect_uri: redirect, response_type: 'code',
      scope: 'openid email profile', state, prompt: 'select_account'
    }),
    async profile(code, redirect) {
      const t = await fetch('https://oauth2.googleapis.com/token', {
        method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({ code, client_id: process.env.GOOGLE_OAUTH_CLIENT_ID, client_secret: process.env.GOOGLE_OAUTH_CLIENT_SECRET, redirect_uri: redirect, grant_type: 'authorization_code' })
      }).then(r => r.json());
      if (!t.access_token) throw new Error('Google token exchange failed');
      const p = await fetch('https://openidconnect.googleapis.com/v1/userinfo', { headers: { Authorization: 'Bearer ' + t.access_token } }).then(r => r.json());
      if (!p.sub) throw new Error('Google profile lookup failed');
      return { id: p.sub, email: p.email_verified ? p.email : null, name: p.name, picture: p.picture };
    }
  },
  facebook: {
    enabled: () => !!(process.env.FACEBOOK_OAUTH_APP_ID && process.env.FACEBOOK_OAUTH_APP_SECRET),
    authorize: (redirect, state) => 'https://www.facebook.com/v19.0/dialog/oauth?' + new URLSearchParams({
      client_id: process.env.FACEBOOK_OAUTH_APP_ID, redirect_uri: redirect, state, scope: 'public_profile,email'
    }),
    async profile(code, redirect) {
      const t = await fetch('https://graph.facebook.com/v19.0/oauth/access_token?' + new URLSearchParams({
        client_id: process.env.FACEBOOK_OAUTH_APP_ID, client_secret: process.env.FACEBOOK_OAUTH_APP_SECRET, redirect_uri: redirect, code
      })).then(r => r.json());
      if (!t.access_token) throw new Error('Facebook token exchange failed');
      const p = await fetch('https://graph.facebook.com/me?' + new URLSearchParams({ fields: 'id,name,email,picture.type(large)', access_token: t.access_token })).then(r => r.json());
      if (!p.id) throw new Error('Facebook profile lookup failed');
      return { id: p.id, email: p.email || null, name: p.name, picture: p.picture && p.picture.data && p.picture.data.url };
    }
  }
};

app.get('/auth/:provider', (req, res) => {
  const p = PROVIDERS[req.params.provider];
  if (!p || !p.enabled()) return res.status(404).send('Sign-in with this provider is not configured.');
  const state = crypto.randomBytes(24).toString('hex');
  setCookie(res, 'caren_oauth', JSON.stringify({ state, next: safeReturn(req.query.next) }), 600);
  res.redirect(p.authorize(`${baseUrl(req)}/auth/${req.params.provider}/callback`, state));
});

app.get('/auth/:provider/callback', async (req, res, next) => {
  try {
    const p = PROVIDERS[req.params.provider];
    if (!p || !p.enabled()) return res.status(404).send('Not configured');
    let saved = {};
    try { saved = JSON.parse(cookies(req).caren_oauth || '{}'); } catch (e) { /* ignore */ }
    setCookie(res, 'caren_oauth', '', 0);
    if (!saved.state || saved.state !== req.query.state || !req.query.code) return res.status(400).send('Sign-in expired or was tampered with. Please try again.');
    const prof = await p.profile(String(req.query.code), `${baseUrl(req)}/auth/${req.params.provider}/callback`);
    const pool = await getPool();
    const u = await pool.request()
      .input('provider', sql.NVarChar(20), req.params.provider).input('pid', sql.NVarChar(200), String(prof.id))
      .input('email', sql.NVarChar(320), prof.email).input('name', sql.NVarChar(200), prof.name || null).input('pic', sql.NVarChar(1000), prof.picture || null)
      .query(`MERGE dbo.users WITH (HOLDLOCK) AS t USING (SELECT @provider AS provider, @pid AS provider_id) AS s
              ON t.provider = s.provider AND t.provider_id = s.provider_id
              WHEN MATCHED THEN UPDATE SET email = COALESCE(@email, t.email), name = COALESCE(@name, t.name), picture = @pic, last_login_at = SYSUTCDATETIME()
              WHEN NOT MATCHED THEN INSERT (provider, provider_id, email, name, picture) VALUES (@provider, @pid, @email, @name, @pic)
              OUTPUT inserted.id;`);
    const sid = crypto.randomBytes(32).toString('hex');
    await pool.request().input('id', sql.Char(64), sid).input('uid', sql.Int, u.recordset[0].id).input('days', sql.Int, SESSION_DAYS)
      .query('INSERT INTO dbo.sessions (id, user_id, expires_at) VALUES (@id, @uid, DATEADD(day, @days, SYSUTCDATETIME()))');
    setCookie(res, 'caren_sid', sid, SESSION_DAYS * 86400);
    const dest = safeReturn(saved.next);
    // Cross-site return (GitHub Pages): hand the session over in the URL fragment, which is never sent to any server.
    res.redirect(dest.startsWith('/') ? dest : dest + '#caren_token=' + sid);
  } catch (e) { next(e); }
});

app.options('/auth/logout', cors);
app.post('/auth/logout', cors, async (req, res, next) => {
  try {
    const sid = sessionId(req);
    if (sid && /^[a-f0-9]{64}$/.test(sid) && configured()) {
      const pool = await getPool();
      await pool.request().input('id', sql.Char(64), sid).query('DELETE FROM dbo.sessions WHERE id = @id');
    }
    setCookie(res, 'caren_sid', '', 0);
    res.json({ ok: true });
  } catch (e) { next(e); }
});

// ---------------------------------------------------------------- API
app.use('/api', cors);

app.get('/api/health', async (req, res) => {
  const out = { ok: true, db: configured() ? 'unknown' : 'not-configured', comments: configured(), publish: Boolean(process.env.GITHUB_TOKEN), auth: { google: PROVIDERS.google.enabled(), facebook: PROVIDERS.facebook.enabled() } };
  if (configured()) {
    try {
      const pool = await Promise.race([getPool(), new Promise((_, rej) => setTimeout(() => rej(new Error('waking')), 4000))]);
      await pool.request().query('SELECT 1 AS ok');
      out.db = 'ok';
    } catch (e) { out.db = e.message === 'waking' ? 'waking' : 'error'; }
  }
  res.json(out);
});

app.get('/api/me', async (req, res, next) => {
  try {
    const u = await currentUser(req);
    res.json(u ? { signedIn: true, name: u.name, email: u.email, picture: u.picture, provider: u.provider, isAdmin: u.isAdmin } : { signedIn: false });
  } catch (e) { next(e); }
});

app.get('/api/volunteers/coverage', async (req, res, next) => {
  try {
    const pool = await getPool();
    const r = await pool.request().query("SELECT state, COUNT(*) AS n FROM dbo.volunteers WHERE status <> 'withdrawn' GROUP BY state");
    res.set('Cache-Control', 'public, max-age=60');
    res.json(Object.fromEntries(r.recordset.map(x => [x.state, x.n])));
  } catch (e) { next(e); }
});

app.post('/api/volunteers', rateLimit(5, 3600e3), async (req, res, next) => {
  try {
    const b = req.body || {};
    if (b.website) return res.json({ ok: true }); // honeypot: bots fill hidden fields
    const user = await currentUser(req).catch(() => null);
    const v = {
      name: str(b.name, 200) || (user && user.name) || '',
      email: (str(b.email, 320) || (user && user.email) || '').toLowerCase(),
      phone: str(b.phone, 50) || null,
      state: str(b.state, 2).toUpperCase(),
      area: str(b.area, 200) || null,
      roles: (Array.isArray(b.roles) ? b.roles : []).filter(r => ROLES.has(r)),
      background: str(b.background, 100) || null,
      hours: str(b.hours, 50) || null,
      experience: str(b.experience, 2000) || null
    };
    const errors = [];
    if (!v.name) errors.push('Name is required.');
    if (!isEmail(v.email)) errors.push('A valid email is required.');
    if (!STATES.has(v.state)) errors.push('Choose a state.');
    if (!v.roles.length) errors.push('Choose at least one role.');
    if (b.agree !== true) errors.push('Please accept the verification commitments.');
    if (errors.length) return res.status(400).json({ error: errors.join(' ') });
    const pool = await getPool();
    await pool.request()
      .input('uid', sql.Int, user ? user.id : null).input('name', sql.NVarChar(200), v.name).input('email', sql.NVarChar(320), v.email)
      .input('phone', sql.NVarChar(50), v.phone).input('state', sql.Char(2), v.state).input('area', sql.NVarChar(200), v.area)
      .input('roles', sql.NVarChar(400), v.roles.join(',')).input('bg', sql.NVarChar(100), v.background).input('hours', sql.NVarChar(50), v.hours)
      .input('exp', sql.NVarChar(2000), v.experience).input('src', sql.NVarChar(40), req.headers.origin && CORS_ORIGINS.includes(req.headers.origin) ? 'github-pages' : 'web')
      .query(`INSERT INTO dbo.volunteers (user_id, name, email, phone, state, area, roles, background, hours, experience, source)
              VALUES (@uid, @name, @email, @phone, @state, @area, @roles, @bg, @hours, @exp, @src)`);
    res.status(201).json({ ok: true });
  } catch (e) { next(e); }
});

// ---------- Bill comments posted from the website (no GitHub account needed) ----------
// Saved in the database first. An editor publishes each one from admin.html, which creates a labeled GitHub
// issue in the same format the bill page builds, so the existing pipeline (display, accepted edits, gold
// stars) works unchanged. Publishing needs GITHUB_TOKEN: a fine-grained token with Issues read/write on this
// repository only.
const GH_REPO = process.env.GITHUB_REPO || 'ProDataMan/CAREN-Act';
const COMMENT_MARKER = '<!-- caren-bill-comment -->';
function readBillComment(b) {
  const title = String(b.title || '').trim();
  const body = String(b.body || '');
  const m = body.match(/```json\n(\{.*\})\n```/);
  let data = null;
  try { data = m && JSON.parse(m[1]); } catch (e) { data = null; }
  if (!/^\[Bill (comment|edit)\] .{1,180}$/.test(title) || !body.startsWith(COMMENT_MARKER) || body.length > 12000 ||
      !data || !/^[\w.-]{1,40}$/.test(String(data.para || '')) || !/^[a-z0-9]{6,40}$/i.test(String(data.token || ''))) return null;
  return { title, body, para: String(data.para), token: String(data.token) };
}
async function createIssue(title, body, labels) {
  const r = await fetch('https://api.github.com/repos/' + GH_REPO + '/issues', {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + process.env.GITHUB_TOKEN, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28', 'User-Agent': 'caren-act-server', 'Content-Type': 'application/json' },
    body: JSON.stringify({ title, body, labels })
  });
  if (!r.ok) { console.error('GitHub issue create failed', r.status, (await r.text()).slice(0, 300)); return null; }
  return r.json();
}
app.post('/api/comments', rateLimit(10, 3600e3), async (req, res, next) => {
  try {
    if (!configured()) return res.status(503).json({ error: 'Posting from the website is not set up yet.' });
    const b = req.body || {};
    if (b.website) return res.json({ ok: true, status: 'new' }); // honeypot
    const c = readBillComment(b);
    if (!c) return res.status(400).json({ error: 'That comment could not be read. Please reload the page and try again.' });
    const name = String(b.name || '').replace(/[<>@\[\]`*_#]/g, '').trim().slice(0, 60);
    const user = await currentUser(req).catch(() => null);
    const by = (user && user.name) || name || 'Anonymous';
    // Break @mentions so a comment can't notify arbitrary GitHub users once published.
    const body = c.body.replace(/@(?=[\w-])/g, '@​')
      .replace(COMMENT_MARKER + '\n', COMMENT_MARKER + '\n**Posted from the website by:** ' + by + (user ? ' (signed in)' : '') + '\n');
    const pool = await getPool();
    const r = await pool.request().input('uid', sql.Int, user ? user.id : null).input('para', sql.NVarChar(40), c.para).input('tok', sql.NVarChar(40), c.token)
      .input('ti', sql.NVarChar(200), c.title).input('bd', sql.NVarChar(sql.MAX), body).input('au', sql.NVarChar(80), by)
      .query('INSERT INTO dbo.bill_comments (user_id, para, token, title, body, author) OUTPUT inserted.id VALUES (@uid, @para, @tok, @ti, @bd, @au)');
    res.status(201).json({ ok: true, id: r.recordset[0].id, status: 'new', author: by });
  } catch (e) { next(e); }
});

app.get('/api/admin/bill-comments', requireAdmin, async (req, res, next) => {
  try {
    const pool = await getPool();
    const r = await pool.request().query('SELECT TOP 1000 id, created_at, para, title, body, author, status, issue_number, issue_url, reviewed_at FROM dbo.bill_comments ORDER BY created_at DESC');
    res.json(r.recordset);
  } catch (e) { next(e); }
});

// status "published" creates the public GitHub issue; "declined" keeps it private.
app.patch('/api/admin/bill-comments/:id', requireAdmin, async (req, res, next) => {
  try {
    const status = str((req.body || {}).status, 20);
    if (!['new', 'published', 'declined'].includes(status)) return res.status(400).json({ error: 'Invalid status' });
    const id = parseInt(req.params.id, 10);
    const pool = await getPool();
    const row = (await pool.request().input('id', sql.Int, id).query('SELECT * FROM dbo.bill_comments WHERE id = @id')).recordset[0];
    if (!row) return res.status(404).json({ error: 'Not found' });
    let num = row.issue_number, url = row.issue_url;
    if (status === 'published' && !num) {
      if (!process.env.GITHUB_TOKEN) return res.status(503).json({ error: 'Publishing needs GITHUB_TOKEN on the server.' });
      const j = await createIssue(row.title, row.body, ['bill-comment']);
      if (!j) return res.status(502).json({ error: 'GitHub did not accept the comment. Please try again later.' });
      num = j.number; url = j.html_url;
    }
    await pool.request().input('id', sql.Int, id).input('s', sql.NVarChar(20), status).input('n', sql.Int, num).input('u', sql.NVarChar(300), url)
      .query('UPDATE dbo.bill_comments SET status = @s, issue_number = @n, issue_url = @u, reviewed_at = SYSUTCDATETIME() WHERE id = @id');
    res.json({ ok: true, issue_number: num, issue_url: url });
  } catch (e) { next(e); }
});

// ---------- Feedback and suggestions from any page ----------
const FEEDBACK_KINDS = new Set(['correction', 'topic', 'update', 'map', 'site', 'press', 'privacy', 'other']);
const FEEDBACK_STATUS = ['new', 'reviewing', 'done', 'declined'];
app.post('/api/feedback', rateLimit(10, 3600e3), async (req, res, next) => {
  try {
    const b = req.body || {};
    if (b.website) return res.json({ ok: true }); // honeypot
    const user = await currentUser(req).catch(() => null);
    const v = {
      kind: FEEDBACK_KINDS.has(b.kind) ? b.kind : 'other',
      page: str(b.page, 300) || null,
      module: /^[a-z0-9-]{1,60}$/.test(String(b.module || '')) ? b.module : null,
      section: str(b.section, 200) || null,
      message: typeof b.message === 'string' ? b.message.trim().slice(0, 8000) : '',
      source: /^https?:\/\/[^\s<>"]{4,490}$/.test(str(b.source_url, 500)) ? str(b.source_url, 500) : null,
      name: str(b.name, 80).replace(/[<>]/g, '') || null,
      email: str(b.contact_email, 320).toLowerCase() || null,
      lang: b.lang === 'es' ? 'es' : 'en'
    };
    const errors = [];
    if (v.message.length < 5) errors.push('Please write a few words.');
    if (v.email && !isEmail(v.email)) errors.push('That email address doesn’t look right.');
    if (errors.length) return res.status(400).json({ error: errors.join(' ') });
    const pool = await getPool();
    await pool.request().input('uid', sql.Int, user ? user.id : null).input('k', sql.NVarChar(20), v.kind).input('pg', sql.NVarChar(300), v.page)
      .input('m', sql.NVarChar(60), v.module).input('sec', sql.NVarChar(200), v.section).input('msg', sql.NVarChar(sql.MAX), v.message)
      .input('src', sql.NVarChar(500), v.source).input('n', sql.NVarChar(80), v.name).input('em', sql.NVarChar(320), v.email || (user && user.email) || null)
      .input('lg', sql.Char(2), v.lang)
      .query(`INSERT INTO dbo.feedback (user_id, kind, page, module_id, section, message, source_url, name, contact_email, lang)
              VALUES (@uid, @k, @pg, @m, @sec, @msg, @src, @n, @em, @lg)`);
    res.status(201).json({ ok: true });
  } catch (e) { next(e); }
});

app.get('/api/admin/feedback', requireAdmin, async (req, res, next) => {
  try {
    const pool = await getPool();
    const r = await pool.request().query('SELECT TOP 2000 * FROM dbo.feedback ORDER BY created_at DESC');
    res.json(r.recordset);
  } catch (e) { next(e); }
});

app.patch('/api/admin/feedback/:id', requireAdmin, async (req, res, next) => {
  try {
    const b = req.body || {};
    const status = str(b.status, 20);
    if (status && !FEEDBACK_STATUS.includes(status)) return res.status(400).json({ error: 'Invalid status' });
    const pool = await getPool();
    await pool.request().input('id', sql.Int, parseInt(req.params.id, 10)).input('s', sql.NVarChar(20), status || null)
      .input('note', sql.NVarChar(1000), typeof b.admin_note === 'string' ? b.admin_note.slice(0, 1000) : null).input('hasNote', sql.Bit, typeof b.admin_note === 'string' ? 1 : 0)
      .query('UPDATE dbo.feedback SET status = COALESCE(@s, status), admin_note = CASE WHEN @hasNote = 1 THEN @note ELSE admin_note END, updated_at = SYSUTCDATETIME() WHERE id = @id');
    res.json({ ok: true });
  } catch (e) { next(e); }
});

// ---------- Learn: progress, XP and team scores ----------
// XP values come from website/data/learn.json, the same file the pages use, so the client can't set its own XP.
let learnCat = null, learnCatAt = 0;
function learnCatalog() {
  if (!learnCat || Date.now() - learnCatAt > 300e3) {
    try { learnCat = JSON.parse(fs.readFileSync(path.join(ROOT, 'website', 'data', 'learn.json'), 'utf8')); learnCatAt = Date.now(); } catch (e) { console.error('[learn] catalog', e.message); }
  }
  return learnCat;
}
function learnXp(key) {
  const cat = learnCatalog(); if (!cat || typeof key !== 'string') return 0;
  const m = /^(read|quiz|quest):([a-z0-9-]{1,60})$/.exec(key); if (!m) return 0;
  if (m[1] === 'read') { const x = cat.modules.find(y => y.id === m[2]); return x && x.status !== 'outline' ? cat.xp.read : 0; }
  if (m[1] === 'quiz') { const x = cat.modules.find(y => y.id === m[2]); return x && x.quiz && x.quiz.length ? cat.xp.quiz : 0; }
  const q = cat.quests.find(y => y.id === m[2]); return q ? q.xp : 0;
}

app.post('/api/learn/sync', rateLimit(120, 3600e3), async (req, res, next) => {
  try {
    const b = req.body || {};
    const device = /^[a-f0-9]{32}$/.test(b.device || '') ? b.device : null;
    const state = STATES.has(str(b.state, 2).toUpperCase()) ? str(b.state, 2).toUpperCase() : null;
    const keys = (Array.isArray(b.keys) ? b.keys : []).slice(0, 200).filter(k => learnXp(k) > 0);
    const user = await currentUser(req).catch(() => null);
    if (!device && !user) return res.status(400).json({ error: 'Missing device ID.' });
    const pool = await getPool();
    const own = () => pool.request().input('d', sql.Char(32), device).input('u', sql.Int, user ? user.id : null);
    const ownerSql = user ? 'user_id = @u' : 'device_id = @d AND user_id IS NULL';
    if (user && device) {
      // Signing in claims this device's anonymous progress, then drops duplicates.
      await own().query(`UPDATE dbo.learn_events SET user_id = @u WHERE device_id = @d AND user_id IS NULL;
        WITH c AS (SELECT ROW_NUMBER() OVER (PARTITION BY event_key ORDER BY created_at) AS rn FROM dbo.learn_events WHERE user_id = @u) DELETE FROM c WHERE rn > 1;`);
    }
    for (const k of keys) {
      await own().input('k', sql.NVarChar(80), k).input('xp', sql.Int, learnXp(k)).input('st', sql.Char(2), state)
        .query(`IF NOT EXISTS (SELECT 1 FROM dbo.learn_events WHERE ${ownerSql} AND event_key = @k)
                INSERT INTO dbo.learn_events (device_id, user_id, event_key, xp, state) VALUES (@d, @u, @k, @xp, @st)`);
    }
    if (state) await own().input('st', sql.Char(2), state).query(`UPDATE dbo.learn_events SET state = @st WHERE ${ownerSql} AND (state IS NULL OR state <> @st)`);
    const r = await own().query(`SELECT event_key AS [key], xp, created_at AS at FROM dbo.learn_events WHERE ${ownerSql} ORDER BY created_at`);
    res.json({
      signedIn: !!user, name: user ? user.name : null, picture: user ? user.picture : null,
      events: r.recordset, xp: r.recordset.reduce((a, e) => a + e.xp, 0)
    });
  } catch (e) { next(e); }
});

// ---------- Classroom mode ----------
// Codes avoid look-alike characters (0/O, 1/I/L).
const CODE_CHARS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const newCode = () => Array.from(crypto.randomBytes(6), b => CODE_CHARS[b % CODE_CHARS.length]).join('');
const cleanCode = v => str(v, 6).toUpperCase().replace(/[^A-Z0-9]/g, '');
function requireUser(req, res, next) {
  currentUser(req).then(u => { if (!u) return res.status(401).json({ error: 'Sign in required' }); req.user = u; next(); }).catch(next);
}
async function ownClass(req, res) {
  const pool = await getPool();
  const r = await pool.request().input('c', sql.Char(6), cleanCode(req.params.code)).input('u', sql.Int, req.user.id)
    .query('SELECT * FROM dbo.classes WHERE code = @c AND teacher_user_id = @u');
  if (!r.recordset[0]) { res.status(404).json({ error: 'Class not found' }); return null; }
  return r.recordset[0];
}

app.post('/api/classes', rateLimit(20, 3600e3), requireUser, async (req, res, next) => {
  try {
    const b = req.body || {}, name = str(b.name, 100), cat = learnCatalog();
    const path = cat && (cat.paths || []).some(p => p.id === b.path) ? b.path : null;
    if (!name) return res.status(400).json({ error: 'Give the class a name.' });
    const pool = await getPool();
    for (let tries = 0; tries < 5; tries++) {
      const code = newCode();
      try {
        await pool.request().input('c', sql.Char(6), code).input('n', sql.NVarChar(100), name).input('u', sql.Int, req.user.id).input('p', sql.NVarChar(40), path)
          .query('INSERT INTO dbo.classes (code, name, teacher_user_id, path_id) VALUES (@c, @n, @u, @p)');
        return res.status(201).json({ code, name, path });
      } catch (e) { if (!/uq_classes_code|duplicate/i.test(e.message)) throw e; }
    }
    res.status(500).json({ error: 'Could not create a class code. Please try again.' });
  } catch (e) { next(e); }
});

app.get('/api/classes', requireUser, async (req, res, next) => {
  try {
    const pool = await getPool();
    const r = await pool.request().input('u', sql.Int, req.user.id)
      .query(`SELECT c.code, c.name, c.path_id AS path, c.created_at, c.archived, (SELECT COUNT(*) FROM dbo.class_members m WHERE m.class_id = c.id) AS students
              FROM dbo.classes c WHERE c.teacher_user_id = @u ORDER BY c.archived, c.created_at DESC`);
    res.json(r.recordset);
  } catch (e) { next(e); }
});

app.get('/api/classes/:code/progress', requireUser, async (req, res, next) => {
  try {
    const c = await ownClass(req, res); if (!c) return;
    const pool = await getPool();
    const m = await pool.request().input('id', sql.Int, c.id).query('SELECT id, device_id, nickname, joined_at FROM dbo.class_members WHERE class_id = @id ORDER BY nickname');
    const ev = await pool.request().input('id', sql.Int, c.id)
      .query(`SELECT e.device_id, e.event_key, e.xp FROM dbo.learn_events e JOIN dbo.class_members m ON m.device_id = e.device_id WHERE m.class_id = @id`);
    const by = {};
    ev.recordset.forEach(e => { const x = by[e.device_id] = by[e.device_id] || { keys: {}, xp: 0 }; if (!x.keys[e.event_key]) { x.keys[e.event_key] = 1; x.xp += e.xp; } });
    res.json({ code: c.code, name: c.name, path: c.path_id, archived: c.archived,
      students: m.recordset.map(s => ({ id: s.id, nickname: s.nickname, joined_at: s.joined_at, xp: (by[s.device_id] || {}).xp || 0, keys: Object.keys((by[s.device_id] || {}).keys || {}) })) });
  } catch (e) { next(e); }
});

app.patch('/api/classes/:code', requireUser, async (req, res, next) => {
  try {
    const c = await ownClass(req, res); if (!c) return;
    const b = req.body || {}, cat = learnCatalog();
    const path = b.path === null || b.path === '' ? null : (cat && (cat.paths || []).some(p => p.id === b.path) ? b.path : c.path_id);
    const pool = await getPool();
    await pool.request().input('id', sql.Int, c.id).input('n', sql.NVarChar(100), str(b.name, 100) || c.name).input('p', sql.NVarChar(40), path).input('a', sql.Bit, b.archived === undefined ? c.archived : !!b.archived)
      .query('UPDATE dbo.classes SET name = @n, path_id = @p, archived = @a WHERE id = @id');
    res.json({ ok: true });
  } catch (e) { next(e); }
});

app.delete('/api/classes/:code/members/:id', requireUser, async (req, res, next) => {
  try {
    const c = await ownClass(req, res); if (!c) return;
    const pool = await getPool();
    await pool.request().input('id', sql.Int, parseInt(req.params.id, 10)).input('c', sql.Int, c.id).query('DELETE FROM dbo.class_members WHERE id = @id AND class_id = @c');
    res.json({ ok: true });
  } catch (e) { next(e); }
});

// Students: look up a class by code, and join it with a nickname (no account needed).
app.get('/api/classes/:code/public', rateLimit(60, 3600e3), async (req, res, next) => {
  try {
    const pool = await getPool();
    const r = await pool.request().input('c', sql.Char(6), cleanCode(req.params.code)).query('SELECT name, path_id AS path FROM dbo.classes WHERE code = @c AND archived = 0');
    if (!r.recordset[0]) return res.status(404).json({ error: 'No open class has that code.' });
    res.json(r.recordset[0]);
  } catch (e) { next(e); }
});

app.post('/api/classes/join', rateLimit(30, 3600e3), async (req, res, next) => {
  try {
    const b = req.body || {}, code = cleanCode(b.code), device = /^[a-f0-9]{32}$/.test(b.device || '') ? b.device : null;
    const nick = str(b.nickname, 40).replace(/[<>@]/g, '');
    if (!device) return res.status(400).json({ error: 'Missing device ID.' });
    if (!nick) return res.status(400).json({ error: 'Choose a nickname (a first name and last initial is fine).' });
    const pool = await getPool();
    const c = (await pool.request().input('c', sql.Char(6), code).query('SELECT id, name, path_id FROM dbo.classes WHERE code = @c AND archived = 0')).recordset[0];
    if (!c) return res.status(404).json({ error: 'No open class has that code.' });
    await pool.request().input('cid', sql.Int, c.id).input('d', sql.Char(32), device).input('n', sql.NVarChar(40), nick)
      .query(`MERGE dbo.class_members WITH (HOLDLOCK) AS t USING (SELECT @cid AS class_id, @d AS device_id) AS s ON t.class_id = s.class_id AND t.device_id = s.device_id
              WHEN MATCHED THEN UPDATE SET nickname = @n WHEN NOT MATCHED THEN INSERT (class_id, device_id, nickname) VALUES (@cid, @d, @n);`);
    res.json({ ok: true, code, name: c.name, path: c.path_id });
  } catch (e) { next(e); }
});

app.get('/api/learn/teams', async (req, res, next) => {
  try {
    const pool = await getPool();
    const r = await pool.request().query(`SELECT state, SUM(xp) AS xp, COUNT(DISTINCT COALESCE(CAST(user_id AS VARCHAR(40)), device_id)) AS people
      FROM dbo.learn_events WHERE state IS NOT NULL GROUP BY state`);
    res.set('Cache-Control', 'public, max-age=300');
    res.json({ states: Object.fromEntries(r.recordset.map(x => [x.state, { xp: x.xp, people: x.people }])) });
  } catch (e) { next(e); }
});

// ---------- Stories: first-person accounts and oral histories (published after editor approval) ----------
const STORY_TOPICS = new Set(['police-call', 'segregation', 'migration', 'neighborhood', 'school', 'work', 'military', 'health', 'immigration', 'other']);
const TOLD_BY = new Set(['self', 'elder', 'family']);
app.post('/api/stories', rateLimit(5, 3600e3), async (req, res, next) => {
  try {
    const b = req.body || {};
    if (b.website) return res.json({ ok: true }); // honeypot
    const user = await currentUser(req).catch(() => null);
    const v = {
      name: str(b.display_name, 80), state: STATES.has(str(b.state, 2).toUpperCase()) ? str(b.state, 2).toUpperCase() : null,
      place: str(b.place, 120) || null, topic: STORY_TOPICS.has(b.topic) ? b.topic : 'other', title: str(b.title, 160),
      body: typeof b.body === 'string' ? b.body.trim().slice(0, 12000) : '', told_by: TOLD_BY.has(b.told_by) ? b.told_by : 'self',
      media: /^https:\/\/[^\s<>"]{4,490}$/.test(str(b.media_url, 500)) ? str(b.media_url, 500) : null,
      lang: b.lang === 'es' ? 'es' : 'en', email: str(b.contact_email, 320).toLowerCase() || null
    };
    const errors = [];
    if (!v.name) errors.push('Add a name to show (a first name or initials is fine).');
    if (v.title.length < 3) errors.push('Add a short title.');
    if (v.body.length < 80) errors.push('Please tell the story in at least a few sentences.');
    if (v.email && !isEmail(v.email)) errors.push('That email address doesn’t look right.');
    if (b.consent !== true) errors.push('Please confirm consent to publish.');
    if (v.told_by !== 'self' && b.consent_teller !== true) errors.push('Please confirm the person whose story this is agreed to share it.');
    if (errors.length) return res.status(400).json({ error: errors.join(' ') });
    const pool = await getPool();
    await pool.request().input('uid', sql.Int, user ? user.id : null).input('n', sql.NVarChar(80), v.name).input('st', sql.Char(2), v.state)
      .input('pl', sql.NVarChar(120), v.place).input('tp', sql.NVarChar(40), v.topic).input('ti', sql.NVarChar(160), v.title)
      .input('bd', sql.NVarChar(sql.MAX), v.body).input('tb', sql.NVarChar(20), v.told_by).input('mu', sql.NVarChar(500), v.media)
      .input('lg', sql.Char(2), v.lang).input('em', sql.NVarChar(320), v.email)
      .query(`INSERT INTO dbo.stories (user_id, display_name, state, place, topic, title, body, told_by, media_url, lang, contact_email)
              VALUES (@uid, @n, @st, @pl, @tp, @ti, @bd, @tb, @mu, @lg, @em)`);
    res.status(201).json({ ok: true });
  } catch (e) { next(e); }
});

app.get('/api/stories', async (req, res, next) => {
  try {
    const pool = await getPool();
    const r = await pool.request().query(`SELECT TOP 500 id, approved_at, display_name, state, place, topic, title, body, told_by, media_url, lang
      FROM dbo.stories WHERE status = 'approved' ORDER BY approved_at DESC`);
    res.set('Cache-Control', 'public, max-age=120');
    res.json(r.recordset);
  } catch (e) { next(e); }
});

app.get('/api/admin/stories', requireAdmin, async (req, res, next) => {
  try {
    const pool = await getPool();
    const r = await pool.request().query('SELECT TOP 1000 * FROM dbo.stories ORDER BY created_at DESC');
    res.json(r.recordset);
  } catch (e) { next(e); }
});

app.patch('/api/admin/stories/:id', requireAdmin, async (req, res, next) => {
  try {
    const status = str((req.body || {}).status, 20);
    if (!['new', 'approved', 'rejected'].includes(status)) return res.status(400).json({ error: 'Invalid status' });
    const pool = await getPool();
    await pool.request().input('id', sql.Int, parseInt(req.params.id, 10)).input('s', sql.NVarChar(20), status)
      .query("UPDATE dbo.stories SET status = @s, approved_at = CASE WHEN @s = 'approved' THEN COALESCE(approved_at, SYSUTCDATETIME()) ELSE NULL END WHERE id = @id");
    res.json({ ok: true });
  } catch (e) { next(e); }
});

// ---------- Volunteer narrations (link to a recording; an editor aligns it with scripts/align_narration.py) ----------
app.post('/api/narrations', rateLimit(10, 3600e3), async (req, res, next) => {
  try {
    const b = req.body || {}, cat = learnCatalog();
    if (b.website) return res.json({ ok: true }); // honeypot
    const v = { module: str(b.module, 40), lang: b.lang === 'es' ? 'es' : 'en', name: str(b.credit_name, 80),
      email: str(b.contact_email, 320).toLowerCase() || null, url: str(b.file_url, 500), license: ['cc-by', 'cc0'].includes(b.license) ? b.license : '' };
    const errors = [];
    if (!cat || !cat.modules.some(m => m.id === v.module)) errors.push('Choose a lesson.');
    if (!v.name) errors.push('Add the name to credit.');
    if (!/^https:\/\/[^\s<>"]{6,490}$/.test(v.url)) errors.push('Paste a link (https://…) to the recording.');
    if (v.email && !isEmail(v.email)) errors.push('That email address doesn’t look right.');
    if (!v.license) errors.push('Choose a license.');
    if (b.consent !== true) errors.push('Please confirm you recorded this yourself and agree to the license.');
    if (errors.length) return res.status(400).json({ error: errors.join(' ') });
    const pool = await getPool();
    await pool.request().input('m', sql.NVarChar(40), v.module).input('l', sql.Char(2), v.lang).input('n', sql.NVarChar(80), v.name)
      .input('e', sql.NVarChar(320), v.email).input('u', sql.NVarChar(500), v.url).input('li', sql.NVarChar(20), v.license)
      .query('INSERT INTO dbo.narrations (module_id, lang, credit_name, contact_email, file_url, license) VALUES (@m, @l, @n, @e, @u, @li)');
    res.status(201).json({ ok: true });
  } catch (e) { next(e); }
});
app.get('/api/admin/narrations', requireAdmin, async (req, res, next) => {
  try {
    const pool = await getPool();
    res.json((await pool.request().query('SELECT TOP 500 * FROM dbo.narrations ORDER BY created_at DESC')).recordset);
  } catch (e) { next(e); }
});
app.patch('/api/admin/narrations/:id', requireAdmin, async (req, res, next) => {
  try {
    const status = str((req.body || {}).status, 20);
    if (!['new', 'published', 'rejected'].includes(status)) return res.status(400).json({ error: 'Invalid status' });
    const pool = await getPool();
    await pool.request().input('id', sql.Int, parseInt(req.params.id, 10)).input('s', sql.NVarChar(20), status).query('UPDATE dbo.narrations SET status = @s WHERE id = @id');
    res.json({ ok: true });
  } catch (e) { next(e); }
});

// ---------- Usage counts (privacy-respecting) ----------
// The browser sends {page} on each page view and {event} for milestones (lesson read, quiz passed, quest done,
// narration started or finished, share, class joined). Only daily totals are stored: no IPs, cookies or IDs.
// Browsers with Do Not Track or Global Privacy Control don't send anything (see site.js).
const EVENT_RE = /^(read|quiz|quest|listen|heard|share|class|story|path):[a-z0-9-]{1,40}$/;
const BOT_RE = /bot|crawl|spider|slurp|headless|preview|monitor|curl|wget|python|httpclient|lighthouse/i;
const hitBody = express.text({ type: '*/*', limit: '2kb' });
app.post('/api/hit', rateLimit(300, 3600e3), hitBody, async (req, res) => {
  res.status(204).end();
  try {
    if (BOT_RE.test(req.get('user-agent') || '') || !configured()) return;
    let b = {}; try { b = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {}); } catch (e) { return; }
    const lang = b.lang === 'es' ? 'es' : 'en', rows = [];
    if (typeof b.page === 'string' && /^[a-z0-9-]{1,40}\.html$/.test(b.page)) {
      rows.push(['page', b.page]);
      if (typeof b.module === 'string' && /^[a-z0-9-]{1,40}$/.test(b.module) && b.page === 'module.html') rows.push(['page', 'module:' + b.module]);
      if (typeof b.ref === 'string' && /^[a-z0-9.-]{3,100}$/.test(b.ref)) rows.push(['ref', b.ref.replace(/^www\./, '')]);
    }
    if (typeof b.event === 'string' && EVENT_RE.test(b.event)) rows.push(['event', b.event]);
    if (!rows.length) return;
    const pool = await getPool();
    for (const [kind, name] of rows) {
      await pool.request().input('k', sql.NVarChar(12), kind).input('n', sql.NVarChar(100), name).input('l', sql.Char(2), lang)
        .query(`MERGE dbo.stats_daily WITH (HOLDLOCK) AS t USING (SELECT CAST(SYSUTCDATETIME() AS DATE) AS day, @k AS kind, @n AS name, @l AS lang) AS s
                ON t.day = s.day AND t.kind = s.kind AND t.name = s.name AND t.lang = s.lang
                WHEN MATCHED THEN UPDATE SET n = t.n + 1 WHEN NOT MATCHED THEN INSERT (day, kind, name, lang, n) VALUES (s.day, s.kind, s.name, s.lang, 1);`);
    }
  } catch (e) { console.warn('[hit]', e.message); }
});

app.get('/api/admin/stats', requireAdmin, async (req, res, next) => {
  try {
    const days = Math.min(Math.max(parseInt(req.query.days, 10) || 30, 1), 366);
    const pool = await getPool();
    const r = await pool.request().input('d', sql.Int, days)
      .query('SELECT CONVERT(CHAR(10), day, 23) AS day, kind, name, lang, n FROM dbo.stats_daily WHERE day >= DATEADD(day, -@d, CAST(SYSUTCDATETIME() AS DATE)) ORDER BY day');
    res.json({ days, rows: r.recordset });
  } catch (e) { next(e); }
});

app.get('/api/admin/volunteers', requireAdmin, async (req, res, next) => {
  try {
    const pool = await getPool();
    const r = await pool.request().query('SELECT TOP 2000 id, created_at, name, email, phone, state, area, roles, background, hours, experience, status, source FROM dbo.volunteers ORDER BY created_at DESC');
    res.json(r.recordset);
  } catch (e) { next(e); }
});

app.patch('/api/admin/volunteers/:id', requireAdmin, async (req, res, next) => {
  try {
    const status = str((req.body || {}).status, 20);
    if (!['new', 'active', 'inactive', 'withdrawn'].includes(status)) return res.status(400).json({ error: 'Invalid status' });
    const pool = await getPool();
    await pool.request().input('id', sql.Int, parseInt(req.params.id, 10)).input('s', sql.NVarChar(20), status).query('UPDATE dbo.volunteers SET status = @s WHERE id = @id');
    res.json({ ok: true });
  } catch (e) { next(e); }
});

// ---------------------------------------------------------------- static site
app.get('/', (req, res) => res.redirect('/website/'));
app.use('/website', express.static(path.join(ROOT, 'website'), { extensions: ['html'], maxAge: '5m' }));
app.use('/docs', express.static(path.join(ROOT, 'docs'), { maxAge: '1d' }));
app.get('/healthz', (req, res) => res.send('ok'));

app.use('/api', (req, res) => res.status(404).json({ error: 'Not found' }));
app.use((err, req, res, next) => { // eslint-disable-line no-unused-vars
  console.error('[error]', err);
  if (res.headersSent) return;
  const dbDown = /not configured|connect|Login failed|ETIMEOUT|ESOCKET|40613/i.test(String(err.message));
  res.status(dbDown ? 503 : 500).json({ error: dbDown ? 'The database is waking up or unavailable. Please try again in a minute.' : 'Something went wrong.' });
});

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`CAREN Act server on :${PORT} (db ${configured() ? process.env.DB_NAME || 'connection string' : 'not configured'})`);
    if (configured()) getPool().then(() => console.log('[db] ready')).catch(e => console.error('[db] not ready:', e.message));
  });
  setInterval(() => { if (configured()) getPool().then(p => p.request().query('DELETE FROM dbo.sessions WHERE expires_at < SYSUTCDATETIME()')).catch(() => {}); }, 6 * 3600e3).unref();
}

module.exports = app;
