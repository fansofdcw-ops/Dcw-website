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
  // Every website form (Diamond Club signup, academy tryouts, sponsor
  // inquiries, booking, contact) is emailed to fansofdcw@gmail.com through
  // Web3Forms. Paste the Access Key that Web3Forms emailed to that inbox
  // between the quotes. Leave it '' and the forms only show a preview notice.
  // (This key is safe to be public: it can only send mail TO that inbox.)
  formKey: '89b88040-7485-478d-aad1-ca876ee4ad2e',
};

// Notable names who have worked with DCW. `core` = the names in the sponsorship packet
// (shown on the Sponsors page); the About page shows everyone. `note` shows smaller under the name.
export const notable: { name: string; note?: string; core?: boolean }[] = [
  { name: 'Scott Armstrong', core: true },
  { name: 'Brian Armstrong', note: 'Road Dogg', core: true },
  { name: 'Dr. Tom Prichard', core: true },
  { name: 'Al Snow', core: true },
  { name: 'Mick Foley', core: true },
  { name: 'Marcel Pringle', core: true },
  { name: 'Tommy Dreamer' },
  { name: 'Rock n Roll Express', note: 'Ricky Morton & Robert Gibson' },
  { name: 'Honky Tonk Man' },
  { name: 'Low Ki' },
  { name: 'Brian Cage' },
  { name: 'Chris Masters' },
  { name: 'Alisha Edwards' },
  { name: 'Malia Hosaka' },
  { name: 'Ace Austin' },
  { name: 'KJ Orso', note: 'fka Fuego Del Sol' },
  { name: 'Mason Rook', note: 'fka Will Kroos' },
  { name: 'Kamille Brickhouse' },
  { name: '"Action" Mike Jackson' },
];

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
  // Episodes taped at a show start airing this many Tuesdays later (1 = skip the first Tuesday).
  // e.g. taped Fri Jan 8 -> airs Tue Jan 19 and Tue Jan 26.
  skipTuesdays: 1,
  youtubeChannel: 'https://www.youtube.com/@dcw-tv',
  // Newest episodes first. The id is the part after "v=" in a YouTube link.
  episodes: [
    { id: 'sKHiFhvz7JM', title: 'Synergy Ep. 24', date: '2026-11-24' },
    { id: 'I5lO1TATFII', title: 'Synergy Ep. 23', date: '2026-11-17' },
    { id: 'ZAUYo4YimFU', title: 'Synergy Ep. 22', date: '2026-11-10' },
    { id: 'bg1MkWDhur4', title: 'Synergy Ep. 21', date: '2026-11-03' },
    { id: 'EfVACk7_tek', title: 'Synergy Ep. 20', date: '2026-09-03' },
    { id: 'fgn0UR-CmZA', title: 'Synergy Ep. 19', date: '2026-09-01' },
    { id: 'DISLYjjN2bQ', title: 'Synergy Ep. 18', date: '2026-08-27' },
    { id: 'gyBUCXolSMg', title: 'Synergy Ep. 17', date: '2026-08-25' },
    { id: '9yj-jrsdG8s', title: 'Synergy Ep. 16', date: '2026-08-20' },
    { id: '41SyX-m7lac', title: 'Synergy Ep. 15', date: '2026-08-19' },
    { id: 'y5vW54mPm_w', title: 'Synergy Ep. 14', date: '2026-05-26' },
    { id: '2ZGJK5tlP8I', title: 'Synergy Ep. 13', date: '2026-05-19' },
    { id: '99-kTPU4Hm8', title: 'Synergy Ep. 12', date: '2026-04-28' },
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

// Sponsor logos shown under "Proudly supported by" on the home page, in this order.
// To add one: put the logo in public/images/sponsors/, then add a line below.
// `bg` = the logo's own background color, so the tile around it blends in.
// `link` (optional) = the sponsor's website; leave it out for no link.
export const sponsorLogos: { name: string; logo: string; bg: string; link?: string }[] = [
  { name: 'Big Bad Breakfast', logo: '/images/sponsors/big-bad-breakfast.webp', bg: '#75253e' },
  { name: 'The Stables Bar, Mobile AL', logo: '/images/sponsors/the-stables-bar.webp', bg: '#a7a5a6' },
  { name: 'AOTCS', logo: '/images/sponsors/aotcs.webp', bg: '#ffffff' },
  { name: '97.5 WABD', logo: '/images/sponsors/wabd-975.webp', bg: '#2b282a' },
];
