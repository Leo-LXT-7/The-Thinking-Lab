/**
 * Volumes that are announced but not written. They appear on the home shelf as
 * muted "coming soon" cards and each links to its own planning page — no
 * chapters, no reader, no progress. Keep this list separate from `books.ts`:
 * nothing here is countable as a published volume.
 */
export interface UpcomingPerson {
  slug: string;
  name: string;
  /** Portrait used on the shelf card, served from /public/portraits. */
  cover: string;
  coverAlt: string;
  /** Matches the shelf wording pattern: The Art of … */
  art: string;
  /** One short Chinese line, same pattern as the live shelf cards. */
  artZh: string;
  /** One English positioning line for the planning page. */
  tagline: string;
  /** Introduction paragraphs: influence, contribution, and what the volume will do. */
  intro: string[];
}

export const upcomingPeople: UpcomingPerson[] = [
  {
    slug: 'kobe-bryant',
    name: 'Kobe Bryant',
    cover: '/portraits/kobe-bryant.jpg',
    coverAlt: 'Portrait of Kobe Bryant in a Los Angeles Lakers jersey',
    art: 'The Art of Mastery',
    artZh: '极致训练与曼巴精神',
    tagline:
      'A method for turning repetition into mastery — and pressure into attention.',
    intro: [
      'Kobe Bryant played twenty seasons for the Los Angeles Lakers and won five championships, but the part worth studying is not the trophy case. He treated his own game as a problem to be solved: studying footage, isolating weaknesses, designing repetitions, and rehearsing decisions long before the moment arrived.',
      'This volume will extract that operating system — how he set standards, how he absorbed criticism, how he separated preparation from performance — rather than retell a career. The subject is a transferable method for deliberate improvement, not a tribute.',
      'The book is in planning. No chapters are written yet; structure, sources, and length will be settled before drafting begins.',
    ],
  },
  {
    slug: 'warren-buffett',
    name: 'Warren Buffett',
    cover: '/portraits/warren-buffett.jpg',
    coverAlt: 'Portrait of Warren Buffett wearing glasses and a red tie',
    art: 'The Art of Compounding',
    artZh: '复利思维与长期主义',
    tagline:
      'A method for deciding slowly, holding long, and letting time do the work.',
    intro: [
      'Warren Buffett built Berkshire Hathaway into one of the most studied companies in the world, and his shareholder letters have become a body of practical reasoning in their own right. The interesting material sits underneath: a circle of competence kept deliberately small, a margin of safety applied to uncertainty, and a temperament that can wait.',
      'This volume will extract the decision rules — how to size a bet, when to do nothing, how to price patience — rather than narrate a life. It is a book about judgment under uncertainty, which is useful far beyond investing.',
      'The book is in planning. No chapters are written yet.',
    ],
  },
  {
    slug: 'richard-feynman',
    name: 'Richard Feynman',
    cover: '/portraits/richard-feynman.jpg',
    coverAlt: 'Profile portrait of Richard Feynman in front of a chalkboard',
    art: 'The Art of Understanding',
    artZh: '好奇心与科学思维',
    tagline:
      'A method for understanding anything well enough to explain it plainly.',
    intro: [
      'Richard Feynman shared the 1965 Nobel Prize in Physics for his work in quantum electrodynamics, and the diagrams that carry his name changed how physicists calculate. What makes him worth a volume is not the physics alone but the standard he held himself to: if you cannot explain it plainly, you do not yet understand it.',
      'This volume will extract that standard as a working method — how to notice that you are fooling yourself, how to rebuild an idea from first principles, how to keep curiosity alive past the point where expertise usually kills it.',
      'The book is in planning. Research and structure are not finished.',
    ],
  },
  {
    slug: 'bruce-lee',
    name: 'Bruce Lee',
    cover: '/portraits/bruce-lee.jpg',
    coverAlt: 'Portrait of Bruce Lee against a blue background',
    art: 'The Art of Adapting',
    artZh: '适应、简化与自我突破',
    tagline:
      'A method for staying formless when the situation refuses to hold still.',
    intro: [
      'Bruce Lee is remembered as a martial artist and actor, but his real contribution was a way of learning: take what works, discard what does not, and refuse loyalty to a form that has stopped serving you. Jeet Kune Do was less a style than an argument against styles.',
      'This volume will extract that adaptive method — how to absorb across disciplines, how to strip a technique down to its function, how to stay fluid when the situation changes faster than the plan.',
      'The book is in planning. The outline does not exist yet.',
    ],
  },
];

export function getUpcomingPerson(slug: string | undefined): UpcomingPerson | undefined {
  return upcomingPeople.find((person) => person.slug === slug);
}