import { Link } from 'react-router-dom';
import { BookCover } from '../components/BookCover';
import { books } from '../content/books';
import { shelfProfiles } from '../content/shelfProfiles';
import { upcomingPeople } from '../content/upcoming';
import { formatReadingTime } from '../lib/progress';
import { usePageTitle } from '../lib/usePageTitle';

const book = books[0];

export default function HomePage() {
  usePageTitle('The Thinking Lab — Learn How Great Thinkers Think');

  return (
    <main id="main">
      <section className="home-hero wrap">
        <div className="home-hero-copy">
          <p className="eyebrow">A digital learning platform</p>
          <h1 className="display-xl">
            Learn how <em>great thinkers</em> think.
          </h1>
          <p className="lede">
            The Thinking Lab turns the ideas of exceptional minds into books you can read
            deeply — and, soon, practices you can apply to your own decisions.
          </p>
          <div className="actions">
            <Link to="/library" className="btn btn-primary">
              Explore the Library <span aria-hidden="true">→</span>
            </Link>
            <Link to={`/book/${book.slug}`} className="text-link">
              {book.title} <span aria-hidden="true">→</span>
            </Link>
          </div>
          <div className="hero-meta" aria-label="First book details">
            <span>{book.volume}</span>
            <span className="meta-dot" aria-hidden="true" />
            <span>{book.parts.length} parts</span>
            <span className="meta-dot" aria-hidden="true" />
            <span>{book.chapterCount} chapters</span>
            <span className="meta-dot" aria-hidden="true" />
            <span>{formatReadingTime(book.readingMinutes)} read</span>
          </div>
        </div>

        <div className="home-hero-visual">
          <div className="hero-plate">
            <BookCover book={book} eager />
            <div className="hero-plate-caption">
              <span>Volume One</span>
              <span>{book.chapterCount} chapters</span>
            </div>
          </div>
        </div>
      </section>

      <section className="quote-band" aria-label="From the book">
        <div className="wrap quote-band-inner">
          <p className="eyebrow">From the book</p>
          <blockquote>
            “The goal is not to be right from the beginning. The goal is to become
            progressively less wrong through disciplined reasoning and contact with
            reality.”
          </blockquote>
          <p className="quote-credit">The Mind of Elon Musk · Part I</p>
        </div>
      </section>

      <section className="home-feature wrap">
        <div className="section-head split">
          <div>
            <p className="eyebrow">Now in the Library</p>
            <h2 className="display-md">Volume One. Six ways of thinking.</h2>
          </div>
          <p className="section-lede">
            The Mind of Elon Musk is a curated intellectual portrait in six parts — from
            first principles and engineering to the human cost of ambition.
          </p>
        </div>

        <div className="feature-layout">
          <div className="feature-visual">
            <BookCover book={book} />
          </div>
          <div className="feature-parts">
            {book.parts.map((part) => (
              <Link
                key={part.id}
                to={`/read/${book.slug}#${part.id}`}
                className="part-row"
              >
                <span className="part-numeral">{part.number.replace('Part ', '')}</span>
                <span className="part-copy">
                  <span className="part-title">{part.title}</span>
                  <span className="part-sub">{part.subtitle}</span>
                </span>
                <span className="part-arrow" aria-hidden="true">
                  →
                </span>
              </Link>
            ))}
            <Link to={`/book/${book.slug}`} className="btn btn-primary feature-cta">
              Open the book <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      </section>

      <section className="home-shelf wrap">
        <div className="section-head split">
          <div>
            <p className="eyebrow">The library</p>
            <h2 className="display-md">Five volumes. Five ways of seeing.</h2>
          </div>
          <p className="section-lede">
            Every volume is a curated intellectual portrait: what the thinker believed, how
            they reasoned, and which habits of mind you can test against your own work.
          </p>
        </div>

        <div className="shelf-grid">
          {books.map((item, index) => {
            const profile = shelfProfiles[item.slug];

            return (
              <Link
                key={item.slug}
                to={`/book/${item.slug}`}
                className={`shelf-card${
                  index === books.length - 1 && books.length % 4 === 1
                    ? ' shelf-card-wide'
                    : ''
                }`}
                data-slug={item.slug}
              >
                <div className="shelf-cover">
                  {/* The link already names the volume, so the portrait is
                      decorative here and must not repeat the name. */}
                  <img src={item.coverImage} alt="" loading="lazy" />
                </div>
                <div className="shelf-copy">
                  <h3 className="shelf-title">{profile?.name ?? item.title}</h3>
                  {profile && (
                    <>
                      <p className="shelf-art">{profile.art}</p>
                      <p className="shelf-art-zh" lang="zh-Hans">
                        {profile.artZh}
                      </p>
                    </>
                  )}
                </div>
              </Link>
            );
          })}

          {upcomingPeople.map((person) => (
            <Link
              key={person.slug}
              to={`/upcoming/${person.slug}`}
              className="shelf-card is-upcoming"
              data-slug={person.slug}
              aria-label={`${person.name} — ${person.art} (coming soon)`}
            >
              <div className="shelf-cover">
                <img src={person.cover} alt="" loading="lazy" />
                <span className="status shelf-badge">Coming soon</span>
              </div>
              <div className="shelf-copy">
                <h3 className="shelf-title">{person.name}</h3>
                <p className="shelf-art">{person.art}</p>
                <p className="shelf-art-zh" lang="zh-Hans">
                  {person.artZh}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="home-method wrap">
        <div className="section-head split">
          <div>
            <p className="eyebrow">The method</p>
            <h2 className="display-md">Read. Think. Practice.</h2>
          </div>
          <p className="section-lede">
            A great book can change what you know. A practice can change how you decide.
            The Thinking Lab is being built in that order.
          </p>
        </div>

        <div className="method-grid">
          <article className="method-card">
            <span className="method-no">01</span>
            <h3>Read</h3>
            <p>
              Immersive long-form books with adjustable type, a night mode, and reading
              progress that stays with you.
            </p>
            <span className="status is-live">Available now</span>
          </article>
          <article className="method-card">
            <span className="method-no">02</span>
            <h3>Think</h3>
            <p>
              Guided questions and chapter-level reflections that turn reading into
              understanding.
            </p>
            <span className="status">In development</span>
          </article>
          <article className="method-card">
            <span className="method-no">03</span>
            <h3>Practice</h3>
            <p>
              Exercises, knowledge checks, and an AI coach for applying these frameworks to
              real problems.
            </p>
            <span className="status">Planned</span>
          </article>
        </div>
      </section>

      <section className="closing-band">
        <div className="wrap closing-inner">
          <p className="eyebrow eyebrow-light">Start here</p>
          <h2 className="display-md">A library for people who want to think better.</h2>
          <p className="closing-lede">
            Five volumes are ready to read. More thinkers are on the way.
          </p>
          <Link to="/library" className="btn btn-paper">
            Browse the Library <span aria-hidden="true">→</span>
          </Link>
        </div>
      </section>
    </main>
  );
}

