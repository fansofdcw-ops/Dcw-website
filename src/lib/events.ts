import { getCollection, type CollectionEntry } from 'astro:content';

// A show counts as "over" 4 hours after bell time.
export const SHOW_LENGTH_MS = 4 * 60 * 60 * 1000;
export const endsAt = (e: CollectionEntry<'events'>) => new Date(+e.data.date + SHOW_LENGTH_MS);

// Real events only: anything marked `sample: true` is hidden from the site.
export async function getEvents() {
  const all = (await getCollection('events')).filter((e) => !e.data.sample);
  const now = Date.now();
  const upcoming = all.filter((e) => +endsAt(e) > now).sort((a, b) => +a.data.date - +b.data.date);
  const past = all.filter((e) => +endsAt(e) <= now).sort((a, b) => +b.data.date - +a.data.date);
  return { all, upcoming, past };
}
