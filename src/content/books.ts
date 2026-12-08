import type { Book } from '../types/book';

/**
 * Content is discovered from the folder layout so a new volume only requires
 * adding its content directory, not editing this module or the reader.
 */
const bookMeta = import.meta.glob<Book>('./*/meta.json', {
  eager: true,
  import: 'default',
});

/**
 * Volumes are numbered by the library, not by slug, so the shelf keeps its
 * intended reading order (One, Two, Three) however the folders are named.
 */
const VOLUME_ORDER: Record<string, number> = {
  'Volume One': 1,
  'Volume Two': 2,
  'Volume Three': 3,
  'Volume Four': 4,
  'Volume Five': 5,
};

export const books: Book[] = Object.entries(bookMeta)
  .sort(([a], [b]) => a.localeCompare(b))
  .map(([, book]) => book)
  .sort((a, b) => (VOLUME_ORDER[a.volume] ?? 99) - (VOLUME_ORDER[b.volume] ?? 99));

export function getBook(slug: string | undefined): Book | undefined {
  return books.find((book) => book.slug === slug);
}

export interface UpcomingVolume {
  title: string;
  focus: string;
}

export const upcomingVolumes: UpcomingVolume[] = [];

