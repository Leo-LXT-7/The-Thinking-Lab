# CLAUDE.md — The Thinking Lab

Long-term project memory. Read this file first in every session, then `HANDOFF.md`.
Keep this file durable: record decisions and constraints, not task logs or session progress.
Session state belongs in `HANDOFF.md`.

## Product

- **Brand:** The Thinking Lab
- **Slogan:** Learn How Great Thinkers Think.
- **What it is:** An English-language digital learning platform that helps people understand how great thinkers reason, decide, solve problems, and approach the world.
- **Core promise:** Do not just read about great thinkers. Understand and practice their ways of thinking.
- **Audience:** Curious professionals, lifelong learners, entrepreneurs, and people interested in technology, business, and intellectual development.
- **Long-term product surfaces:** digital books, interactive reading, structured learning, thinking exercises, knowledge assessments, and AI-powered learning assistance.

## Roadmap

Long-term modules:

| Module | Purpose | Status |
| --- | --- | --- |
| A. Home | Brand introduction, featured content, discovery, navigation | Live (Phase 1) |
| B. Library | Collection of digital books about great thinkers | Live (Phase 1), three volumes |
| C. Reader | Immersive reading, TOC, progress, typography, themes, responsive | Live (Phase 1) |
| D. My Learning | Reading history, bookmarks, notes, learning progress | Not started |
| E. Think & Practice | Quizzes, thinking exercises, challenges, review | Not started |
| F. AI Coach | AI learning assistant for concepts, discussion, application | Not started |
| G. User & Business Infrastructure | Accounts, membership, paid content, payments, analytics | Not started |

Current products: **The Mind of Elon Musk** (Volume One; six Parts, 39 chapters, 61
sections), **The Mind of Steve Jobs** (Volume Two; five Parts, 18 chapters, plus a
conclusion), and **The Mind of Naval Ravikant** (Volume Three; six Parts, 24 numbered
chapters, one conclusion per Part). Planned volumes (not committed dates): Charlie Munger.

Delivery phases (working sequence, not release commitments):

1. **Phase 1 — Product Foundation (complete, pending wrap-up):** one polished book, Home, Library, book detail, immersive reader, navigation, responsive layouts, local reading progress.
2. **Phase 2 — Learning Experience (not started; scope needs approval):** My Learning and Think & Practice.
3. **Phase 3 — Growth and Intelligence (later):** AI Coach, accounts, membership/payments, analytics.

## Current phase and priorities

- **Phase 1 — Product Foundation: complete and verified** (as of 2026-11-30): homepage, Library, book detail, reader, navigation, responsive layouts, local reading progress, content extraction pipeline, browser verification.
- **Current priority:** keep the build and verification green; prepare Phase 1 for real-user review; decide Phase 2 scope before building new modules.
- **Next candidates (not approved yet):** My Learning (local bookmarks/notes/history) or Think & Practice (chapter quizzes). Do not start a new module without product direction.
- Development principle: **speed to market**. Build first, improve later. Prefer working software, simple architecture, real feedback, and incremental change over speculative perfection.

## Tech stack

- React 19 + TypeScript (strict) + Vite 8 + React Router 7.
- Plain CSS, no UI framework, no CSS preprocessor, no state library.
- Persistence is `localStorage` only. No backend, database, authentication, or API in Phase 1.
- Node scripts for content extraction and browser verification (`playwright-core` + local Chrome).
- Package scripts:
  - `npm run dev` — Vite dev server (port 5173)
  - `npm run build` — `tsc --noEmit && vite build`
  - `npm run preview` — production preview (verify expects `127.0.0.1:4173`)
  - `npm run extract:book` — regenerate the content layer from the source HTML
  - `npm run check:content` — assert extracted text matches the source exactly
  - `npm run verify:ui` — browser checks and screenshots against the preview server
- Verification: `npm run verify:ui` runs `scripts/verify.mjs`; it auto-detects a local
  Chrome or Edge install and requires the preview server on port 4173.
- Content extraction: `npm run extract:book` reads the root source HTML of the first book
  and regenerates `src/content/...`, `public/book-assets/...`. Run
  `npm run extract:book -- <slug>` for a specific book; add `--css` only when the
  paper-edition reference design itself changes, because `src/reader/book.css` is shared.
  Books registered with `structure: 'v2'` (Volume Three) take a separate code path and
  refuse `--css`; their styling is hand-written in `src/reader/naval.css`.
  The original files are never modified.

## Architecture

### Routes

- `/` — Home (`PlatformLayout` chrome)
- `/library` — Library
- `/book/:slug` — Book detail
- `/read/:slug` — Immersive reader (no platform header/footer)
- `*` — 404

### Content layer

- `src/content/<slug>/meta.json` — the book manifest: metadata, parts, chapters, section titles. Drives Home, Library, Book, and reader sidebar.
- `src/content/<slug>/parts/pN.html` — raw book HTML, one file per Part, concatenated and injected by the reader.
- `src/content/<slug>/cover.html` and `end.html` — opening and closing fragments.
- `public/book-assets/<slug>/` — cover and part images.
- `src/content/books.ts` — discovers book manifests via Vite glob imports; exposes `books` and `getBook(slug)`.
- `src/content/bookExtras.ts` — hand-written detail-page copy (intro, three themes, start
  paragraph) keyed by slug. Lives outside `src/content/<slug>/` because extraction owns
  that folder; the detail page hides any section a book does not define.
- `src/content/readerContent.ts` — reader-only glob imports for cover, Parts, and end fragments; exposes `getReaderHtml(book)`. Imported only by the lazy-loaded reader route, so book text is not part of the storefront bundle.
- `src/reader/book.css` — **generated** scoped copy of the original book styles. Do not hand-edit; regenerate from the source HTML.
- `src/reader/naval.css` — hand-written styles for the `v2` edition, scoped by
  `.reader-scope[data-book="the-mind-of-naval-ravikant"]`. It maps the edition's own
  vocabulary (`.part-head`, `.chap`, `.sec`, `.take`, `.src`, `.coda`) onto the platform's
  paper tokens; base typography still comes from `book.css`. Edit this file directly —
  the extractor never writes it.
- `src/styles/global.css` — platform design tokens and all platform-page styles.
- `src/styles/reader-ui.css` — reader chrome layered on top of the generated book styles.

The original `The-Mind-of-Elon-Musk.html` is the authoritative source for book content. Prefer editing it and re-running extraction over hand-editing generated files, otherwise regeneration will overwrite changes.

### Reader

- The reader route is lazy-loaded (`React.lazy` + `Suspense`) so the storefront does not download the book text or reader CSS until a reader enters the book.
- Single long page per book: cover, every Part, and the closing block, all in one document.
- TOC sidebar tracks the active Part from scroll position and expands its chapters; mobile uses a drawer.
- Deep links use `#<part-id>` / `#<chapter-id>`.
- Reading progress is stored at `ttl:progress:<slug>` as `{ percent, partId, partTitle, updatedAt }`; `percent` is the furthest point reached, so scrolling back cannot erase completion. Resume restores by percentage.
- The reader top bar links to the book detail page; on phones it shows the book title, on wider screens it shows the platform and book names.
- Reader preferences: `ttl:reader:theme` (`paper` | `night`). The adjustable text-size
  control was removed on 2026-11-30 at the user's request; it may return later.
- Typography and paper/night styling come from the scoped generated book CSS, plus the
  hand-written `naval.css` for the `v2` edition; reader chrome uses the same CSS variables.
  The reader root carries `data-book=<slug>`, so a book can layer its own content styles
  without touching the shared sheet.

### Feedback

- `src/components/FeedbackButton.tsx` renders a floating button plus a modal form; it is
  mounted once in `PlatformLayout`, so it appears on platform pages and not in the reader.
- Configuration lives in `src/config/site.ts` (`feedback.accessKey`, `feedback.turnstileSiteKey`,
  `feedback.subject`). No secrets in code beyond that file; an empty access key puts the form
  into preview mode, which never fakes a successful send.
- Messages are posted from the browser to the hosted Web3Forms endpoint. No backend, no
  database, no stored feedback. Turnstile loads on demand only when a site key exists.

## Code conventions and constraints

- TypeScript strict mode; `noUnusedLocals` and `noUnusedParameters` are enabled. Keep the build clean.
- Functional React components, hooks, small modules. No unnecessary abstraction or global state.
- Components in `src/components`, route pages in `src/pages`, helpers in `src/lib`, shared types in `src/types`.
- Reuse existing design tokens (`:root` in `global.css`) and existing class naming. Preserve the editorial paper/ink/red identity.
- Reader book styles must remain scoped to `.reader-scope`; never leak them into platform chrome.
- Maintain accessibility: semantic landmarks, labeled controls, skip link, keyboard Escape for the drawer, visible focus, reduced-motion support.
- All user-facing copy is English. Match the existing editorial voice and sentence case.
- Mobile and desktop are both first-class (verification covers 1440px and 390px).
- Make small, reversible changes. Preserve working functionality and existing book content.
- After meaningful changes: run `npm run build`, then run the preview server and `node scripts/verify.mjs`. Report actual results, not assumptions.
- Keep `CLAUDE.md` durable and `HANDOFF.md` current. Update `HANDOFF.md` before ending a session or when context is near its limit.

## Confirmed product decisions

- English-language product; brand name and slogan above are fixed.
- Book source files at the repository root use ASCII kebab-case:
  `The-Mind-of-Elon-Musk.html`, `The-Mind-of-Steve-Jobs.html`,
  `The-Mind-of-Naval-Ravikant.html`. Page titles stay human-readable; only filenames are
  ASCII. Extraction and integrity scripts depend on these names.
- Reading is free, accountless, and local-first in Phase 1. No progress sync across devices.
- Feedback uses a hosted form endpoint (Web3Forms) and optional Turnstile; it is not an
  account system and does not introduce a backend.
- Phase 1 launches with one book, preserving all six Parts and their content.
- The existing visual identity is the starting point: improve it, do not rebuild it.
- The reader is an immersive route separate from the marketing/platform layout.
- Library "planned" volumes are directional, not release commitments.
- Status labels must reflect reality: only reading is live today. Think & Practice and AI Coach are not implemented.

## Prohibited / do not build yet

- No authentication, membership, subscription, payments, community, analytics, or AI Coach in Phase 1.
- No backend, database, CMS, or unnecessary infrastructure.
- No production deployment without explicit approval.
- Do not delete or rewrite existing book content, working features, or original source assets.
- Do not hand-edit generated book content or `src/reader/book.css`; regenerate instead.
- Do not add heavy dependencies, UI frameworks, state managers, or speculative abstractions.
- Do not describe planned features as shipped or live.
- Do not commit secrets or environment files. Do not commit or push unless the user asks.

## Session protocol

1. Read `CLAUDE.md`, then check `git status` and the code relevant to the task. There is no
   `HANDOFF.md`: it was retired on 2026-12-02 together with the discarded Steve Jobs draft.
   Do not recreate it or rely on old session notes.
2. Focus each session on one clear development goal; do not re-read the whole project.
3. Update this file only when a durable product or architecture decision changes.
