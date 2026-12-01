# VDraasinaKatha — Vineeth & Divya Sree's wedding invitation

A one-page invitation and RSVP site in soft, hand-painted South Indian pages. A maroon-silk
envelope sealed with a wax "VD" opens on tap (and starts "Seetha Kalyanam"); "Divya Sree weds
Vineeth" sinks behind the gopuram as you scroll; the baraat walks under ringing bells; printed
cards for the Muhurtham (Fri 12 Feb 2027, from 9:30 AM, Muhurtham 11:33 AM, Traditional) and the
Reception (Sat 13 Feb 2027, 6:30 PM, Indo-western) at The Bliss at Aubrey, Texas; a swipeable
photo ribbon; and the RSVP on maroon silk. Design decisions: [docs/design.md](docs/design.md).

Next.js 16 · React 19 · Tailwind v4 · Drizzle + Postgres · Gmail SMTP.

## Edit the content

Everything a family might change lives in two files:

- `config/site.ts` — names, parents, hashtag, song.
- `config/events.ts` — dates, times, venues. While `venueName` is empty the site says
  "Venue to be announced" and hides the directions button.

Photos: the photo ribbon is simply every image in `public/gallery/`. To change it, add or
delete files there, commit and push; the next deploy shows exactly what's in the folder.
No code to edit, and no numbers left behind. Any JPG/PNG/WEBP straight off a phone or
camera works (the site makes small web copies itself). They show in filename order, so
name them `01-...`, `02-...`; the words after the number describe the photo for screen
readers (`07-their-hands-with-the-engagement-rings.webp`).

Link preview picture (what WhatsApp/iMessage show when the link is shared): put your picture in
`public/` (for example `public/share/couple.jpg`, ideally a JPG about 1200×630 px and under ~300 KB), then in
`app/layout.tsx` change `images: ["/art/cover.webp"]` (inside `openGraph`) to that path without `public`,
e.g. `images: ["/share/couple.jpg"]`, and push. WhatsApp caches previews, so after a change share the link
as `https://vd-gilt.vercel.app/?v=2` (any new number) to see the new picture straight away.

Song: an MP3 in `public/audio/`, then set
`SITE.song` — the "Play our song" button appears by itself.

## Run it locally

```bash
npm install
npm run dev
```

No database needed locally: without `DATABASE_URL` a file-backed PGlite database is used.

```bash
npm test          # vitest
npm run lint
npm run typecheck
```

## Deploy (GitHub + Vercel)

1. Create an **empty** GitHub repo (no README), then from this folder:
   `git remote add origin git@github.com:<you>/<repo>.git && git push -u origin main`
2. In Vercel: **Add New → Project → Import** that repo. Framework is detected.
3. In the new Vercel project: **Storage → Create → Neon (Postgres)** and connect it.
   That sets `DATABASE_URL`; the build applies the database migrations itself.
4. **Settings → Environment Variables** (see `.env.example`): `NEXT_PUBLIC_SITE_URL`,
   `GMAIL_USER`, `GMAIL_APP_PASSWORD`, `RSVP_NOTIFY_EMAIL`, `ADMIN_TOKEN`. Redeploy.

## RSVPs

- **Guests** get a designed thank-you email (animated floral header, their answers, event cards
  with dress codes, Add to calendar and Directions). Replies close Friday, 29 January 2027.
- **The family** (`RSVP_NOTIFY_EMAIL`) gets every reply with running totals (people per event,
  veg / non-veg plates, bride's / groom's side) plus a link to the private guest list and its password.
- **Guest list:** `https://<site>/guests`, password = `ADMIN_TOKEN`. Live totals, search, filters,
  and a spreadsheet download.
- **Reminder:** one "the wedding month is here" email on 1 Feb 2027 at 9:00 AM Central to everyone who
  said yes or maybe (Vercel Cron, needs `CRON_SECRET`). Each guest gets it once. To check who would get it:
  `https://<site>/api/reminders/send?dry=1` while signed in to the guest list.
- **Email previews:** `https://<site>/api/email-preview?kind=guest|family|reminder|regrets` (signed in).

- Every RSVP is saved (one row per email; sending again updates it), the family gets an
  email, and the guest gets a thank-you confirmation.
- Download them all: `https://<site>/api/rsvps.csv?token=<ADMIN_TOKEN>` (last row = totals).

The site asks search engines not to index it.
