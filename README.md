# Diamond Championship Wrestling website

The official DCW site. Built with [Astro](https://astro.build) as a static site:
plain pages, no server or database, so there is very little to attack.
Tickets and merch go through Square's secure checkout.

## Where things live

| To change...                     | Edit this                                   |
| -------------------------------- | ------------------------------------------- |
| A wrestler's profile             | `src/content/roster/<name>.md`              |
| A show (date, venue, card)       | `src/content/events/<date>-<name>.md`       |
| Who holds a title                | `src/content/champions/<title>.md`          |
| News posts, results, podcast     | `src/content/news/<date>-<name>.md`         |
| Social links, contact email      | `src/site.config.ts`                        |
| Brand colors and fonts           | top of `src/styles/global.css`              |
| Logos and photos                 | `public/images/`                            |

Each content file starts with a block of settings between `---` lines
(name, date, and so on), followed by plain text for the bio or post.
Copy an existing file to make a new one.

Files marked `sample: true` are placeholders and should be replaced
with real info before launch.

## Running it on your own computer (optional)

1. Install [Node.js](https://nodejs.org) (the LTS version).
2. In this folder, run `npm install` once.
3. Run `npm run dev` and open http://localhost:4321.

## Publishing

The site is hosted on Cloudflare (settings in `wrangler.jsonc`) at
https://dcw2017.com. Every change saved to the `main` branch on GitHub is
built and published automatically within a minute or two.

Security headers (HTTPS-only, a strict content security policy, no
framing) are set in `public/_headers`. If you embed something new from
another website, its address must be added there or the browser will block it.

## Website forms (where submissions go)

Every form on the site (Diamond Club signup, Academy tryout application, sponsor
inquiry, Book DCW, Contact) is emailed to **fansofdcw@gmail.com** through
[Web3Forms](https://web3forms.com). Each email's subject says which form it came
from, and hitting Reply answers the person who filled it in.

To turn it on (or change the inbox): get an Access Key at web3forms.com for the
inbox, then paste it into `formKey` in `src/site.config.ts`. With no key, forms
show a "preview only" notice instead of sending.
