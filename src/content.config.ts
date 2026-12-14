// Defines the kinds of content the site has. Each folder in src/content
// holds one file per item (one wrestler, one show, one title, one post).
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const roster = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/roster' }),
  schema: z.object({
    name: z.string(),
    nickname: z.string().optional(),
    division: z.enum(['Men', 'Women', 'Tag Team', 'Officials']),
    role: z.string().optional(),
    hometown: z.string().optional(),
    height: z.string().optional(),
    weight: z.string().optional(),
    finisher: z.string().optional(),
    photo: z.string().optional(), // path under /public, e.g. /images/roster/name.webp
    accent: z.string().default('#1571C6'),
    titles: z.array(z.string()).default([]),
    socials: z
      .object({
        instagram: z.string().optional(),
        x: z.string().optional(),
        tiktok: z.string().optional(),
        youtube: z.string().optional(),
      })
      .default({}),
    merchLink: z.string().optional(),
    featured: z.boolean().default(false),
    order: z.number().default(100),
    sample: z.boolean().default(false),
  }),
});

const events = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/events' }),
  schema: z.object({
    title: z.string(),
    kind: z.enum(['Live Event', 'PPV']).default('Live Event'),
    date: z.coerce.date(), // bell time, local
    streamLink: z.string().optional(), // PPV livestream link
    // In-house pay-per-view (sold on dcw2017.com/ppv/<event>/). Leave out to use streamLink instead.
    ppv: z
      .object({
        price: z.number().default(11.99), // stream price in dollars
        liveInput: z.string().optional(), // Cloudflare Stream live input ID (from the Stream dashboard)
        replay: z.string().optional(), // Cloudflare Stream video ID of the recording, once it exists
        onSale: z.boolean().default(true), // false = hide the Buy button
      })
      .optional(),
    tapings: z.number().default(2), // Synergy episodes taped at this show
    doors: z.string().optional(),
    venue: z.string(),
    city: z.string(),
    address: z.string().optional(),
    ticketLink: z.string().optional(), // Square payment link
    vipLink: z.string().optional(), // optional VIP / guest-experience Square link (second button)
    vipLabel: z.string().optional(), // button text for vipLink
    priceFrom: z.number().optional(),
    prices: z.array(z.object({ tier: z.string(), price: z.number(), link: z.string().optional() })).default([]), // link = Square checkout for that seat type
    admission: z.string().optional(), // e.g. "Free with an unopened toy ($10+ value)"
    flyer: z.string().optional(), // path under /public, e.g. /images/events/name.webp
    partners: z.array(z.string()).default([]), // sponsors shown on the event page
    card: z
      .array(z.object({
          match: z.string(), // "Name vs Name" (add more "vs Name" for 3+ way matches)
          stipulation: z.string().optional(),
          title: z.boolean().default(false),
          winner: z.string().optional(), // after the show: the winner, spelled exactly as in `match`
          result: z.string().optional(), // after the show: e.g. "No Contest", "New Tag Team Champions"
        }))
      .default([]),
    sample: z.boolean().default(false),
  }),
});

const champions = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/champions' }),
  schema: z.object({
    title: z.string(),
    subtitle: z.string().optional(),
    holder: z.string(), // roster file name (slug) or plain name
    since: z.coerce.date().optional(),
    // Past holders, newest first
    history: z
      .array(z.object({ holder: z.string(), won: z.coerce.date(), lost: z.coerce.date().optional(), note: z.string().optional() }))
      .default([]),
    order: z.number().default(100),
    sample: z.boolean().default(false),
  }),
});

const news = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/news' }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    summary: z.string(),
    kind: z.enum(['News', 'Results', 'Podcast']).default('News'),
    sample: z.boolean().default(false),
  }),
});

const merch = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/merch' }),
  schema: z.object({
    name: z.string(),
    price: z.number(),
    image: z.string().optional(), // path under /public
    squareLink: z.string().default(''), // Square payment link or Buy Button link ('' = not on sale online yet)
    priceNote: z.string().optional(), // e.g. "S–XL $20 · 2XL–4XL $25"
    sizes: z.array(z.string()).default([]),
    sizeLinks: z.array(z.object({ size: z.string(), price: z.number(), link: z.string() })).default([]), // one Square link per size
    note: z.string().optional(), // small print under the price
    description: z.string().optional(),
    optionLabel: z.string().default('size'), // "Pick your ___ to buy"
    tag: z.string().optional(), // e.g. "New", "Limited"
    wrestler: z.string().optional(), // roster file name, links the item to a profile
    order: z.number().default(100),
    sample: z.boolean().default(false),
  }),
});

export const collections = { roster, events, champions, news, merch };
