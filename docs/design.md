# DIVI — wedding invitation site: design spec

Couple: **Pottabathini Vineeth** (S/O Aravind & Srilatha Pottabathini) and
**Ramagiri Divya Sree** (D/O Ramakrishna & AnuRadha Ramagiri). Dallas, Texas.
Hashtag `#DiVi` is a placeholder until the couple picks theirs.

Approved by Sai, Nov 23, 2026. Sources: the reel research PDF (17 invite reels) and
`professional-ui-ux-for-claude.pdf` (general rules applied; its DiVa tokens are NOT used here).

## Must not look like DiVa
DiVa is dark peacock-teal + antique gold + maroon, Cormorant/EB Garamond, an intro gate,
mandala, falling petals. DIVI uses none of those: light, bright, morning; no gate; no petals.

## Theme: "Muggu at sunrise"
A white rice-flour muggu (sikku kolam) drawn as ONE continuous line around a dot grid — the
single unbroken line is the metaphor. It draws itself once on load (the one big motion moment).
Section ornaments are small muggu that draw once when they enter view.

### Tokens (the whole system — nothing outside it)
- Colour, 60/30/10:
  - ground `#F7ECD6` (warm turmeric-cream), surface `#FDF7EA`, line `#E6D3AE`
  - terracotta `#9E3F22` (hero band + muggu ground), terracotta-deep `#7A2E18`
  - rice-white `#FFF9EE` (muggu lines on terracotta)
  - banana-leaf `#2E5B3A` — the ONE accent: RSVP buttons and primary actions only
  - turmeric `#E2A42B` — muggu dots and tiny highlights, never text
  - ink (tamarind) `#33221A`, ink-soft `#6A5244` (warm; no pure greys anywhere)
- Type: Fraunces (display), Instrument Sans (body), Gurajada (Telugu accents). Two weights each.
- Scale, base 17 / ratio 1.333: 13 · 17 · 23 · 30 · 40 · 54 · 72. Line-height 1.6 body.
- Spacing: 8px unit; section padding from {32, 48, 64, 96, 128}; card inner < gap between cards.
- One card radius (16px), one button radius (999px pill). Elevation: 1px `line` border only.
- Measure ≤ 66ch; content ≤ 1200px. Contrast ≥ 4.5:1 for all text.

## Page (single scroll, mobile-first, ordered by urgency)
1. **Hero** (terracotta band): muggu draws → "Vineeth & Divya Sree" · "Friday, 12 February 2027 ·
   11:15 AM" · "Dallas, Texas" · RSVP button. Below it a quiet countdown to the Muhurtham.
2. **Events** — not identical cards: Pelli Muhurtham is the large feature; Reception is smaller.
   - Pelli Muhurtham — Fri Feb 12 2027, 11:15 AM CST
   - Reception — Sat Feb 13 2027, 6:00 PM CST
   Venues: "Venue to be announced · Dallas, Texas" until the family sends them. Directions links
   appear only once a venue exists (no invented addresses). Add to Calendar (Google + .ics).
3. **Families** — "With the blessings of": both families, groom's and bride's sides, asymmetric.
4. **RSVP** — name, email, phone (optional), side (bride/groom, optional), per event
   yes / no / maybe + headcount, message. Designed loading, error and success states.
   Saved to Postgres (upsert by email); family email + guest confirmation via Gmail SMTP;
   CSV export at `/api/rsvps.csv?token=ADMIN_TOKEN`.
5. **Gallery** — the couple's photos (lazy, compressed, alt text). Until photos arrive the
   section shows a single "photos coming soon" panel, not fake photos.
6. **Footer** — #DiVi, families.

Sticky top bar with names monogram + RSVP button. Music: a "play our song" button, shown only once
a song file is configured. `noindex`. Respects prefers-reduced-motion (muggu shown fully drawn).

## Stack
Next.js 16 (App Router), React 19, Tailwind v4, Drizzle + postgres-js (PGlite locally/tests),
zod, nodemailer. Separate GitHub repo, Vercel project and database from DiVa.

## Open items (from the family)
Exact timings confirmation, both venues, photos, song, final hashtag.
