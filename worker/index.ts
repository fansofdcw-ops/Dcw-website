// DCW pay-per-view backend. Runs on Cloudflare in front of the static site.
// Only /api/* reaches this code (see wrangler.jsonc); every other page is served as plain files.
//
//   POST /api/ppv/checkout     -> makes a Square checkout link for one stream
//   POST /api/square/webhook   -> Square says a payment finished -> email the buyer a viewing link
//   POST /api/ppv/play         -> checks a viewing link, returns a signed video player address
//   POST /api/ppv/heartbeat    -> tells a player if the same link started on another device
//   POST /api/ppv/resend       -> emails the viewing link again
//
// Settings and secret keys are listed in docs/ppv-setup.md.

interface Env {
  ASSETS: { fetch: (req: Request | string) => Promise<Response> };
  PPV: KVNamespace;
  SITE_URL: string; // https://dcw2017.com
  SQUARE_ENV: string; // "production" or "sandbox"
  SQUARE_LOCATION_ID: string;
  SQUARE_ACCESS_TOKEN: string; // secret
  SQUARE_WEBHOOK_SIGNATURE_KEY: string; // secret
  STREAM_CUSTOMER_CODE: string; // the "customer-xxxx" part of Stream links, without "customer-"
  STREAM_KEY_ID: string; // secret: signing key id
  STREAM_JWK: string; // secret: signing key "jwk" value, as Cloudflare returns it (base64)
  RESEND_API_KEY: string; // secret
  MAIL_FROM: string; // e.g. "DCW <ppv@dcw2017.com>"
}

interface KVNamespace {
  get(key: string): Promise<string | null>;
  put(key: string, value: string, opts?: { expirationTtl?: number }): Promise<void>;
}

interface PpvEvent {
  title: string;
  date: string;
  ends: string;
  price: number;
  onSale: boolean;
  liveInput: string | null;
  replay: string | null;
}

interface Purchase {
  slug: string;
  email: string;
  payment: string;
  at: string;
}

const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });

const EARLY_ENTRY_MS = 45 * 60 * 1000; // player opens 45 minutes before bell

export default {
  async fetch(req: Request, env: Env): Promise<Response> {
    const url = new URL(req.url);
    if (!url.pathname.startsWith('/api/')) return env.ASSETS.fetch(req);
    if (req.method !== 'POST') return json({ message: 'Not found' }, 404);
    try {
      switch (url.pathname) {
        case '/api/square/webhook':
          return await webhook(req, env);
        case '/api/ppv/checkout':
          return await checkout(req, env);
        case '/api/ppv/play':
          return await play(req, env);
        case '/api/ppv/heartbeat':
          return await heartbeat(req, env);
        case '/api/ppv/resend':
          return await resend(req, env);
      }
      return json({ message: 'Not found' }, 404);
    } catch (err) {
      console.error(err);
      return json({ message: 'Something went wrong. Please try again in a minute.' }, 500);
    }
  },
};

// ---------- helpers ----------

async function events(env: Env): Promise<Record<string, PpvEvent>> {
  const r = await env.ASSETS.fetch(new Request(new URL('/ppv-events.json', env.SITE_URL)));
  return r.ok ? r.json() : {};
}

async function body(req: Request): Promise<Record<string, string>> {
  const b = await req.json().catch(() => ({}));
  return b && typeof b === 'object' ? (b as Record<string, string>) : {};
}

const normEmail = (e: string) => e.trim().toLowerCase();

function randomCode() {
  const bytes = crypto.getRandomValues(new Uint8Array(18));
  return b64url(bytes);
}

function b64url(data: Uint8Array | string) {
  const bin = typeof data === 'string' ? data : String.fromCharCode(...data);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

const squareBase = (env: Env) =>
  env.SQUARE_ENV === 'sandbox' ? 'https://connect.squareupsandbox.com' : 'https://connect.squareup.com';

async function square(env: Env, path: string, init: { method?: string; body?: unknown } = {}) {
  const r = await fetch(squareBase(env) + path, {
    method: init.method ?? 'GET',
    headers: {
      Authorization: `Bearer ${env.SQUARE_ACCESS_TOKEN}`,
      'Square-Version': '2025-10-16',
      'Content-Type': 'application/json',
    },
    body: init.body ? JSON.stringify(init.body) : undefined,
  });
  const data: any = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(`Square ${path} ${r.status}: ${JSON.stringify(data.errors ?? data)}`);
  return data;
}

// ---------- checkout ----------

async function checkout(req: Request, env: Env) {
  const { event: slug } = await body(req);
  const ev = (await events(env))[slug];
  if (!ev) return json({ message: 'That stream was not found.' }, 404);
  if (!ev.onSale) return json({ message: 'This stream is not on sale yet.' }, 400);
  if (Date.now() > Date.parse(ev.ends) && !ev.replay) return json({ message: 'This stream has ended.' }, 400);

  const data = await square(env, '/v2/online-checkout/payment-links', {
    method: 'POST',
    body: {
      idempotency_key: crypto.randomUUID(),
      quick_pay: {
        name: `${ev.title} live stream + replay`,
        price_money: { amount: Math.round(ev.price * 100), currency: 'USD' },
        location_id: env.SQUARE_LOCATION_ID,
      },
      checkout_options: {
        redirect_url: `${env.SITE_URL}/ppv/${slug}/?paid=1`,
        ask_for_shipping_address: false,
      },
      payment_note: `PPV ${slug}`,
    },
  });
  // Remember which stream this order is for, so the webhook knows what was bought.
  await env.PPV.put(`order:${data.payment_link.order_id}`, slug, { expirationTtl: 3 * 24 * 3600 });
  return json({ url: data.payment_link.url });
}

// ---------- Square webhook ----------

async function verifySquare(req: Request, raw: string, env: Env) {
  const sig = req.headers.get('x-square-hmacsha256-signature') ?? '';
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(env.SQUARE_WEBHOOK_SIGNATURE_KEY),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  );
  const mac = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(`${env.SITE_URL}/api/square/webhook` + raw));
  const expected = btoa(String.fromCharCode(...new Uint8Array(mac)));
  if (sig.length !== expected.length) return false;
  let diff = 0;
  for (let i = 0; i < sig.length; i++) diff |= sig.charCodeAt(i) ^ expected.charCodeAt(i);
  return diff === 0;
}

async function webhook(req: Request, env: Env) {
  const raw = await req.text();
  if (!(await verifySquare(req, raw, env))) return json({ message: 'Bad signature' }, 401);
  const note = JSON.parse(raw);
  const payment = note?.data?.object?.payment;
  if (!payment || payment.status !== 'COMPLETED') return json({ ok: true });

  // Square can send the same notice more than once: handle each payment once.
  if (await env.PPV.get(`pay:${payment.id}`)) return json({ ok: true });
  const slug = await env.PPV.get(`order:${payment.order_id}`);
  if (!slug) return json({ ok: true }); // not a PPV order (tickets, merch, ...)

  let email: string | undefined = payment.buyer_email_address;
  if (!email && payment.customer_id) {
    const c = await square(env, `/v2/customers/${payment.customer_id}`);
    email = c.customer?.email_address;
  }
  if (!email) {
    console.error(`PPV payment ${payment.id} for ${slug} has no email`);
    return json({ ok: true });
  }
  email = normEmail(email);

  // A second purchase by the same email reuses the first link.
  let token = await env.PPV.get(`buy:${slug}:${email}`);
  if (!token) {
    token = randomCode();
    const p: Purchase = { slug, email, payment: payment.id, at: new Date().toISOString() };
    await env.PPV.put(`tok:${token}`, JSON.stringify(p));
    await env.PPV.put(`buy:${slug}:${email}`, token);
  }
  await env.PPV.put(`pay:${payment.id}`, token);

  const ev = (await events(env))[slug];
  await sendLink(env, email, slug, ev?.title ?? 'DCW pay-per-view', token);
  return json({ ok: true });
}

// ---------- viewing ----------

async function purchaseFor(env: Env, slug: string, token: string) {
  if (!token) return null;
  const raw = await env.PPV.get(`tok:${token}`);
  if (!raw) return null;
  const p: Purchase = JSON.parse(raw);
  return p.slug === slug ? p : null;
}

async function play(req: Request, env: Env) {
  const { event: slug, token, device } = await body(req);
  const ev = (await events(env))[slug];
  if (!ev) return json({ message: 'Stream not found' }, 404);
  if (!(await purchaseFor(env, slug, token))) return json({ message: 'Invalid link' }, 403);

  const now = Date.now();
  const starts = Date.parse(ev.date);
  const ended = now > Date.parse(ev.ends);
  let video: string | null = null;
  let mode = 'live';
  if (ended && ev.replay) {
    video = ev.replay;
    mode = 'replay';
  } else if (!ended && now >= starts - EARLY_ENTRY_MS && ev.liveInput) {
    video = ev.liveInput;
  }
  if (!video) {
    const message = ended
      ? "The live show is over. The replay will appear here soon, so check back later. Your link stays the same."
      : `You're all set. The stream opens here 45 minutes before bell time. Keep this page open and it will start on its own.`;
    return json({ ok: true, mode: 'waiting', message });
  }

  // This device becomes the one watching; any other device using the link gets bumped.
  await env.PPV.put(`dev:${token}`, JSON.stringify({ device, at: now }), { expirationTtl: 24 * 3600 });
  const signed = await streamToken(env, video, mode === 'replay' ? 12 * 3600 : 8 * 3600);
  return json({ ok: true, mode, src: `https://customer-${env.STREAM_CUSTOMER_CODE}.cloudflarestream.com/${signed}/iframe` });
}

async function heartbeat(req: Request, env: Env) {
  // Read-only on purpose: Cloudflare KV free tier allows few writes per day.
  const { event: slug, token, device } = await body(req);
  if (!(await purchaseFor(env, slug, token))) return json({ kicked: true });
  const raw = await env.PPV.get(`dev:${token}`);
  if (!raw) return json({ ok: true });
  const cur = JSON.parse(raw) as { device: string; at: number };
  const kicked = cur.device !== device;
  return json({ ok: !kicked, kicked });
}

// Cloudflare Stream signed link: an RS256 token made with the account's signing key.
async function streamToken(env: Env, videoId: string, ttlSeconds: number) {
  const jwk = JSON.parse(atob(env.STREAM_JWK));
  const key = await crypto.subtle.importKey('jwk', jwk, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['sign']);
  const header = b64url(JSON.stringify({ alg: 'RS256', kid: env.STREAM_KEY_ID }));
  const payload = b64url(
    JSON.stringify({ sub: videoId, kid: env.STREAM_KEY_ID, exp: Math.floor(Date.now() / 1000) + ttlSeconds }),
  );
  const sig = await crypto.subtle.sign('RSASSA-PKCS1-v1_5', key, new TextEncoder().encode(`${header}.${payload}`));
  return `${header}.${payload}.${b64url(new Uint8Array(sig))}`;
}

// ---------- email ----------

async function resend(req: Request, env: Env) {
  const { event: slug, email: rawEmail } = await body(req);
  if (!slug || !rawEmail) return json({ ok: true });
  const email = normEmail(rawEmail);
  // At most one resend every 2 minutes per email, and the answer never says whether it bought.
  if (await env.PPV.get(`rl:${email}`)) return json({ ok: true });
  const token = await env.PPV.get(`buy:${slug}:${email}`);
  if (token) {
    await env.PPV.put(`rl:${email}`, '1', { expirationTtl: 120 });
    const ev = (await events(env))[slug];
    await sendLink(env, email, slug, ev?.title ?? 'DCW pay-per-view', token);
  }
  return json({ ok: true });
}

async function sendLink(env: Env, to: string, slug: string, title: string, token: string) {
  const link = `${env.SITE_URL}/ppv/${slug}/?t=${token}`;
  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: env.MAIL_FROM,
      to: [to],
      subject: `Your ${title} viewing link`,
      text: `Thanks for buying ${title}!\n\nWatch here: ${link}\n\nThis link is yours for the live show and the replay. It plays on one device at a time, so please don't share it.\n\nDiamond Championship Wrestling`,
      html: `<p>Thanks for buying <b>${title}</b>!</p><p><a href="${link}" style="display:inline-block;padding:12px 20px;background:#d9a520;color:#000;text-decoration:none;font-weight:bold;border-radius:6px">Watch ${title}</a></p><p>This link is yours for the live show and the replay. It plays on one device at a time, so please don't share it.</p><p>Diamond Championship Wrestling</p>`,
    }),
  });
  if (!r.ok) console.error(`Email to ${to} failed: ${r.status} ${await r.text()}`);
}
