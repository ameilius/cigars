/**
 * Cigar Nexus contact form Worker.
 * Route: cigarnexus.app/api/contact* and www.cigarnexus.app/api/contact*
 *
 * POST JSON or form body from /contact.html -> validate -> honeypot -> rate limit ->
 * Turnstile Siteverify -> send one email to CONTACT_TO through Fastmail JMAP.
 *
 * Secrets (set with `wrangler secret put`, never in this repo):
 *   FASTMAIL_API_TOKEN  Fastmail API token (Email + Email submission scopes)
 *   TURNSTILE_SECRET    Turnstile widget secret key
 */

const TOPICS = {
  correction: 'Correction',
  add: 'Add a brand, factory or person',
  festival: 'Add or update a festival',
  general: 'General question',
  press: 'Partnership or press',
};

const LIMITS = { page: 300, name: 120, email: 200, message: 5000, token: 2048, body: 24000 };
const EXPECTED_ACTION = 'contact';
const JMAP_SESSION_URL = 'https://api.fastmail.com/jmap/session';
const JMAP_USING = ['urn:ietf:params:jmap:core', 'urn:ietf:params:jmap:mail', 'urn:ietf:params:jmap:submission'];

// Cached per isolate: Fastmail session, mailbox ids and identity id.
let jmapCache = null;

function json(status, body, extra = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
      ...extra,
    },
  });
}

const fail = (status, error = 'Something went wrong. Please try again.') => json(status, { ok: false, error });

function allowedOrigins(env) {
  return new Set(String(env.ALLOWED_ORIGINS || '').split(',').map((s) => s.trim()).filter(Boolean));
}

function clean(value, max) {
  if (typeof value !== 'string') return '';
  // Strip control characters except newline and tab, then trim.
  return value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim().slice(0, max + 1);
}

function oneLine(value) {
  return value.replace(/[\r\n\t]+/g, ' ').trim();
}

const EMAIL_RE = /^[^\s@<>()",;:]+@[^\s@<>()",;:]+\.[^\s@<>()",;:]{2,}$/;

async function readBody(request) {
  const len = Number(request.headers.get('Content-Length') || 0);
  if (len > LIMITS.body) return { error: 413 };
  const raw = await request.text();
  if (raw.length > LIMITS.body) return { error: 413 };
  const type = (request.headers.get('Content-Type') || '').toLowerCase();
  try {
    if (type.includes('application/json')) return { data: JSON.parse(raw || '{}') };
    if (type.includes('application/x-www-form-urlencoded')) return { data: Object.fromEntries(new URLSearchParams(raw)) };
  } catch (_) {
    return { error: 400 };
  }
  return { error: 415 };
}

async function verifyTurnstile(env, token, ip) {
  const hostnames = new Set(String(env.TURNSTILE_HOSTNAMES || '').split(',').map((s) => s.trim()).filter(Boolean));
  if (!env.TURNSTILE_SECRET || hostnames.size === 0) return false;
  if (typeof token !== 'string' || token.length === 0 || token.length > LIMITS.token) return false;
  try {
    const body = new URLSearchParams({ secret: env.TURNSTILE_SECRET, response: token });
    if (ip) body.set('remoteip', ip);
    const r = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body,
      signal: AbortSignal.timeout(10000),
    });
    if (!r.ok) return false;
    const result = await r.json();
    return result.success === true && result.action === EXPECTED_ACTION && hostnames.has(result.hostname);
  } catch (_) {
    return false; // fail closed
  }
}

async function jmap(env, apiUrl, methodCalls) {
  const r = await fetch(apiUrl, {
    method: 'POST',
    headers: { Authorization: `Bearer ${env.FASTMAIL_API_TOKEN}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ using: JMAP_USING, methodCalls }),
    signal: AbortSignal.timeout(15000),
  });
  if (!r.ok) throw new Error(`jmap ${r.status}`);
  return r.json();
}

async function jmapSetup(env) {
  if (jmapCache) return jmapCache;
  const s = await fetch(JMAP_SESSION_URL, {
    headers: { Authorization: `Bearer ${env.FASTMAIL_API_TOKEN}` },
    signal: AbortSignal.timeout(10000),
  });
  if (!s.ok) throw new Error(`session ${s.status}`);
  const session = await s.json();
  const accountId = session.primaryAccounts['urn:ietf:params:jmap:submission'] || session.primaryAccounts['urn:ietf:params:jmap:mail'];
  const apiUrl = session.apiUrl;
  const res = await jmap(env, apiUrl, [
    ['Mailbox/get', { accountId, properties: ['id', 'role'] }, 'm'],
    ['Identity/get', { accountId, properties: ['id', 'email'] }, 'i'],
  ]);
  const boxes = res.methodResponses.find((x) => x[0] === 'Mailbox/get')[1].list;
  const ids = res.methodResponses.find((x) => x[0] === 'Identity/get')[1].list;
  const drafts = boxes.find((b) => b.role === 'drafts');
  const sent = boxes.find((b) => b.role === 'sent');
  const from = String(env.FROM_EMAIL || '').toLowerCase();
  const domain = from.split('@')[1] || '';
  // Exact identity first, then a wildcard identity for the domain.
  const identity = ids.find((i) => i.email.toLowerCase() === from) || ids.find((i) => i.email.toLowerCase() === `*@${domain}`);
  if (!drafts || !sent || !identity) throw new Error('jmap setup incomplete');
  jmapCache = { accountId, apiUrl, draftsId: drafts.id, sentId: sent.id, identityId: identity.id };
  return jmapCache;
}

async function sendMail(env, msg) {
  const c = await jmapSetup(env);
  const email = {
    mailboxIds: { [c.draftsId]: true },
    keywords: { $draft: true, $seen: true },
    from: [{ name: 'Cigar Nexus contact form', email: env.FROM_EMAIL }],
    to: [{ name: 'Cigar Nexus', email: env.CONTACT_TO }],
    subject: msg.subject,
    bodyValues: { body: { value: msg.text } },
    textBody: [{ partId: 'body', type: 'text/plain' }],
  };
  if (msg.replyTo) email.replyTo = [{ name: msg.replyName || null, email: msg.replyTo }];
  const res = await jmap(env, c.apiUrl, [
    ['Email/set', { accountId: c.accountId, create: { msg: email } }, 'e'],
    ['EmailSubmission/set', {
      accountId: c.accountId,
      create: { sub: { identityId: c.identityId, emailId: '#msg' } },
      onSuccessUpdateEmail: {
        '#sub': { [`mailboxIds/${c.draftsId}`]: null, [`mailboxIds/${c.sentId}`]: true, 'keywords/$draft': null },
      },
    }, 's'],
  ]);
  const e = res.methodResponses.find((x) => x[0] === 'Email/set');
  const s = res.methodResponses.find((x) => x[0] === 'EmailSubmission/set');
  if (!e || !e[1].created || !e[1].created.msg) throw new Error('email not created');
  if (!s || !s[1].created || !s[1].created.sub) {
    jmapCache = null;
    throw new Error('submission failed');
  }
}

function buildMessage(f, request, env) {
  const topicLabel = TOPICS[f.topic];
  const site = 'https://cigarnexus.app';
  const pageUrl = f.page ? (f.page.startsWith('/') ? site + f.page : f.page) : '';
  const subject = oneLine(`[Cigar Nexus] ${topicLabel}${f.page ? `: ${f.page}` : ''}`).slice(0, 180);
  const cf = request.cf || {};
  const lines = [
    `Topic: ${topicLabel}`,
    `Page: ${pageUrl || '(none)'}`,
    `Name: ${f.name || '(not given)'}`,
    `Email: ${f.email || '(not given, no reply possible)'}`,
    '',
    'Message:',
    f.message,
    '',
    '--',
    `Sent from the contact form at ${site}/contact.html`,
    `Received: ${new Date().toISOString()}${cf.country ? ` from ${cf.country}` : ''}`,
  ];
  return { subject, text: lines.join('\n'), replyTo: f.email || null, replyName: f.name ? oneLine(f.name) : null };
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname !== '/api/contact') return fail(404, 'Not found.');
    if (request.method !== 'POST') return fail(405, 'Method not allowed.');

    // Same-origin only: the browser always sends Origin on a POST fetch.
    const origin = request.headers.get('Origin');
    if (!origin || !allowedOrigins(env).has(origin)) return fail(403, 'Forbidden.');

    const parsed = await readBody(request);
    if (parsed.error) return fail(parsed.error, 'Invalid request.');
    const d = parsed.data || {};

    // Honeypot: real visitors never see or fill this field.
    if (typeof d.company === 'string' && d.company.trim() !== '') return fail(400, 'Invalid request.');

    const f = {
      topic: clean(d.topic, 20),
      page: oneLine(clean(d.page, LIMITS.page)),
      name: oneLine(clean(d.name, LIMITS.name)),
      email: oneLine(clean(d.email, LIMITS.email)),
      message: clean(d.message, LIMITS.message),
    };
    const invalid =
      !TOPICS[f.topic] ||
      f.page.length > LIMITS.page ||
      f.name.length > LIMITS.name ||
      f.email.length > LIMITS.email ||
      (f.email && !EMAIL_RE.test(f.email)) ||
      f.message.length < 2 ||
      f.message.length > LIMITS.message;
    if (invalid) return fail(400, 'Please check the form and try again.');

    const ip = request.headers.get('CF-Connecting-IP') || '';
    if (env.CONTACT_RL) {
      const { success } = await env.CONTACT_RL.limit({ key: ip || 'unknown' });
      if (!success) return fail(429, 'Too many messages. Please wait a minute and try again.');
    }

    const human = await verifyTurnstile(env, d['cf-turnstile-response'], ip);
    if (!human) return fail(403, 'The spam check did not pass. Please try again.');

    try {
      await sendMail(env, buildMessage(f, request, env));
    } catch (err) {
      console.error('contact send failed:', err && err.message);
      return fail(502);
    }
    return json(200, { ok: true });
  },
};
