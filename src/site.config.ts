// Site-wide settings. Edit these values to change them everywhere.
export const site = {
  name: 'Diamond Championship Wrestling',
  short: 'DCW',
  tagline: 'Where legends are cut.',
  description:
    "Diamond Championship Wrestling: South Alabama's home for live, family-friendly professional wrestling since 2017. Tickets, DCW Synergy, merch and the Diamond Mine Wrestling Academy.",
  founded: 2017,
  arena: 'Bullet Bob Armstrong Memorial Arena',
  city: 'Bayou La Batre, Alabama',
  handle: '@DCW2017',
  // Square links (paste real ones here once created in Square)
  shopLink: '#',
  // One Square ticket link shared by every regular Synergy show.
  // PPVs and special events use their own ticketLink in their event file.
  synergyTicketLink: '',
  // Social links: leave '' to hide an icon
  socials: {
    facebook: 'https://facebook.com/',
    instagram: 'https://instagram.com/',
    tiktok: 'https://tiktok.com/',
    youtube: 'https://youtube.com/',
    x: '',
  },
  email: 'fansofdcw@gmail.com',
};

// Sponsorship contact and packet
export const sponsor = {
  contactName: 'Brent Ladnier',
  contactTitle: 'Owner, Diamond Championship Wrestling',
  phone: '(251) 709-1515',
  packet: '/downloads/DCW-Sponsorship-Package-2027.pdf',
};

// DCW Synergy, the weekly show on YouTube
export const synergy = {
  day: 2, // 0 = Sunday, 1 = Monday, 2 = Tuesday ...
  hour: 19, // 7 PM
  minute: 0,
  timeZone: 'America/Chicago',
  label: 'Tuesdays · 7 PM Central',
  youtubeChannel: 'https://youtube.com/', // paste the DCW channel link
  // Newest episodes first. The id is the part after "v=" in a YouTube link.
  episodes: [
    // { id: 'dQw4w9WgXcQ', title: 'Synergy Ep. 48', date: '2026-12-08' },
  ] as { id: string; title: string; date: string }[],
};

export const nav = [
  { label: 'Events', href: '/events/' },
  { label: 'Watch', href: '/watch/' },
  { label: 'Roster', href: '/roster/' },
  { label: 'Champions', href: '/champions/' },
  { label: 'Shop', href: '/shop/' },
  { label: 'Academy', href: '/academy/' },
  { label: 'News', href: '/news/' },
  { label: 'Sponsors', href: '/sponsors/' },
  { label: 'About', href: '/about/' },
];
