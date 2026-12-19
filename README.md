# auroie.in v2: scroll portfolio

A personal portfolio built to be opened from an NFC card: tap, watch the hello intro, scroll the story, then go deeper on the **Work** page. *auroie* means *good will*.

**Stack:** Vite · React 19 · TypeScript · GSAP (ScrollTrigger) · Lenis (smooth scroll) · Framer Motion · React Three Fiber (the 3D hand).

## Getting started

```bash
npm install
npm run dev       # dev server, exposed on your LAN so you can test on a phone
npm run build     # type-checks, then writes the site to dist/
npm run preview   # serve the production build locally
```

Requires a recent Node.js (the toolchain uses Vite 8 and TypeScript 7).

## What's on the page

**Home (`#/`)**, top to bottom:

| # | Section | Component |
|---|---------|-----------|
| – | Hello intro (greetings in six languages) | `Intro.tsx` |
| – | Hero with the cut-out, name and résumé button | `Hero.tsx` |
| 01 | About | `About.tsx` |
| – | Stats bar | `Stats.tsx` |
| 02 | Experience: stacking cards that lead into Work | `Experience.tsx` |
| 03 | Badges (Credly, each links to its verified page) | `Badges.tsx` |
| 04 | Stack marquee | `Stack.tsx` |
| 05 | Moments: "Off the clock" bento gallery with a full-screen album | `Moments.tsx` |
| 06 | Certifications with a full-screen viewer | `Certs.tsx`, `CertViewer.tsx` |
| 07 | Contact | `Contact.tsx` |

**Work (`#/work`)**: folder-style cards grouped under **Experiences**, **Projects** and **Certifications**. Experiences and Projects stack as you scroll; tap a card to open its details. The filter chips show one category, and tapping the active chip shows everything again. "Say hello" opens an Instagram DM.

**Extras**
- `HandBuddy.tsx` / `HandScene.tsx`: a 3D hand that follows you down the page, emotes, and can be dragged anywhere. Model files are in `public/models/sexton`.
- Page transition: a burgundy curtain that wipes between Home and Work.
- Respects `prefers-reduced-motion`.

Routing is a tiny hash router in `App.tsx` (`#/` and `#/work`), so it works on any static host with no redirect rules.

## Editing content

Almost everything lives in **`src/data.ts`**:

| Export | Controls |
|--------|----------|
| `PROFILE` | Name, contact links, Instagram handle, About text |
| `STATS` | The four numbers in the stats bar |
| `EXPERIENCE` | Experience cards (home) and their detail pages (Work), including photos and notes |
| `PROJECTS` | Project cards on the Work page |
| `STACK_A`, `STACK_B` | The two marquee rows |
| `MOMENTS` | Every photo in the album, in album order |
| `CERTS` | Certificates |
| `BADGES` | Credly badges |

### Adding things

- **A moment:** drop the image in `public/img` (webp keeps it light), then add `{ src, cap }` to `MOMENTS`. New entries appear in the album. The home bento has fixed tiles, so a photo only gets its own tile if you add one in `Moments.tsx` and `styles.css`. The existing tiles find their photo by filename, so reordering `MOMENTS` is safe. Use `\n` in a caption for a line break.
- **A certificate:** put the PDF in `public/certificates/NAME.pdf`, plus `public/img/certs/NAME.webp` (full view) and `NAME-s.webp` (card thumbnail), then add `{ name, by, when, file: 'NAME' }` to `CERTS`.
- **A badge:** save the artwork to `public/img/badges/` and add its Credly badge id (the `data-share-badge-id` in Credly's embed code) to `BADGES`.
- **An experience folder:** give the job a `folder: { details, photos, note? }`. Those details and photos show on the Work page.

Other static files: `public/Aravintth_Resume.pdf`, the contact card `public/aravintth.vcf`, `public/favicon.png`, `robots.txt` and `sitemap.xml`.

## Project layout

```
src/
  App.tsx          page shell, hash routing, curtain transition, scroll bar
  data.ts          all site content
  lib.ts           Lenis setup and small helpers
  styles.css       all styles (sections are grouped by comment headers)
  components/      one file per section, plus the viewers and the 3D hand
public/            images, certificates, 3D models, résumé, vCard
```

## Deploying

`npm run build` produces a static site in `dist/`. Upload that folder to any static host (Netlify, Vercel, GitHub Pages, and so on). Because routing uses the URL hash, no rewrite rules are needed.

## NFC

Write `https://auroie.in` to the tag as a URL/NDEF record (the NFC Tools app is fine).
Tap → intro → hero → the "Save" button downloads the vCard.
