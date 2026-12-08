import { Link, useParams } from 'react-router-dom';
import { BookCover } from '../components/BookCover';
import NotFoundPage from './NotFoundPage';
import { getBook } from '../content/books';
import { bookExtras } from '../content/bookExtras';
import { formatReadingTime, readProgress } from '../lib/progress';
import { usePageTitle } from '../lib/usePageTitle';

const PART_WORDS = [
  'Zero',
  'One',
  'Two',
  'Three',
  'Four',
  'Five',
  'Six',
  'Seven',
  'Eight',
  'Nine',
  'Ten',
];

export default function BookPage() {
  const { slug } = useParams();
  const book = getBook(slug);
  usePageTitle(book ? `${book.title} — The Thinking Lab` : 'Book not found — The Thinking Lab');

  if (!book) return <NotFoundPage />;

  const extras = bookExtras[book.slug];
  const partsWord = PART_WORDS[book.parts.length] ?? String(book.parts.length);
  const progress = readProgress(book.slug);
  const hasProgress = progress !== null && progress.percent > 1;
  const finished = progress !== null && progress.percent >= 98;
  const readHref = hasProgress && !finished ? `/read/${book.slug}?resume=1` : `/read/${book.slug}`;
  const readLabel = finished ? 'Read again' : hasProgress ? 'Continue reading' : 'Start reading';

  return (
    <main id="main" className="book-page">
      <div className="wrap">
        <nav className="breadcrumb" aria-label="Breadcrumb">
          <Link to="/library">Library</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">{book.title}</span>
        </nav>

        <header className="book-hero">
          <div className="book-hero-copy">
            <p className="eyebrow">
              {book.series} · {book.volume}
            </p>
            <h1 className="display-lg">{book.title}</h1>
            <p className="book-sub">{book.subtitle}</p>
            <p className="book-desc">{book.description}</p>
            {extras?.intro && <p className="book-desc">{extras.intro}</p>}

            <dl className="book-meta">
              <div>
                <dt>Parts</dt>
                <dd>{book.parts.length}</dd>
              </div>
              <div>
                <dt>Chapters</dt>
                <dd>{book.chapterCount}</dd>
              </div>
              <div>
                <dt>Sections</dt>
                <dd>{book.sectionCount}</dd>
              </div>
              <div>
                <dt>Reading time</dt>
                <dd>{formatReadingTime(book.readingMinutes)}</dd>
              </div>
            </dl>

            <div className="actions">
              <Link to={readHref} className="btn btn-primary">
                {readLabel} <span aria-hidden="true">→</span>
              </Link>
              {hasProgress && !finished && (
                <Link to={`/read/${book.slug}`} className="text-link">
                  Start from the beginning
                </Link>
              )}
              {!hasProgress && (
                <a href="#contents" className="text-link">
                  View contents
                </a>
              )}
            </div>

            {progress && progress.percent > 1 && (
              <div className="resume-card">
                <div className="resume-head">
                  <span>Your progress</span>
                  <strong>{Math.round(progress.percent)}%</strong>
                </div>
                <div className="resume-bar" aria-hidden="true">
                  <span style={{ width: `${Math.min(100, Math.max(2, progress.percent))}%` }} />
                </div>
                <p>
                  {finished
                    ? 'You have reached the end of the book. Read it again whenever you like.'
                    : progress.partTitle
                      ? `You left off in ${progress.partTitle}.`
                      : 'Pick up where you left off.'}
                </p>
              </div>
            )}
          </div>

          <div className="book-hero-cover">
            <BookCover book={book} eager />
          </div>
        </header>
      </div>

      {extras?.themes && extras.themes.length > 0 && (
        <section className="book-themes wrap">
          <div className="section-head split">
            <div>
              <p className="eyebrow">What you'll learn</p>
              <h2 className="display-md">Three habits of mind.</h2>
            </div>
            <p className="section-lede">
              The book is not a biography to imitate. It is a set of thinking practices to
              examine, test, and decide whether to carry into your own life.
            </p>
          </div>

          <div className="theme-grid">
            {extras.themes.map((theme, index) => (
              <article className="theme-card" key={theme.title}>
                <span className="theme-no">{String(index + 1).padStart(2, '0')}</span>
                <h3>{theme.title}</h3>
                <p>{theme.body}</p>
              </article>
            ))}
          </div>
        </section>
      )}

      <section className="book-contents wrap" id="contents">
        <div className="section-head split">
          <div>
            <p className="eyebrow">Contents</p>
            <h2 className="display-md">
              {partsWord} parts, {book.chapterCount} chapters.
            </h2>
          </div>
          <p className="section-lede">
            Each part opens with an essay, develops its idea across chapters, and closes
            with an architecture summary.
          </p>
        </div>

        <div className="part-accordion">
          {book.parts.map((part, index) => (
            <details className="part-item" key={part.id} open={index === 0}>
              <summary>
                <span className="pi-no">{part.number}</span>
                <span className="pi-main">
                  <span className="pi-title">{part.title}</span>
                  <span className="pi-sub">{part.subtitle}</span>
                </span>
                <span className="pi-count">{part.chapters.length} chapters</span>
                <span className="pi-toggle" aria-hidden="true" />
              </summary>
              <div className="pi-body">
                <p className="pi-tag">{part.tagline}</p>
                <ol className="chapter-list">
                  {part.chapters.map((chapter, chapterIndex) => (
                    <li key={chapter.id}>
                      <Link to={`/read/${book.slug}#${chapter.id}`}>
                        <span className="chapter-no">
                          {String(chapterIndex + 1).padStart(2, '0')}
                        </span>
                        <span className="chapter-title">{chapter.title}</span>
                        <span className="chapter-arrow" aria-hidden="true">
                          →
                        </span>
                      </Link>
                    </li>
                  ))}
                </ol>
              </div>
            </details>
          ))}
        </div>
      </section>

      <section className="book-note wrap">
        <div className="note-card">
          <p className="eyebrow">A note on sources</p>
          <p>
            Compiled from public interviews, talks, company documents, and published
            accounts. Quotations are drawn from the cited public sources; explanatory
            passages and chapter structures are editorial synthesis, not verbatim
            statements by the thinker.
          </p>
        </div>
      </section>

      <section className="book-final wrap">
        <div className="book-final-card">
          <p className="eyebrow">Begin</p>
          <h2 className="display-md">Start with Part I.</h2>
          {extras?.start && <p>{extras.start}</p>}
          <Link to={readHref} className="btn btn-paper">
            {readLabel} <span aria-hidden="true">→</span>
          </Link>
        </div>
      </section>
    </main>
  );
}
