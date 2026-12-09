# The Thinking Lab

**Learn How Great Thinkers Think.**

A digital reading platform about *how* remarkable people reason, decide, and
solve problems — not just what they achieved. Five volumes, roughly 112,000
words, free to read with no account.

**Live:** https://the-thinking-lab.pages.dev

## The idea

Most writing about successful people stops at biography: what happened, in order.
This platform starts one layer down and asks what was actually going on in the
thinking — the models, the trade-offs, the habits of attention — and then gives
you something to practice.

Each volume is a self-contained reading edition, published in an immersive
reader that keeps the feel of a paper book: serif type, warm paper, hairlines,
no clutter.

## The library

| Volume | Book | Parts | Chapters | Words | Reading time |
| --- | --- | --- | --- | --- | --- |
| One | The Mind of Elon Musk | 6 | 39 | 22,202 | 99 min |
| Two | The Mind of Steve Jobs | 5 | 18 | 20,104 | 89 min |
| Three | The Mind of Naval Ravikant | 6 | 24 | 26,795 | 119 min |
| Four | The Mind of Charlie Munger | 5 | 20 | 25,070 | 111 min |
| Five | The Mind of Cristiano Ronaldo | 7 | 35 | 16,414 | 73 min |

## What you can do

- **Home** — the brand statement and the shelf of five volumes.
- **Library** — every volume with title, subject, length, and reading time.
- **Book detail** — cover, description, the three themes the book works through,
  chapter list with deep links, and a Start / Continue / Read again button.
- **Reader** — one continuous document per book: part and chapter navigation,
  progress that survives a refresh, resume where you stopped, day and night
  themes, mobile contents drawer, back to top.
- **Wisdom** — five figures, each with bilingual quotes, an attributed source,
  and a copy button per quote.
- **Resources** — seven hand-picked English-learning tools, each linked straight
  to its official product page.

## Stack

React 19 · TypeScript (strict) · Vite 8 · React Router 7 · plain CSS.

No backend, database, authentication, or paid service. Reading progress and the
reader theme live in `localStorage`; feedback posts to a hosted form endpoint.

## Run it locally

Requires **Node 22+** and npm.

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # type-check and build to dist/
npm run preview    # serve the production build on 4173
```

Both servers listen on the local network, so a phone on the same Wi-Fi can open
the Network URL Vite prints. That address changes with the network; the printed
one is always current.

`npm run build` runs `tsc --noEmit` first, so a type error fails the build rather
than shipping.

## Project layout

```text
src/
  components/        Platform chrome, book cover, feedback button
  config/site.ts     Feedback form keys
  content/
    books.ts         Book discovery (glob import) and volume ordering
    bookExtras.ts    Book detail copy, keyed by slug
    shelfProfiles.ts Home shelf copy, keyed by slug
    wisdom.ts        People, quotes, sources
    resources.ts     The seven resources
    <slug>/          Generated: meta.json, cover, parts, end
  lib/               Reading progress and title helpers
  pages/             Home, Library, Book, Reader, Wisdom, Resources, 404
  reader/            Reader styles; one hand-written sheet per special edition
  styles/            Design tokens and platform CSS
public/
  book-assets/       Extracted book imagery
  resource-assets/   Resource icons
  _redirects         SPA fallback for static hosting
scripts/             Extraction, content integrity, browser verification
```

## How content works

The self-contained HTML files at the repository root are the source of truth.
A build-time script (`scripts/extract-book.mjs`) reads each one, splits it into a
cover, its parts, and closing notes, extracts the images, and writes
`src/content/<slug>/meta.json` plus the HTML fragments the reader assembles.

Four markup families are supported, declared per book in `scripts/books.mjs`:
the original paper edition, the reading-system edition, the compiled single-file
edition, and the workbook edition. Two of them get their own hand-written
stylesheet (`src/reader/naval.css`, `ronaldo.css`); the rest reuse the shared
`book.css`.

Nothing generated is edited by hand. Change the source HTML, re-run extraction,
then run `npm run check:content` — it asserts every word of the original is still
present.

## Adding a volume

1. Drop `The-Mind-of-<Name>.html` at the repository root (ASCII kebab-case).
2. Register it in `scripts/books.mjs` with its volume label and markup family.
3. Run `npm run extract:book -- the-mind-of-<name>`.
4. Add the shelf line in `src/content/shelfProfiles.ts` and the detail copy in
   `src/content/bookExtras.ts`.
5. `npm run build`, then check Library, the detail page, and the reader.

Routes and navigation are generated from the content folder, so no page file
needs editing.

## Deployment

Hosted on Cloudflare Pages, connected to `main` on GitHub. Every push builds and
publishes.

| Setting | Value |
| --- | --- |
| Build command | `npm run build` |
| Output directory | `dist` |
| Environment variable | `NODE_VERSION=22` |

`public/_redirects` rewrites unknown paths to `index.html`, which is what makes
direct links to `/library` or `/read/:slug` work. Removing it breaks refresh on
every route except the home page.

## Boundaries

- No accounts, payments, or sync. Progress is per browser and per device.
- The feedback form is wired to Web3Forms but has no access key configured yet,
  so it currently validates and reports that it is not connected rather than
  faking a send. Adding `feedback.accessKey` in `src/config/site.ts` turns it on.
- Planned modules — My Learning, Think & Practice, AI Coach — are not built and
  are not described as available anywhere in the product.

## Assets and rights

Book text and imagery were produced for this project; the original standalone
HTML editions remain unmodified at the repository root and are the editorial
source. Wisdom quotes carry their source and a verification status in
`src/content/wisdom.ts`. Resource names and icons belong to their respective
owners and are used to link to their official pages.