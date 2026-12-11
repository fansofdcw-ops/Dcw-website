import { getCollection, type CollectionEntry } from 'astro:content';
import { site, synergy } from '../site.config';

// A show counts as "over" 4 hours after bell time.
export const SHOW_LENGTH_MS = 4 * 60 * 60 * 1000;
export const endsAt = (e: CollectionEntry<'events'>) => new Date(+e.data.date + SHOW_LENGTH_MS);

// Real events only: anything marked `sample: true` is hidden from the site.
export async function getEvents() {
  const all = (await getCollection('events'))
    .filter((e) => !e.data.sample)
    .map((e) => {
      // Regular Synergy shows share per-seat Square links from site.config.ts
      if (e.data.title === 'Synergy') {
        e.data.prices = e.data.prices.map((t) => ({ ...t, link: t.link ?? site.synergyTickets[t.tier] }));
      }
      // Events with per-seat links: the main "Tickets" button goes to the event page to pick a seat
      if (!e.data.ticketLink && e.data.prices.some((t) => t.link)) {
        e.data.ticketLink = `/events/${e.id}/#tickets`;
      }
      return e;
    });
  const now = Date.now();
  const upcoming = all.filter((e) => +endsAt(e) > now).sort((a, b) => +a.data.date - +b.data.date);
  const past = all.filter((e) => +endsAt(e) <= now).sort((a, b) => +b.data.date - +a.data.date);
  return { all, upcoming, past };
}

// ---- Synergy air dates ----
// Each live event tapes `tapings` episodes. They air on consecutive Tuesdays at 7 PM Central,
// starting after `synergy.skipTuesdays` Tuesdays (editing time) from site.config.ts.
// Weeks with no taped episode left (e.g. between a PPV and the next taping) are a hiatus.
const chicagoYMD = (d: Date) => {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: 'America/Chicago', year: 'numeric', month: 'numeric', day: 'numeric' }).formatToParts(d).map((x) => [x.type, x.value]));
  return { y: +p.year, m: +p.month, d: +p.day };
};
const chicagoAt = (y: number, m: number, d: number, hour: number) => {
  for (const off of [6, 5]) {
    const t = new Date(Date.UTC(y, m - 1, d, hour + off));
    if (+new Intl.DateTimeFormat('en-US', { timeZone: 'America/Chicago', hourCycle: 'h23', hour: 'numeric' }).format(t) === hour) return t;
  }
  return new Date(Date.UTC(y, m - 1, d, hour + 6));
};
export async function synergyAirDates() {
  const { all } = await getEvents();
  const out: Date[] = [];
  for (const e of all.filter((x) => x.data.tapings > 0)) {
    const { y, m, d } = chicagoYMD(e.data.date);
    const base = new Date(Date.UTC(y, m - 1, d));
    let found = 0, skipped = 0;
    for (let i = 1; found < e.data.tapings && i < 60; i++) {
      const day = new Date(+base + i * 86400000);
      if (day.getUTCDay() !== 2) continue; // Tuesday
      if (skipped < synergy.skipTuesdays) { skipped++; continue; }
      out.push(chicagoAt(day.getUTCFullYear(), day.getUTCMonth() + 1, day.getUTCDate(), 19));
      found++;
    }
  }
  return [...new Set(out.map((d) => +d))].sort((a, b) => a - b).map((t) => new Date(t));
}
