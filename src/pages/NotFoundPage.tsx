import { Link } from 'react-router-dom';
import { usePageTitle } from '../lib/usePageTitle';

export default function NotFoundPage() {
  usePageTitle('Page not found — The Thinking Lab');

  return (
    <main id="main" className="not-found wrap">
      <p className="eyebrow">404</p>
      <h1 className="display-lg">This page isn't in the lab.</h1>
      <p className="lede">
        The link may be old, or the page may not exist yet. The Library is the best place
        to start.
      </p>
      <div className="actions">
        <Link to="/" className="btn btn-primary">
          Back to home <span aria-hidden="true">→</span>
        </Link>
        <Link to="/library" className="text-link">
          Browse the Library
        </Link>
      </div>
    </main>
  );
}
