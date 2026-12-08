/**
 * The books that have a self-contained source file at the repository root.
 * Every entry is the single source of truth for the extraction scripts.
 *
 * `file` is the ASCII kebab-case filename; `volume` is the label shown on the
 * platform. Page titles come from the book's own <title>, not from here.
 *
 * `structure` names the markup family the source was written in:
 *  - `paper` (default) — the paper edition: `<div class="col">`, `.part` /
 *    `.ch` / `.h3` vocabulary. Volumes One and Two.
 *  - `v2` — the reading-system edition: `<main class="main">` with no `.col`,
 *    `.part-head` / `.chap` / `.sec` vocabulary, an in-body contents page and
 *    one conclusion per part. Volume Three. Its own stylesheet lives in
 *    `src/reader/naval.css`, scoped by `data-book`.
 *  - `v3` — the compiled single-file edition: plain `<main>`, a `cover` block,
 *    `block part` / `chapter` / `h3.sec` vocabulary, numbered sections and a
 *    closing reflection per part (except the last). Volume Four. The extractor
 *    rewrites this markup into the shared paper vocabulary so it reuses
 *    `book.css` unchanged. Its cover photograph lives at the repository root as
 *    `<file>-cover.jpg` and is copied into `public/book-assets/<slug>/cover.jpg`.
 *  - `v5` — the workbook edition: the same compiled vocabulary as `v3`, but
 *    every part closes with four review sections (principles, psychology,
 *    practice, reflection) that the extractor folds into one closing panel.
 *    Volume Five.
 */
export const BOOKS = {
  'the-mind-of-elon-musk': {
    file: 'The-Mind-of-Elon-Musk.html',
    volume: 'Volume One',
  },
  'the-mind-of-steve-jobs': {
    file: 'The-Mind-of-Steve-Jobs.html',
    volume: 'Volume Two',
  },
  'the-mind-of-naval-ravikant': {
    file: 'The-Mind-of-Naval-Ravikant.html',
    volume: 'Volume Three',
    structure: 'v2',
  },
  'the-mind-of-charlie-munger': {
    file: 'The-Mind-of-Charlie-Munger.html',
    volume: 'Volume Four',
    structure: 'v3',
    description:
      'A curated intellectual portrait of Charlie Munger: how a latticework of mental models, honest uncertainty, and a disciplined avoidance of stupidity produce better judgment.',
  },
  'the-mind-of-cristiano-ronaldo': {
    file: 'The-Mind-of-Cristiano-Ronaldo.html',
    volume: 'Volume Five',
    structure: 'v5',
    coverAlt: 'Cristiano Ronaldo',
    // Real photographs, one per part: a 2002 Sporting debut, a 2008 United
    // training session, a Clásico goal, the 2018 Juventus bicycle kick, the
    // Euro 2016 final injury, the Euro 2016 trophy lift, and Euro 2024.
    partImages: {
      p1: { file: 'part-p1.jpg', position: '50% 28%', alt: 'Cristiano Ronaldo playing for Sporting CP in 2002' },
      p2: { file: 'part-p2.jpg', position: '50% 25%', alt: 'Cristiano Ronaldo at a Manchester United training session in 2008' },
      p3: { file: 'part-p3.jpg', position: '40% 35%', alt: 'Cristiano Ronaldo scores for Real Madrid against Barcelona' },
      p4: { file: 'part-p4.jpg', position: '62% 45%', alt: 'Cristiano Ronaldo’s bicycle kick against Juventus in 2018' },
      p5: { file: 'part-p5.jpg', position: '38% 55%', alt: 'Cristiano Ronaldo is carried off injured in the Euro 2016 final' },
      p6: { file: 'part-p6.jpg', position: '55% 42%', alt: 'Cristiano Ronaldo lifts the Euro 2016 trophy' },
      p7: { file: 'part-p7.jpg', position: '52% 25%', alt: 'Cristiano Ronaldo celebrates at UEFA Euro 2024' },
    },
    description:
      'A study of Cristiano Ronaldo as a case in sustained excellence: how ambition becomes structure, discipline becomes a system, and competition, recovery, and reinvention keep a career at the top.',
  },
};

export const bookSlugs = Object.keys(BOOKS);

export function bookForSlug(slug) {
  const book = BOOKS[slug];
  if (!book) {
    throw new Error(
      `Unknown book "${slug}". Known books: ${bookSlugs.join(', ')}`,
    );
  }
  return book;
}
