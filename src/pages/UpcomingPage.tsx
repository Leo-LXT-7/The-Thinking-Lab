import { Link, useParams } from 'react-router-dom';
import NotFoundPage from './NotFoundPage';
import { getUpcomingPerson } from '../content/upcoming';
import { usePageTitle } from '../lib/usePageTitle';

/**
 * Planning page for an announced but unwritten volume. Deliberately has no
 * contents list, no reader entry, and no progress: there is nothing to read yet,
 * and the page should not pretend otherwise.
 */
export default function UpcomingPage() {
  const { slug } = useParams();
  const person = getUpcomingPerson(slug);

  usePageTitle(
    person ? `${person.name} — The Thinking Lab` : 'Not found — The Thinking Lab',
  );

  if (!person) return <NotFoundPage />;

  return (
    <main id="main" className="book-page upcoming-page">
      <div className="wrap">
        <nav className="breadcrumb" aria-label="Breadcrumb">
          <Link to="/library">Library</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">{person.name}</span>
        </nav>

        <header className="upcoming-hero">
          <p className="eyebrow">In planning</p>
          <h1 className="display-lg">{person.name}</h1>
          <p className="upcoming-art">{person.art}</p>
          <p className="upcoming-zh" lang="zh-Hans">{person.artZh}</p>
          <p className="upcoming-tagline">{person.tagline}</p>
        </header>

        <section className="upcoming-intro" aria-labelledby="upcoming-intro-title">
          <h2 className="eyebrow" id="upcoming-intro-title">
            Introduction
          </h2>
          {person.intro.map((paragraph) => (
            <p key={paragraph.slice(0, 32)}>{paragraph}</p>
          ))}
        </section>

        <div className="upcoming-foot">
          <Link to="/library" className="btn btn-primary">
            Back to the Library <span aria-hidden="true">→</span>
          </Link>
          <p className="upcoming-foot-note">
            This volume is in planning. There is nothing to read yet — the five live volumes
            are ready when you are.
          </p>
        </div>
      </div>
    </main>
  );
}