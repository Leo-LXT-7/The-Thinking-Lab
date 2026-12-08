import { Link, NavLink } from 'react-router-dom';
import { BrandMark } from './BrandMark';
import { getBook } from '../content/books';

const firstBook = getBook('the-mind-of-elon-musk');

export default function SiteHeader() {
  return (
    <header className="site-header">
      <div className="site-header-inner">
        <Link to="/" className="wordmark" aria-label="The Thinking Lab home">
          <BrandMark />
          <span>The Thinking Lab</span>
        </Link>

        <nav className="site-nav" aria-label="Primary">
          <NavLink
            to="/"
            end
            className={({ isActive }) => `site-nav-link${isActive ? ' is-active' : ''}`}
          >
            Home
          </NavLink>
          <NavLink
            to="/library"
            className={({ isActive }) => `site-nav-link${isActive ? ' is-active' : ''}`}
          >
            Library
          </NavLink>
          <NavLink
            to="/wisdom"
            className={({ isActive }) => `site-nav-link${isActive ? ' is-active' : ''}`}
          >
            Wisdom
          </NavLink>
          <NavLink
            to="/resources"
            className={({ isActive }) => `site-nav-link${isActive ? ' is-active' : ''}`}
          >
            Resources
          </NavLink>
        </nav>

        {firstBook && (
          <Link to={`/book/${firstBook.slug}`} className="header-cta">
            Read the first book <span aria-hidden="true">→</span>
          </Link>
        )}
      </div>
    </header>
  );
}
