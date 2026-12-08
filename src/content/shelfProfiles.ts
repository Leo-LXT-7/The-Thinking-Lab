/**
 * Home-shelf presentation copy, keyed by slug.
 *
 * The shelf is a directory, not the place for the full argument: the Library
 * and book detail pages already carry the long titles and descriptions. Each
 * card therefore shows only the person, one English line, and one Chinese line.
 */
export interface ShelfProfile {
  name: string;
  art: string;
  artZh: string;
}

export const shelfProfiles: Record<string, ShelfProfile> = {
  'the-mind-of-elon-musk': {
    name: 'Elon Musk',
    art: 'The Art of Solving',
    artZh: '第一性原理与创新',
  },
  'the-mind-of-steve-jobs': {
    name: 'Steve Jobs',
    art: 'The Art of Creating',
    artZh: '创造与产品思维',
  },
  'the-mind-of-naval-ravikant': {
    name: 'Naval Ravikant',
    art: 'The Art of Wealth',
    artZh: '财富与自由',
  },
  'the-mind-of-charlie-munger': {
    name: 'Charlie Munger',
    art: 'The Art of Thinking',
    artZh: '心智模型与决策',
  },
  'the-mind-of-cristiano-ronaldo': {
    name: 'Cristiano Ronaldo',
    art: 'The Art of Excellence',
    artZh: '纪律、竞争与长期卓越',
  },
};
