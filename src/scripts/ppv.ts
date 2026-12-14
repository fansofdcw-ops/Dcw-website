// Pay-per-view page logic (src/pages/ppv/[slug].astro).
// Talks to the backend in worker/index.ts under /api/ppv/*.
const root = document.querySelector<HTMLElement>('[data-ppv]');
if (root) {
  const slug = root.dataset.ppv!;
  const $ = <T extends HTMLElement>(s: string) => root.querySelector<T>(s)!;
  const buy = $('.pv__buy');
  const player = $('.pv__player');
  const frame = $('.pv__frame');
  const note = $('.pv__note');
  const msg = $('.pv__msg');
  const KEY = `ppv:${slug}`;

  const say = (text: string, html = false) => {
    msg.hidden = !text;
    if (html) msg.innerHTML = text;
    else msg.textContent = text;
  };
  const post = async (path: string, body: object) => {
    const r = await fetch(`/api/ppv/${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ event: slug, ...body }),
    });
    return { status: r.status, data: (await r.json().catch(() => ({}))) as any };
  };

  // One random id per browser, so a viewing link plays on one device at a time.
  let device = localStorage.getItem('ppv:device');
  if (!device) {
    device = crypto.randomUUID();
    localStorage.setItem('ppv:device', device);
  }

  // A viewing link from the email (?t=...) is saved, then removed from the address bar.
  const params = new URLSearchParams(location.search);
  if (params.get('t')) {
    localStorage.setItem(KEY, params.get('t')!);
    params.delete('t');
  }
  const paid = params.has('paid');
  params.delete('paid');
  history.replaceState(null, '', location.pathname + (params.size ? `?${params}` : ''));

  let beat: number | undefined;
  let retry: number | undefined;

  const stop = () => {
    clearInterval(beat);
    clearTimeout(retry);
    frame.replaceChildren();
    player.hidden = true;
  };

  const play = async () => {
    const token = localStorage.getItem(KEY);
    if (!token) return;
    buy.hidden = true;
    const { status, data } = await post('play', { token, device });
    if (status === 403 || status === 404) {
      localStorage.removeItem(KEY);
      stop();
      buy.hidden = false;
      say("That viewing link didn't work. Use the form below to have it emailed again.");
      return;
    }
    if (!data.ok) {
      say(data.message || 'Something went wrong loading the stream. Trying again in a minute.');
      retry = window.setTimeout(play, 60_000);
      return;
    }
    if (data.mode === 'waiting') {
      stop();
      say(data.message || "You're all set. The stream will start here automatically, so keep this page open.");
      retry = window.setTimeout(play, 60_000);
      return;
    }
    say('');
    const iframe = document.createElement('iframe');
    iframe.src = data.src;
    iframe.title = 'Live stream';
    iframe.allow = 'autoplay; fullscreen; encrypted-media; picture-in-picture';
    iframe.allowFullscreen = true;
    frame.replaceChildren(iframe);
    note.textContent = data.mode === 'replay' ? 'Replay' : 'Live. If the picture stalls, refresh the page.';
    player.hidden = false;
    clearInterval(beat);
    beat = window.setInterval(async () => {
      const r = await post('heartbeat', { token, device });
      if (r.data.kicked) {
        stop();
        say('Your link is now playing on another device. <button type="button" class="btn btn--ghost pv__here">Watch here instead</button>', true);
        msg.querySelector('.pv__here')?.addEventListener('click', () => { say(''); play(); });
      }
    }, 60_000);
  };

  if (localStorage.getItem(KEY)) play();
  else if (paid) say('Payment received, thank you! Your private viewing link is on its way to your email. It can take a minute or two.');

  // Buy: get a Square checkout link from the backend and go there.
  root.querySelector('.pv__buybtn')?.addEventListener('click', async (ev) => {
    const btn = ev.currentTarget as HTMLButtonElement;
    btn.disabled = true;
    const { data } = await post('checkout', {});
    if (data.url) location.href = data.url;
    else {
      btn.disabled = false;
      say(data.message || "Checkout isn't available right now. Please try again in a minute.");
    }
  });

  // Resend: email the viewing link again to the checkout email.
  $('.pv__resend').addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const form = ev.currentTarget as HTMLFormElement;
    const email = (new FormData(form).get('email') as string).trim();
    await post('resend', { email });
    say(`If ${email} bought this stream, your viewing link is on its way. Check your spam folder too.`);
  });
}
