export type Resource = {
  id: string;
  name: string;
  description: string;
  url: string;
  icon: string;
  /** Use "book" for cover art that should keep its portrait proportions. */
  iconShape?: 'square' | 'book';
};

/**
 * Seven resources, each verified against its current official page.
 * Names follow the live product (Gemini Notebook is the 2026 name for NotebookLM).
 */
export const resources: Resource[] = [
  {
    id: 'gemini-notebook',
    name: 'Gemini Notebook',
    description:
      'Turn your own reading materials into AI-generated audio conversations for personalized listening practice.',
    url: 'https://notebook.google/',
    icon: '/resource-assets/gemini-notebook.svg',
    iconShape: 'square',
  },
  {
    id: 'daily-english-listening',
    name: '每日英语听力',
    description:
      'Explore authentic English audio and practice listening one sentence at a time.',
    url: 'https://www.eudic.net/v4/en/app/ting',
    icon: '/resource-assets/eudic-ting.png',
    iconShape: 'square',
  },
  {
    id: 'listenleap',
    name: 'ListenLeap',
    description:
      'Learn English through podcasts and videos with bilingual subtitles and AI explanations.',
    url: 'https://www.listenleap.com/',
    icon: '/resource-assets/listenleap.png',
    iconShape: 'square',
  },
  {
    id: 'apple-podcasts',
    name: 'Apple Podcasts',
    description:
      'Immerse yourself in authentic English through interviews, conversations and stories.',
    url: 'https://podcasts.apple.com/',
    icon: '/resource-assets/apple-podcasts.png',
    iconShape: 'square',
  },
  {
    id: 'cgtn',
    name: 'CGTN',
    description:
      'Follow current affairs in English through news reports, interviews and documentaries.',
    url: 'https://www.cgtn.com/',
    icon: '/resource-assets/cgtn-logo-title.png',
    iconShape: 'square',
  },
  {
    id: 'ximalaya',
    name: '喜马拉雅',
    description:
      'Discover English audiobooks, listening programs and educational audio content.',
    url: 'https://www.ximalaya.com/',
    icon: '/resource-assets/ximalaya.png',
    iconShape: 'square',
  },
  {
    id: '100ls',
    name: '100LS',
    description:
      'Build listening and speaking skills through repeated practice with your favorite film.',
    url: 'https://product.dangdang.com/11783210389.html',
    icon: '/resource-assets/100ls-cover.jpg',
    iconShape: 'book',
  },
];
