const TZ = 'America/Chicago';
export const fmt = (d: Date, opts: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('en-US', { timeZone: TZ, ...opts }).format(d);
export const month = (d: Date) => fmt(d, { month: 'short' });
export const day = (d: Date) => fmt(d, { day: 'numeric' });
export const weekday = (d: Date) => fmt(d, { weekday: 'long' });
export const time = (d: Date) => fmt(d, { hour: 'numeric', minute: '2-digit' });
export const longDate = (d: Date) => fmt(d, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
export const initials = (name: string) => name.replace(/^The\s+/i, '').split(/\s+/).filter((w) => /^[a-z0-9]/i.test(w)).map((w) => w[0]).join('').slice(0, 2).toUpperCase();
// For dates without a time (news posts, title wins): read them as calendar dates
const utc = (d: Date, opts: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', ...opts }).format(d);
export const shortDate = (d: Date) => utc(d, { month: 'short', day: 'numeric', year: 'numeric' });
export const monthYear = (d: Date) => utc(d, { month: 'short', year: 'numeric' });
