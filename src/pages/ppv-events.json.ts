// Built into /ppv-events.json. The pay-per-view backend (worker/index.ts) reads this
// to know each stream's price and which Cloudflare Stream video to unlock.
// Nothing secret lives here: the video only plays with a signed link from the backend.
import { getEvents, endsAt } from '../lib/events';

export async function GET() {
  const out: Record<string, unknown> = {};
  for (const e of (await getEvents()).all) {
    const p = e.data.ppv;
    if (e.data.kind !== 'PPV' || !p) continue;
    out[e.id] = {
      title: e.data.title,
      date: e.data.date.toISOString(),
      ends: endsAt(e).toISOString(),
      price: p.price,
      onSale: p.onSale,
      liveInput: p.liveInput ?? null,
      replay: p.replay ?? null,
    };
  }
  return new Response(JSON.stringify(out), { headers: { 'Content-Type': 'application/json' } });
}
