// Works out who holds a title. `holder` in a champions file is either one
// roster file name ("ace-lee"), a tag team with its own roster page
// ("lone-wolves"), two partners joined with " & " ("uncle-earl & aaron-stone"),
// or just a plain name for someone not on the roster.
import type { CollectionEntry } from 'astro:content';

type Wrestler = CollectionEntry<'roster'>;

export function resolveHolder(holder: string, byId: Record<string, Wrestler>) {
  const single = byId[holder];
  if (single) return { name: single.data.name, members: [single], link: `/roster/${single.id}/` };
  const parts = holder.split(/\s*&\s*/).map((p) => p.trim());
  const members = parts.map((p) => byId[p]).filter(Boolean);
  if (parts.length > 1 && members.length === parts.length) {
    return { name: members.map((m) => m.data.name).join(' & '), members, link: null };
  }
  return { name: holder, members: [] as Wrestler[], link: null };
}
