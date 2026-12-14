# Pay-per-view setup

DCW sells its own pay-per-view streams at `dcw2017.com/ppv/<event>/`.

How it works:

1. A fan clicks **Buy the stream** and pays on Square's checkout.
2. Square tells the site the payment went through. The site emails the fan a private
   viewing link (sent by Resend).
3. The link opens the player. The video is on Cloudflare Stream and only plays with a
   signed link that the site makes, so the raw video address is useless if shared.
4. A link plays on one device at a time. Opening it on a second device stops the first.
5. The same link plays the replay after the show.

The code is `worker/index.ts` (the backend), `src/pages/ppv/[slug].astro` (the page)
and `src/scripts/ppv.ts` (the player logic).

## One-time setup

Do these once, in this order. Never paste secret keys into this repo or into chat.
Secrets go only in the Cloudflare dashboard.

### 1. Cloudflare Stream

1. Cloudflare dashboard → **Stream** → turn it on.
2. Find your **customer code**: open any video or live input; its links look like
   `customer-XXXX.cloudflarestream.com`. Put `XXXX` in `STREAM_CUSTOMER_CODE` in `wrangler.jsonc`.
3. Make a **signing key** (only possible through the API). Create an API token with
   *Stream: Edit* permission, then run:

   ```
   curl -X POST https://api.cloudflare.com/client/v4/accounts/<ACCOUNT_ID>/stream/keys \
     -H "Authorization: Bearer <API_TOKEN>"
   ```

   Keep the `id` and `jwk` values from the answer for step 5. You can delete the API token afterward.

### 2. Storage for purchases (KV)

Cloudflare dashboard → **Storage & Databases → KV** → create a namespace named `dcw-ppv`.
Copy its ID into `kv_namespaces` in `wrangler.jsonc` (replace `PASTE_KV_NAMESPACE_ID_HERE`).

### 3. Square

1. Go to developer.squareup.com, sign in with the DCW Square account, and create an
   application called "DCW PPV".
2. Under **Credentials** (Production), copy the **access token** for step 5.
3. Under **Locations**, copy the location ID and put it in `SQUARE_LOCATION_ID` in `wrangler.jsonc`.
4. Under **Webhooks → Subscriptions** (Production), add one:
   - URL: `https://dcw2017.com/api/square/webhook`
   - Events: `payment.updated`
   - Copy its **signature key** for step 5.

Tip: test the whole flow first with Square's Sandbox (set `SQUARE_ENV` to `sandbox` and use
the sandbox token, location, and webhook), then switch to production.

### 4. Email (Resend)

1. Sign up at resend.com (free for 3,000 emails a month).
2. **Domains → Add domain** → `dcw2017.com`, and add the DNS records it shows in Cloudflare DNS.
3. **API Keys → Create** a key with sending access, for step 5.

### 5. Secrets in Cloudflare

Cloudflare dashboard → **Workers & Pages → dcw-website → Settings → Variables and Secrets**.
Add each of these as a **Secret**:

| Name | Value |
| --- | --- |
| `SQUARE_ACCESS_TOKEN` | Square access token (step 3) |
| `SQUARE_WEBHOOK_SIGNATURE_KEY` | Square webhook signature key (step 3) |
| `STREAM_KEY_ID` | `id` from the signing key (step 1) |
| `STREAM_JWK` | `jwk` from the signing key (step 1), exactly as given |
| `RESEND_API_KEY` | Resend API key (step 4) |

## For each pay-per-view

1. In Cloudflare Stream, create a **live input** for the show with recording on and
   **Require signed URLs** turned on. Put its server and key in the ATEM.
2. In the event's file in `src/content/events/`, add:

   ```yaml
   ppv:
     price: 11.99
     liveInput: <the live input ID>
     onSale: true
   ```

3. After the show, find the recording under the live input's videos and add
   `replay: <video ID>` under `ppv:`. Buyers' links then play the replay.

The player opens 45 minutes before bell time.
