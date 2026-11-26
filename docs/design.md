# DIVI — wedding invitation site: design spec

Couple: **Pottabathini Vineeth** (S/O Aravind & Srilatha Pottabathini) and
**Ramagiri Divya Sree** (D/O Ramakrishna & AnuRadha Ramagiri). Dallas, Texas.
Hashtag `#VD`.

Approved by Sai, Nov 23, 2026. Sources: the reel research PDF (17 invite reels) and
`professional-ui-ux-for-claude.pdf` (general rules applied; its DiVa tokens are NOT used here).

## Must not look like DiVa
DiVa is dark peacock-teal + antique gold + maroon, Cormorant/EB Garamond, an intro gate,
mandala, falling petals. DIVI uses none of those: a kumkum-silk ground (not dark teal), no gate, no petals.

## v8 (Nov 26, 2026): grander, layered, moving
Sai's review of v7: the envelope and birds looked cartoonish, the names didn't really go into the
temple, section joins looked "not in sync", the cursive was too cursive.
- Envelope: maroon Kanjeevaram silk (Canva texture) with a gold zari border, gold mandala liner,
  a wax "VD" seal; screen reads "Wedding Invitation of VD", the envelope "Ramagiri & Pottabathini
  Families' Wedding Invitation". Tap: seal breaks, flap folds back in 3D, the card (the first page
  itself) slides out and zooms to fill the screen. ~2.2s. No skip link (hash links still skip).
- Hero is layered (cut from cover.webp): sky, names, temple, lotus pond L/R (sway), arch frame
  with "Om Shree Ganeshaya Namaha". Scrolling walks through the arch; the names sink behind the
  gopuram; a light bloom opens into the couple page. Birds are SVG doves/parakeets (SMIL flap +
  glide), kept to the band between the Om line and the names.
- Couple page: lamps, ground strip and lower border erased; six bells ring; the baraat (6 cut-out
  groups) steps and walks forward with the scroll; a real-petal shower plays once.
- Muhurtham and Invited-by pages removed. Celebrations are portrait cards: an original Kalyanam
  (Jeelakarra Bellam) painting for the wedding, a sunset party card with their photo for the
  reception; gold dress-code ribbons (Traditional / Indo-western); only Add to calendar + Directions.
- Photos: one ribbon with momentum (swipe/drag to speed up or reverse, eases back), pauses under
  the mouse, tap zooms the photo from where it sits. Removed photo #1 and duplicates #4, #12.
- Finale on maroon silk: Invited-by strip (Pottabathini & Ramagiri, "Please RSVP below"), gold
  countdown, the form in a gold frame; silk footer, no procession band.
- Every painted page is exactly 9:16 (cropped at the sides on tall phones) so cut-outs stay pinned;
  edges feather into one paper colour (#fbf2da, both paintings colour-matched to it).
- Fonts: Playfair Display italic for names/titles (less cursive, grander), Cormorant 500+ body.
- Groom's father: Pottabathini Arvind Kumar.

## v7 (Nov 25, 2026): painted pages, an envelope, a temple hero
Asked for: open like a wedding card (reel 1), pages in reel 2's soft hand-painted style with words
arriving together with the art, a Framer-style hero (big names gliding into a grand temple, birds at
the sides), a photo strip that pauses on hover and opens large, photos one by one below, the song,
countdown above a nicer RSVP, Telugu wedding card + party reception card with their photo blended in.
- Art: original, made in Canva in a soft pastel gouache style (no reel art, no ChatGPT crops, no
  people invented on the pages). public/art: cover (gopuram), procession, muhurtham, invited,
  card-wedding, card-reception. The Framer site's couple image is not used (not licensed).
- Pages are 9:16 paintings (`.page-art`, container queries, text in `cqw`); on desktop a tall panel
  over a blurred copy of the same art. Art and text reveal together (IntersectionObserver).
- Hero: one `--p` variable (0→1 over 230svh) scales into the gopuram while the names drift down.
- Ambience is CSS only: SVG bird flocks at the edges, drifting motes, lamp/fire glows, a sun glow.
  All off under reduced motion.
- Envelope: sealed → opening → rising → filling → gone; music starts on the tap; skipped when the
  URL has a #hash; "Skip the opening" always there.
- Palette: cream #f7efd8, ink #3e3324, rose-maroon kumkum #9c2a4b, zari #b58a3e. Fonts: Pinyon
  Script, Cormorant Garamond, Cinzel, Gurajada (Telugu).
- Venue: The Bliss at Aubrey, Aubrey, Texas. Times in config/events.ts.

## v6 (Nov 24, 2026): the entrance is one real photograph
The cut-out door never sat right on an invented background, so the opening is now a single photo of
a brass-studded double door in a carved green arch with its real walls, vault and marble step
(Unsplash rMMN2xAbTWc; green + gold echo the Kanjeevaram border). The two leaves are cut from the
same photo (traced: x 0.372–0.628, y 0.494–0.861, cusped arch) and swing open in place; the camera
then walks through into the gopuram. A kumkum-red rice-flour muggu sits on the marble step. On wide
screens a blurred copy of the photo continues it at the sides. #VD is smaller and stands on a soft
dark veil over the vault so it reads. The countdown lives in the footer.

## v5 (Nov 24, 2026): the door blends in; cooler transitions
- Doorstep: no more silk wall behind the photo. The door now glows in a dark entrance made from its
  own light (a blurred, darkened copy of the photo), stands on polished stone that reflects it, with
  the muggu poured in rice flour (SVG filter `rice-flour`: roughened edge, powder grain, dust halo).
- Opening words: just శుభ వివాహం + **#VD** (dates live on the gopuram reveal and the countdown).
  Hashtag placeholder is now #VD.
- Garlands: the words sit low, over a pre-blurred copy of the same photo (soft focus where text is).
- Exit: the film folds into a framed card while the maroon countdown band slides up over it.
- Sections reveal with scroll-driven CSS (animation-timeline: view()): silk bands open from a
  rounded sheet, cards rise with a slight tilt, the patrika unfolds. Static where unsupported.
- Nav: hamburger + slide-in drawer (like DiVa's), #VD in the middle, RSVP on the right; the bar
  hides while scrolling down.
- Countdown: its own maroon silk band with big zari numerals (no longer the same colour as Events).
- No drawn lamps or kalasam anywhere: the Muhurtham card carries a real lit kuthu vilakku photo.

## v4 (Nov 23, 2026): a photographic opening
Sai: the drawn opening still looked cartoonish; put the names on the reveal; the sandalwood was too
plain. Now: the opening film is real photography (Unsplash, credits in public/journey/CREDITS.md) —
a carved double door on the maroon silk wall (split at its seam into two leaves that swing open, the
frame is the same photo with the leaves masked out), the camera walks through into a stone temple
doorway looking down to the gopuram (slow drift), names + Pelli Muhurtham appear over it, then real
marigold-and-jasmine garlands melt in with the families' blessing. The sandalwood page carries the
same buttas as the silk, tone on tone (maroon + gold, very faint) over a woven grain.

## v3 (Nov 23, 2026): sandalwood page, painterly realism
Sai: the flat kumkum page red was "too colory" (the patterned maroon was fine) and the door art looked
cartoonish. Research (2026 wedding stationery: ivory as the season's defining base, one jewel tone as
accent, a single metallic, restraint) → the page is now **sandalwood ivory `#F4EADB`** with ink text;
the patterned maroon (`#6B0B17` + gold buttas) is used as rich bands only: the opening scene, the
families patrika, the nav and footer. Bottle-green temple-border stripes mark the band edges.
Realism without photos: shared brass/stone/leaf/flower shading (`ArtDefs`), real wood-grain and
plaster textures as rasterised tiles (`.tex-wood`, `.tex-plaster`, `.tex-stone` — cheap to scale),
carving bevels, contact shadows, lamplight blooms and floor pools, light spilling from the opening
doors, and a lamplit vignette.

## Theme v2 (Nov 23, 2026): "Kanjeevaram pattu" + an illustrated scroll journey
Sai: v1 ("Muggu at sunrise", terracotta) was "nice but basic"; wanted grander Telugu colours and an
immersive site "close to demos.riwaaz.in/rameswaram but not that much". Riwaaz scrubs ~90 video frames
on a canvas; DIVI does the same *feeling* with hand-drawn SVG layers (no AI or stock footage).

### Palette — the bride's silk (tokens in app/globals.css)
kumkum `#8E1020` body (+ deep `#6B0B17`, dark `#4A0710`) · zari gold `#D4A64A` / `#EBCB7E` / `#9C7426` ·
mango green `#1E4D2B` border stripe · turmeric `#E9A923` and marigold `#E8791E` (motifs only) ·
ivory `#FBF3E2` paper for anything read at length · teak/brass/red-oxide for the house.
Text on silk is ivory/zari-light; text on paper is ink `#2B1610` / `#654437`. Primary action: zari on
silk, kumkum on paper. Kanjeevaram temple-border stripes (`PattuBorder`) divide sections; faint gold
buttas texture the silk. Type scale, spacing, radius rules unchanged.

### The journey (components/journey) — 420svh, one sticky stage, one variable `--p`
1. Doorstep: kumkum wall with buttas, red-oxide floor, the white sikku muggu drawing itself, turmeric
   gadapa with kumkum dots, teak arched door, two brass kuthu vilakku with flickering flames. Names,
   date + time and Dallas are on this first frame (RSVP is in the nav).
2. The mango-leaf + marigold toranam swings in.  3. The doors swing open on lamplight.
4. The camera pushes through the doorway into the pelli mandapam (pillars, banana stems, kalasams,
   marigold strands, canopy with zari fringe); the Pelli Muhurtham details and the families' blessing
   appear. Then the normal page: countdown, events, patrika (families), RSVP, photos, footer.
"Skip to details" is always on screen. Reduced motion: the doorstep scene as a still first screen.

## Theme v1 (superseded): "Muggu at sunrise"
A white rice-flour muggu (sikku kolam) drawn as ONE continuous line around a dot grid — kept as the
site's motif in v2.

## Stack
Next.js 16 (App Router), React 19, Tailwind v4, Drizzle + postgres-js (PGlite locally/tests),
zod, nodemailer. Separate GitHub repo, Vercel project and database from DiVa.

## Open items (from the family)
Exact timings confirmation, both venues, photos, song, final hashtag.
