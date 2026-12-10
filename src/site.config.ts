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
  // Square checkout links shared by EVERY regular Synergy show, one per seat type.
  // Names must match the tiers in the event files. Only the next Synergy show
  // shows these buttons (presale tracking). PPVs and special events use their own links.
  synergyTickets: {
    'General Admission': 'https://checkout.square.site/buy/YPH7PCSKTNAXM2YZJVP7JTBR',
    'Ringside': 'https://checkout.square.site/buy/NDN2AJDSYI7N4KPXLW6H7NMR',
    'VIP Table': 'https://checkout.square.site/buy/NXNFRQKEYIOH4QAOMWVC3GHT',
  } as Record<string, string>,
  // Social links: leave '' to hide an icon
  socials: {
    facebook: 'https://www.facebook.com/DCW2017/',
    instagram: 'https://www.instagram.com/diamond_championship_wrestling',
    tiktok: 'https://www.tiktok.com/@dcw_tiktok',
    x: 'https://x.com/dcw2017',
    youtube: 'https://www.youtube.com/@dcw-tv',
  },
  email: 'fansofdcw@gmail.com',
};

// How each social network's name is shown on the site
export const socialLabels: Record<string, string> = { facebook: 'Facebook', instagram: 'Instagram', tiktok: 'TikTok', x: 'X', youtube: 'YouTube', twitch: 'Twitch', patreon: 'Patreon', snapchat: 'Snapchat' };

// Sponsorship contact and packet
export const sponsor = {
  contactName: 'Brent Ladnier',
  contactTitle: 'Owner, Diamond Championship Wrestling',
  phone: '(251) 709-1515',
  packet: '/downloads/DCW-Sponsorship-Package-2027.pdf',
  // Square sign-up links for each package (leave '' to send people to the inquiry form instead)
  links: {
    'Diamond Select': 'https://square.link/u/Xc9WfcoC',
    'Diamond Signature': 'https://square.link/u/6sXsVwXm',
    'Diamond Premier': 'https://square.link/u/jHzeXPeF',
    'PPV Title Sponsor': 'https://square.link/u/FhpIewXF',
    'Next Generation Partner': 'https://square.link/u/UTd84z0A',
    'Program Partner': 'https://square.link/u/jm3r7owj',
  } as Record<string, string>,
};

// Diamond Mine Wrestling Academy
export const academy = {
  monthlyLink: 'https://square.link/u/fsUZ63nh', // Square link for monthly academy dues
};

// DCW Synergy, the weekly show on YouTube
export const synergy = {
  day: 2, // 0 = Sunday, 1 = Monday, 2 = Tuesday ...
  hour: 19, // 7 PM
  minute: 0,
  timeZone: 'America/Chicago',
  label: 'Tuesdays · 7 PM Central',
  youtubeChannel: 'https://www.youtube.com/@dcw-tv',
  // Newest episodes first. The id is the part after "v=" in a YouTube link.
  episodes: [
    // { id: 'dQw4w9WgXcQ', title: 'Synergy Ep. 48', date: '2026-12-08' },
  ] as { id: string; title: string; date: string }[],
};

// Pay-per-view replays on the Watch page. These stay up permanently; newest first.
// embed = the Dacast iframe "src" link for the replay.
export const replays: { title: string; date: string; embed: string }[] = [
  { title: 'All Sales Final 3', date: '2026-11-28', embed: 'https://iframe.dacast.com/vod/761a272c-dd65-f061-e626-902da1dba94b/4a6aeced-d741-4c14-700b-074132637978' },
];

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
