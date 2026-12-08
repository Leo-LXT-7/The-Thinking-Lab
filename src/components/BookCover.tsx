import type { Book } from '../types/book';

interface BookCoverProps {
  book: Book;
  className?: string;
  eager?: boolean;
}

export function BookCover({ book, className = '', eager = false }: BookCoverProps) {
  return (
    <div className={`book-cover ${className}`.trim()} data-slug={book.slug}>
      <img
        src={book.coverImage}
        alt={book.coverAlt}
        loading={eager ? 'eager' : 'lazy'}
      />
      <span className="book-cover-frame" aria-hidden="true" />
      <div className="book-cover-type">
        <span className="bc-series">{book.series}</span>
        <span className="bc-title">{book.title}</span>
        <span className="bc-rule" aria-hidden="true" />
        <span className="bc-sub">{book.subtitle}</span>
      </div>
      <span className="bc-volume" aria-hidden="true">
        {book.volume}
      </span>
    </div>
  );
}
