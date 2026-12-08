import { Link } from 'react-router-dom';
import { BookCover } from '../components/BookCover';
import { books, upcomingVolumes } from '../content/books';
import { formatReadingTime, readProgress } from '../lib/progress';
import { usePageTitle } from '../lib/usePageTitle';

export default function LibraryPage() {
  usePageTitle('Library — The Thinking Lab');

  return (
    <main id="main" className="page-shell">
      <header className="page-head wrap">
        <p className="eyebrow">The Library</p>
        <h1 className="display-lg">Books that teach you how great thinkers think.</h1>
        <p className="page-lede">
          Each volume is a curated intellectual portrait: what the thinker believed, how
          they reasoned, and how those ideas can change the way you approach your own work
          and life.
        </p>
      </header>

      {books.map((book) => {
        const progress = readProgress(book.slug);

        return (
          <section
            key={book.slug}
            className="library-feature wrap"
            aria-labelledby={`library-feature-${book.slug}`}
          >
            <div className="library-feature-cover">
              <BookCover book={book} eager />
            </div>

            <div className="library-feature-body">
              <div className="library-label-row">
                <span className="status is-live">Available now</span>
                <span className="library-volume">{book.volume}</span>
              </div>

              <h2 className="display-sm" id={`library-feature-${book.slug}`}>
                {book.title}
              </h2>
              <p className="library-sub">{book.subtitle}</p>
              <p className="library-desc">{book.description}</p>

              <div className="library-meta">
                <div>
                  <span>Structure</span>
                  <strong>
                    {book.parts.length} parts · {book.chapterCount} chapters
                  </strong>
                </div>
                <div>
                  <span>Reading time</span>
                  <strong>{formatReadingTime(book.readingMinutes)}</strong>
                </div>
                <div>
                  <span>Length</span>
                  <strong>{book.wordCount.toLocaleString('en-US')} words</strong>
                </div>
              </div>

              <div className="actions">
                <Link to={`/book/${book.slug}`} className="btn btn-primary">
                  Open the book <span aria-hidden="true">→</span>
                </Link>
                <Link to={`/read/${book.slug}`} className="text-link">
                  Start reading <span aria-hidden="true">→</span>
                </Link>
              </div>

              {progress && progress.percent > 1 && (
                <p className="library-resume">
                  You are {Math.round(progress.percent)}% through
                  {progress.partTitle ? ` — ${progress.partTitle}` : ''}.{' '}
                  <Link to={`/read/${book.slug}?resume=1`}>Continue reading</Link>
                </p>
              )}
            </div>
          </section>
        );
      })}

{upcomingVolumes.length > 0 && (
      <section className="library-upcoming wrap">
        <div className="section-head split">
          <div>
            <p className="eyebrow">In development</p>
            <h2 className="display-md">The library is growing.</h2>
          </div>
          <p className="section-lede">
            Planned volumes explore the thinking of other exceptional minds. Titles and
            release order may change as the library develops.
          </p>
        </div>

        <div className="upcoming-grid">
          {upcomingVolumes.map((volume, index) => (
            <article className="upcoming-card" key={volume.title}>
              <span className="upcoming-no">
                {String(books.length + index + 1).padStart(2, '0')}
              </span>
              <div className="upcoming-copy">
                <h3>{volume.title}</h3>
                <p>{volume.focus}</p>
              </div>
              <span className="status">Planned</span>
            </article>
          ))}
        </div>
      </section>
      )}


      <section className="library-note wrap">
        <p className="eyebrow">A growing platform</p>
        <p>
          Reading is live today. Thinking exercises, knowledge checks, and an AI coach are
          in development — each built on the same library of books.
        </p>
      </section>
    </main>
  );
}

