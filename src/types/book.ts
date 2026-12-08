export interface BookSection {
  no: string;
  title: string;
}

export interface BookChapter {
  id: string;
  title: string;
  sections: BookSection[];
}

export interface BookPart {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  tagline: string;
  image: string;
  imagePosition: string;
  wordCount: number;
  chapters: BookChapter[];
}

export interface Book {
  slug: string;
  title: string;
  subtitle: string;
  description: string;
  series: string;
  volume: string;
  coverImage: string;
  coverAlt: string;
  wordCount: number;
  chapterCount: number;
  sectionCount: number;
  readingMinutes: number;
  openingCount: number;
  closingCount: number;
  parts: BookPart[];
}
