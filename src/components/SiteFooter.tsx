import { Link } from 'react-router-dom';
import { BrandMark } from './BrandMark';
import { books } from '../content/books';

const firstBook = books[0];

export default function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div className="footer-brand">
          <Link to="/" className="wordmark" aria-label="The Thinking Lab home">
            <BrandMark />
            <span>The Thinking Lab</span>
          </Link>
          <p className="footer-slogan">Learn how great thinkers think.</p>
        </div>

        <div className="footer-col">
          <span className="footer-label">Explore</span>
          <Link to="/">Home</Link>
          <Link to="/library">Library</Link>
          <Link to="/wisdom">Wisdom</Link>
          <Link to="/resources">Resources</Link>
          {books.map((book) => (
            <Link key={book.slug} to={`/book/${book.slug}`}>
              {book.title}
            </Link>
          ))}
        </div>

        <div className="footer-col">
          <span className="footer-label">The platform</span>
          <span>
            Reading <em className="footer-status is-live">Available now</em>
          </span>
          <span>
            Practice <em className="footer-status">In development</em>
          </span>
          <span>
            AI Coach <em className="footer-status">Planned</em>
          </span>
        </div>
      </div>

      <div className="footer-base">
        <span>© 2026 The Thinking Lab</span>
        <span>{firstBook ? `${firstBook.volume} · ${firstBook.title}` : 'The library is growing.'}</span>
      </div>
    </footer>
  );
}
