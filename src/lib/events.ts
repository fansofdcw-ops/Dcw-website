import { getCollection, type CollectionEntry } from 'astro:content';
import { site } from '../site.config';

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
