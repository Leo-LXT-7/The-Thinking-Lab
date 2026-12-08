# The Thinking Lab

Phase 1 foundation of The Thinking Lab — a digital learning platform built around the
idea *learn how great thinkers think*.

The first product is **The Mind of Elon Musk**: six parts, 39 chapters, 61 sections, and
seven illustrations. The second volume, **The Mind of Steve Jobs**, adds five parts,
18 chapters, and a conclusion. Each original self-contained reading edition is preserved at
the repository root (`The-Mind-of-Elon-Musk.html`, `The-Mind-of-Steve-Jobs.html`); the
platform renders the same books through a reusable library, detail page, and reader.

## Stack

- React 19 + TypeScript
- Vite 8
- React Router 7
- No backend, database, authentication, or paid services

Reading progress and reader theme live in `localStorage`.

## Getting started

Requires Node 22+ and npm.

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # type-check and production build
npm run preview    # serve the production build
```

Both servers listen on the local network. To read on a phone, connect it to the same
Wi-Fi and open the Network URL Vite prints (for example `http://192.168.1.11:4173` for
the preview or `http://192.168.1.11:5173` for the dev server). The address can change
with the network; the printed Network URL is always current.

## Scripts

| Script | Purpose |
| --- | --- |
| `npm run dev` | Local development server |
| `npm run build` | Type-check and build to `dist/` |
| `npm run preview` | Preview the production build |
| `npm run extract:book` | Rebuild the content layer from the original HTML |
| `npm run check:content` | Assert every word of the original book is preserved |
| `npm run verify:ui` | Browser checks and screenshots (needs `npm run preview` running) |

`verify:ui` uses the local Chrome installation and writes screenshots to `.screenshots/`.

## Project structure

```text
src/
  components/          Shared platform chrome, the book cover object, the feedback button
  config/site.ts       Feedback endpoint keys (empty = preview mode)
  content/
    books.ts           Book discovery and reader content assembly
    bookExtras.ts      Hand-written detail-page copy, keyed by slug
    the-mind-of-elon-musk/
      meta.json        Title, description, parts, chapters, sections, stats
      cover.html       Book opening, extracted from the original
      parts/p1..p6.html
      end.html         Final reflection, sources, colophon
  lib/
    progress.ts        Reading progress and reading-time helpers
    usePageTitle.ts
  pages/               Home, Library, Book detail, Reader, 404
  reader/book.css      Original paper-edition styles, scoped to .reader-scope
  reader/naval.css     Hand-written styles for the reading-system edition,
                       scoped by .reader-scope[data-book=…]
  styles/              Platform design system and reader chrome additions
public/book-assets/    Extracted book images
scripts/               Extraction, content integrity, and browser verification
```

## Content pipeline

The published HTML is the source of truth for the book text. The extraction script:

1. Reads the `<main>` content from the book's source HTML.
2. Splits it into the cover, the numbered parts (plus any conclusion), and end notes.
3. Extracts and deduplicates the embedded images into `public/book-assets/`.
4. Builds `meta.json` (parts, chapters, sections, word counts, reading time).
5. With `--css`, copies the original reader CSS scoped to `.reader-scope`.

Each entry in `scripts/books.mjs` declares a `structure`. The default, `paper`, is the
`<div class="col">` / `.part` / `.ch` markup of Volumes One and Two. Volume Three uses
`v2`: it writes straight into `<main>`, keeps an in-body contents page (dropped, because
the reader sidebar replaces it), closes every part with its own conclusion, and puts the
editorial note in a `<footer>` inside `<main>`. Each part opens with an unnumbered
introduction chapter, so the manifest counts 24 numbered chapters; the edition also ships
without per-part photography.

Run it per book:

```bash
npm run extract:book                                  # the first book (Elon Musk)
npm run extract:book -- the-mind-of-steve-jobs        # a specific book
npm run extract:book -- the-mind-of-steve-jobs --css  # also regenerate the shared reader CSS
```

`src/reader/book.css` is shared by every paper-edition volume and generated from the
reference book, so only pass `--css` when that reference design changes. `v2` books are
refused by `--css`; their look lives in a hand-written sheet (`src/reader/naval.css`)
scoped by the reader's `data-book` attribute, which re-dresses the edition's own section
vocabulary (`.part-head`, `.chap`, `.sec`, `.take`, `.src`, `.coda`) in the platform's
paper tokens.

`npm run check:content` compares the normalized text of the extracted fragments with the
original body for every extracted book and must pass before content changes ship.

## Adding another book

The self-contained source HTML lives at the repository root as
`The-Mind-of-<Name>.html` (ASCII kebab-case; `The-Mind-of-Elon-Musk.html`,
`The-Mind-of-Steve-Jobs.html`, `The-Mind-of-Naval-Ravikant.html`). The extraction scripts
read that path directly, so keep the name in ASCII.

1. Register the book in `scripts/books.mjs` (source file, volume label, and `structure`:
   `paper` or `v2`) and run `npm run extract:book -- <slug>`.
2. Add a folder under `src/content/` named after the book slug with:
   - `meta.json` following the shape of the existing file
   - `cover.html`, `end.html`, and `parts/p1.html`, `p2.html`, …
3. Put its images under `public/book-assets/<slug>/`.
4. The registry in `src/content/books.ts` discovers the folder automatically via
   `import.meta.glob`, sorts the shelf by volume label, and the reader assembles
   fragments from `meta.json` part IDs.

The reader, routes, and book detail page pick up a new folder automatically. Home and
Library iterate every live volume, so a new book needs no storefront edit; planned
volumes are placeholders, clearly labelled, and come from `upcomingVolumes` in
`src/content/books.ts`.

## Reader

The reader keeps the original paper-edition design and adds:

- Fixed reading progress bar, saved locally
- Furthest-point progress (scrolling back does not erase it)
- Continue reading / resume position on the book detail page
- Part-level table of contents that expands to the active part's chapters
- Night mode, mobile contents drawer, back to top

The reader route is `/read/the-mind-of-elon-musk`; part and chapter anchors are stable.

## Not in Phase 1

Accounts, membership, payments, quizzes, community features, analytics, AI Coach, a CMS,
and any backend infrastructure are deliberately out of scope. The platform labels them as
in development or planned rather than pretending they exist.

## Feedback form

A floating **Feedback** button sits on every platform page (Home, Library, book detail) and
opens a short form. Messages are posted to a hosted [Web3Forms](https://web3forms.com)
endpoint, so the site stays static and stores nothing itself. The immersive reader has no
feedback entry by design.

To connect it:

1. Create a form at Web3Forms and copy its access key.
2. Put the key in `src/config/site.ts` → `feedback.accessKey`.
3. Optional: add a Cloudflare Turnstile site key to `feedback.turnstileSiteKey`. The widget
   is loaded on demand and its token is forwarded as `cf-turnstile-response`.

Until an access key is present the form runs in preview mode: it validates the message, then
says the form is not connected instead of pretending to send.

## Original assets

`The-Mind-of-Elon-Musk.html` and `The-Mind-of-Elon-Musk.docx` are never modified by the
app or the extraction script. The DOCX remains the manuscript source; the HTML remains the
published text used for Phase 1.

