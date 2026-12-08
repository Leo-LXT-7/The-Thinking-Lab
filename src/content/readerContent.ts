import type { Book } from '../types/book';

/**
 * Reader-only content. Kept separate from `books.ts` so the book HTML is
 * loaded with the reader route instead of the storefront bundle.
 */
const coverFragments = import.meta.glob<string>('./*/cover.html', {
  eager: true,
  query: '?raw',
  import: 'default',
});

const partFragments = import.meta.glob<string>('./*/parts/*.html', {
  eager: true,
  query: '?raw',
  import: 'default',
});

const endFragments = import.meta.glob<string>('./*/end.html', {
  eager: true,
  query: '?raw',
  import: 'default',
});

export function getReaderHtml(book: Book): string {
  const dir = `./${book.slug}`;
  const cover = coverFragments[`${dir}/cover.html`];
  const end = endFragments[`${dir}/end.html`];
  if (!cover || !end) {
    throw new Error(`Missing reader content for ${book.slug}`);
  }

  const parts = book.parts.map((part) => {
    const html = partFragments[`${dir}/parts/${part.id}.html`];
    if (!html) {
      throw new Error(`Missing reader content for ${book.slug}/${part.id}`);
    }
    return html;
  });

  return [cover, ...parts, end].join('\n');
}
