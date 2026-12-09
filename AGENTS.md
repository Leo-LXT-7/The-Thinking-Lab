# AGENTS.md — The Thinking Lab

Highest-priority rule file for this repository. Read it before touching code.
It records durable decisions and constraints, not task logs. When a request
conflicts with a rule here, say so instead of silently breaking the contract.

## Product

- **What:** an English-language digital reading platform about how great thinkers
  reason, decide, and solve problems.
- **Slogan:** Learn How Great Thinkers Think.
- **Audience:** curious professionals, lifelong learners, entrepreneurs, English learners.
- **Shape:** static single-page app. No backend, database, accounts, payments, CMS, or API.
- **State:** five volumes live, roughly 112,000 words, free and accountless to read.

## Roadmap

Directional, not committed. Do not build any of these without explicit approval.

| Module | Purpose | Status |
| --- | --- | --- |
| Home | Brand statement and shelf | Live |
| Library | Five volumes with metadata | Live |
| Reader | Immersive reading, TOC, progress, themes | Live |
| Wisdom | Five figures, bilingual quotes, sources | Live |
| Resources | Seven curated English-learning tools | Live |
| My Learning | Reading history, bookmarks, notes | Not started |
| Think & Practice | Quizzes, exercises, review | In development |
| AI Coach | AI learning assistant | In development |
| Accounts & payments | Membership, paid content, analytics | Not started |

## Live deployment

| Item | Value |
| --- | --- |
| Site | https://the-thinking-lab.pages.dev |
| Repo | `git@github.com:Leo-LXT-7/The-Thinking-Lab.git` |
| Branch | `main` — every push triggers a production build |
| Host | Cloudflare Pages, project `the-thinking-lab` |
| Build command | `npm run build` |
| Output directory | `dist` |
| Env var | `NODE_VERSION=22` |

`public/_redirects` contains `/* /index.html 200`. It is what stops deep links
(`/library`, `/read/:slug`) from 404-ing on refresh. Never delete it, and confirm
it still lands in `dist/_redirects` after a build.

## Feedback

`src/components/FeedbackButton.tsx` posts to Web3Forms; the access key lives in
`src/config/site.ts` and is public by design (it ships in the bundle).

Keep the payload a multipart `FormData`. Posting a JSON body adds a CORS
preflight, the endpoint's edge protection answers that `OPTIONS` with a
challenge page, and the browser reports it as a CORS failure — a bug that only
shows up in a real browser. Verified working on the production domain.

Turnstile stays off until spam actually appears. Enabling it needs the site key
here *and* the matching secret enabled in the Web3Forms dashboard; half of that
pair blocks real readers.

## Stack (fixed)

React 19.3 · TypeScript 7 (strict, `noUnusedLocals`, `noUnusedParameters`) ·
Vite 8.4 · React Router 7.18 · plain CSS with custom properties · localStorage ·
Web3Forms · playwright-core + local Chrome.

Node 22+ is required (Vite 8 needs 20.19+ or 22.12+).

Do not introduce a UI framework, CSS preprocessor, state manager, CSS-in-JS,
component library, or a second bundler.

## Commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Dev server, port 5173, LAN-visible |
| `npm run build` | `tsc --noEmit && vite build` → `dist/` |
| `npm run preview` | Production preview, port 4173 |
| `npm run extract:book` | Regenerate the content layer from the source HTML |
| `npm run check:content` | Assert extracted text matches the source exactly |
| `npm run verify:ui` | Browser checks + screenshots; needs preview on 4173 |

`npm run extract:book -- <slug>` targets one book. Add `--css` only when the
shared paper reference design itself changes; `v2` books refuse `--css`.

## Routes

| Route | Page | Notes |
| --- | --- | --- |
| `/` | `HomePage` | Platform chrome |
| `/library` | `LibraryPage` | All five volumes |
| `/book/:slug` | `BookPage` | Cover, stats, contents, start/continue |
| `/upcoming/:slug` | `UpcomingPage` | Planning page for announced, unwritten volumes |
| `/read/:slug` | `ReaderPage` | Lazy-loaded, no platform header/footer |
| `/wisdom` | `WisdomPage` | Five people, bilingual quotes, COPY buttons |
| `/resources` | `ResourcesPage` | Seven external resources, whole-card links |
| `*` | `NotFoundPage` | |

`slug` is the full content folder name, e.g. `the-mind-of-steve-jobs`.

Announced-but-unwritten volumes live in `src/content/upcoming.ts`, not
`books.ts`: they render as muted shelf cards and link to `/upcoming/:slug`,
which has no contents list, no reader entry, and no progress. They never count
toward the published-volume numbers. Each card shows a portrait from
`public/portraits/<slug>.jpg` (1200×900, 4:3, pre-cropped) declared as
`cover` / `coverAlt` in `upcoming.ts`; the 44% paper scrim on
`.shelf-card.is-upcoming .shelf-cover::after` is what keeps them from competing
with live volumes — do not remove it.

## Repository layout

```text
(project root)
  The-Mind-of-<Name>.html       Source book HTML — the single source of truth
  <Book>-cover.jpg, part-pN.jpg Source images consumed by extraction
  index.html                    Vite entry, site meta and title
src/
  App.tsx                       Route table, lazy reader
  components/                   PlatformLayout, SiteHeader, SiteFooter, BookCover,
                                BrandMark, FeedbackButton
  config/site.ts                Feedback endpoint keys (empty = preview mode)
  content/
    books.ts                    import.meta.glob book discovery, volume order
    bookExtras.ts               Hand-written book detail copy, keyed by slug
    shelfProfiles.ts            One English + one Chinese line per shelf card
    wisdom.ts                   People, verified quotes, sources, rights status
    resources.ts                Seven resource entries
    <slug>/                     Generated: meta.json, cover.html, parts/, end.html
  lib/                          progress.ts, usePageTitle.ts
  pages/                        One file per route
  reader/                       book.css (generated) + naval.css / munger.css /
                                ronaldo.css (hand-written, per edition)
  styles/                       global.css tokens and platform CSS, reader-ui.css
  types/                        Shared types
public/
  book-assets/<slug>/           Extracted book images
  resource-assets/              Seven resource icons
  portraits/                    Coming-soon card portraits (hand-added, 4:3)
  _redirects                    SPA fallback — required for deep links
scripts/                        books.mjs, extract-book.mjs, check-content.mjs,
                                verify.mjs, build-book-markdown.mjs,
                                resources-final-check.mjs
```

## Content pipeline

The root HTML files are the only source of truth for book text. Never hand-edit
anything under `src/content/<slug>/`, `public/book-assets/`, or
`src/reader/book.css` — extraction overwrites them.

`scripts/books.mjs` is the registry. Each entry declares a `structure`:

| structure | Volumes | Markup family |
| --- | --- | --- |
| `paper` (default) | One, Two | `.col` / `.part` / `.ch`, shares `book.css` |
| `v2` | Three | `<main class="main">`, `.part-head` / `.chap` / `.sec`, styled by `naval.css` |
| `v3` | Four | compiled single-file; extractor rewrites it into `paper` vocabulary |
| `v5` | Five | same as `v3` plus four review sections folded into one closing panel, styled by `ronaldo.css` |

Pipeline steps: read `<main>`, split into cover / parts / end, extract and
deduplicate images, write `meta.json` (parts, chapters, word counts, reading
minutes). `npm run check:content` must pass before any content change ships.

Adding a volume: put `The-Mind-of-<Name>.html` at the root (ASCII kebab-case),
register it in `scripts/books.mjs`, run extraction, add shelf copy in
`shelfProfiles.ts`, add detail copy in `bookExtras.ts`. Routes, Library, and the
reader pick it up automatically via `import.meta.glob`.

## Design language

Tokens live in `src/styles/global.css` `:root`.

| Token | Value | Role |
| --- | --- | --- |
| `--paper` | `#f8f4ea` | Page background |
| `--paper-2` / `--paper-3` | `#f3eddf` / `#ece3d1` | Raised and recessed surfaces |
| `--ink` | `#23201b` | Primary text |
| `--ink-2` | `#5e564a` | Secondary text |
| `--ink-3` | `#6f6759` | Muted text, meets 4.5:1 |
| `--red` / `--red-soft` / `--red-deep` | `#9a3b26` / `#b96a54` / `#7e2e1d` | Editorial accent, used sparingly |
| `--rule` / `--rule-soft` | `#ddd3c0` / `#e7decd` | Hairlines |
| `--max` | `1180px` | Content width |
| `--pad` | `clamp(20px, 4vw, 44px)` | Page gutters |
| `--header` | `76px`, `64px` on phones | Header height |

Keep the paper/ink/serif identity. Serif for display type, restrained red for
emphasis, hairline rules, no shadows, no gradients, no decorative animation.
Reader styles must stay scoped to `.reader-scope` and never leak into platform
chrome.

## Code conventions

- Functional components and hooks; small modules; no speculative abstraction.
- Components in `src/components`, routes in `src/pages`, helpers in `src/lib`,
  content data in `src/content`, shared types in `src/types`.
- Reuse existing tokens and existing class naming (kebab-case BEM-ish). Do not
  invent a parallel naming system.
- All user-facing copy is English, sentence case, editorial voice. Chinese
  appears only where the product intends it: resource names, the Zh line of
  each wisdom quote, and the home hero's single Chinese line
  「五本英文人物专题，配中英双语金句」 with its 「先读一句」 entry to `/wisdom`
  (approved 2026-12-09 so a first-time Chinese reader understands the offer
  without scrolling). Do not add more Chinese to platform chrome.
- Wisdom quotes carry one sentence per paragraph. Store them in `wisdom.ts` as
  sentences separated by a blank line (`\n\n`); `WisdomPage` splits on that and
  renders matching paragraphs for En and Zh. Keep the two counts equal.
- TypeScript strict must stay clean; unused locals and parameters fail the build.

## Quality bar

- Body text contrast ≥ 4.5:1. Muted text must not fall below that on paper or
  in night mode.
- Visible `:focus-visible` on every interactive element; keyboard reachable in
  logical order; skip link; labelled controls; Escape closes the reader drawer.
- Closing the reader drawer or the feedback dialog returns focus to the control
  that opened it — focus must never fall to `<body>`. Jumping through the table
  of contents moves focus to the destination heading.
- Every Chinese fragment carries `lang="zh-Hans"`; the page default is `en`.
- At ≤640px the reader's back-to-top button fades out while scrolling and must
  not sit on a line of text.
- Respect `prefers-reduced-motion`.
- Horizontal overflow must be zero at 1440, 1000, 768, 640, 390, and 320 px.
- The floating Feedback button must never cover content: static and centered
  above the footer at ≤1000px, fixed bottom-right above that.
- Whole-card links must be real `<a href>` elements, not click-handled divs.
- Images need meaningful `alt`, or `alt=""` when decorative.

## Before every commit

1. `npm run build` passes with no type errors.
2. `npm run check:content` passes if anything under `src/content` or the source
   HTML changed.
3. Preview the build and check the affected pages at the widths above.
4. Report measured results (numbers, not adjectives), not assumptions.

## Git

- One logical change per commit. Message format: `type(scope): summary`
  (`feat`, `fix`, `chore`, `docs`), English, imperative, lower case.
- `main` is production. Pushing deploys. Therefore never push a build that has
  not passed the checks above.
- Never force-push, never rewrite published history, never commit secrets.
- The build is disposable: `dist/` and `node_modules/` stay ignored.

## Prohibited

- No new product surface without explicit approval: no accounts, membership,
  payments, community, analytics, search, filters, tags, ratings, AI coach, CMS,
  or backend.
- No refactor of working modules for taste alone.
- No new dependency unless it removes more code than it adds.
- No hand-editing generated content or `src/reader/book.css`.
- No deleting or rewriting book text or original source assets.
- No describing planned features as shipped. Status labels must be true.
- No unbounded polish loops: ship the small fix, iterate later.

## Known gaps

Recorded honestly so nobody re-discovers them as bugs:

- `markdown/` holds exports for three of five volumes; `build-book-markdown.mjs`
  is not wired into `package.json` and must be run with `node` directly.
- `LibraryPage` hard-codes "Available now" for every volume instead of reading a
  status field.
- `public/resource-assets/eudic-ting.png` is a rounded screenshot with an inner
  border, so it reads as a double frame inside the uniform icon box. Replacing
  the asset is the only real fix.
- There is no CI. Verification is local and manual.

## Session protocol

1. Read this file, then `git status` and the files relevant to the request.
2. Work on one clear goal per session; do not re-read the whole project.
3. Verify per "Before every commit", commit per "Git".
4. Update this file only when a durable product, architecture, or deployment
   decision changes — not for routine edits.