export type PersonId = 'steve-jobs' | 'elon-musk' | 'naval-ravikant' | 'charlie-munger' | 'cristiano-ronaldo';

export type WisdomPerson = {
  id: PersonId;
  name: string;
  field: string;
  image: string;
  imagePosition: string;
};

export type WisdomQuote = {
  id: string;
  personId: PersonId;
  quoteEn: string;
  quoteZh: string;
  sourceTitle: string;
  sourceUrl: string;
  verificationStatus: 'verified_primary' | 'verified_secondary';
  rightsStatus: 'review_pending';
};

export const wisdomPeople: WisdomPerson[] = [
  {
    id: 'steve-jobs',
    name: 'Steve Jobs',
    field: 'Co-founder, Apple',
    image: '/book-assets/the-mind-of-steve-jobs/cover.jpg',
    imagePosition: '50% 24%',
  },
  {
    id: 'elon-musk',
    name: 'Elon Musk',
    field: 'Founder, SpaceX & Tesla',
    image: '/book-assets/the-mind-of-elon-musk/cover.jpg',
    imagePosition: '50% 26%',
  },
  {
    id: 'naval-ravikant',
    name: 'Naval Ravikant',
    field: 'Investor & philosopher',
    image: '/book-assets/the-mind-of-naval-ravikant/cover.jpg',
    imagePosition: '50% 30%',
  },
  {
    id: 'charlie-munger',
    name: 'Charlie Munger',
    field: 'Vice chairman, Berkshire Hathaway',
    image: '/book-assets/the-mind-of-charlie-munger/cover.jpg',
    imagePosition: '50% 26%',
  },
  {
    id: 'cristiano-ronaldo',
    name: 'Cristiano Ronaldo',
    field: 'Footballer',
    image: '/book-assets/the-mind-of-cristiano-ronaldo/cover.jpg',
    imagePosition: '50% 22%',
  },
];

const jobsSource = {
  sourceTitle: 'Stanford Commencement address, 2005',
  sourceUrl: 'https://news.stanford.edu/2005/06/12/youve-got-find-love-jobs-says/',
};

export const wisdomQuotes: Record<PersonId, WisdomQuote[]> = {
  'steve-jobs': [
    {
      id: 'jobs-01',
      personId: 'steve-jobs',
      quoteEn:
        'You can’t connect the dots looking forward; you can only connect them looking backwards. So you have to trust that the dots will somehow connect in your future.',
      quoteZh:
        '向前看，你无法把点滴串联起来；只有回头看，才能看清它们之间的联系。所以你必须相信，这些点滴终会在未来某处相连。',
      ...jobsSource,
      verificationStatus: 'verified_primary',
      rightsStatus: 'review_pending',
    },
    {
      id: 'jobs-02',
      personId: 'steve-jobs',
      quoteEn:
        'Your work is going to fill a large part of your life, and the only way to be truly satisfied is to do what you believe is great work. And the only way to do great work is to love what you do.',
      quoteZh:
        '工作将占据你人生很大一部分。真正令你满足的，是去做你认为了不起的事；而成就了不起的唯一方式，是热爱你所做的事。',
      ...jobsSource,
      verificationStatus: 'verified_primary',
      rightsStatus: 'review_pending',
    },
    {
      id: 'jobs-03',
      personId: 'steve-jobs',
      quoteEn:
        'Remembering that you are going to die is the best way I know to avoid the trap of thinking you have something to lose. You are already naked. There is no reason not to follow your heart.',
      quoteZh:
        '记住自己终将死去，是我所知避免“患得患失”陷阱的最好办法。你本就赤身而来，一无所有，没有理由不追随自己的内心。',
      ...jobsSource,
      verificationStatus: 'verified_primary',
      rightsStatus: 'review_pending',
    },
    {
      id: 'jobs-04',
      personId: 'steve-jobs',
      quoteEn:
        'Your time is limited, so don’t waste it living someone else’s life. Don’t be trapped by dogma — which is living with the results of other people’s thinking.',
      quoteZh:
        '你的时间有限，别浪费在过别人的生活上。不要被教条困住——那是活在别人思考的结果里。',
      ...jobsSource,
      verificationStatus: 'verified_primary',
      rightsStatus: 'review_pending',
    },
    {
      id: 'jobs-05',
      personId: 'steve-jobs',
      quoteEn:
        'Death is very likely the single best invention of life. It is life’s change agent. It clears out the old to make way for the new.',
      quoteZh:
        '死亡很可能是生命最好的发明。它是生命的变革者：清除旧的，为新的让路。',
      ...jobsSource,
      verificationStatus: 'verified_primary',
      rightsStatus: 'review_pending',
    },
    {
      id: 'jobs-06',
      personId: 'steve-jobs',
      quoteEn:
        'Design is not just what it looks like and feels like. Design is how it works.',
      quoteZh: '设计不只是外观和手感，设计关乎它如何运作。',
      sourceTitle: 'The Guts of a New Machine, The New York Times Magazine, 2003',
      sourceUrl:
        'https://www.nytimes.com/2003/11/30/magazine/the-guts-of-a-new-machine.html',
      verificationStatus: 'verified_secondary',
      rightsStatus: 'review_pending',
    },
    {
      id: 'jobs-07',
      personId: 'steve-jobs',
      quoteEn:
        'Technology alone is not enough. It’s technology married with liberal arts, married with the humanities, that yields us the result that makes our heart sing.',
      quoteZh:
        '仅有技术是不够的。只有技术与人文、与博雅教育结合，才能产生让我们心弦共鸣的结果。',
      sourceTitle: 'iPad 2 launch event, 2011',
      sourceUrl: 'https://fortune.com/2011/04/03/ipad-ad-as-mission-statement/',
      verificationStatus: 'verified_secondary',
      rightsStatus: 'review_pending',
    },
    {
      id: 'jobs-08',
      personId: 'steve-jobs',
      quoteEn:
        'A lot of times, people don’t know what they want until you show it to them.',
      quoteZh: '很多时候，人们并不知道自己想要什么，直到你把它摆在他们面前。',
      sourceTitle: 'BusinessWeek interview, 1998',
      sourceUrl:
        'https://www.bloomberg.com/news/articles/1998-05-25/steve-jobs-on-apples-resurgence',
      verificationStatus: 'verified_secondary',
      rightsStatus: 'review_pending',
    },
    {
      id: 'jobs-09',
      personId: 'steve-jobs',
      quoteEn:
        'Simple can be harder than complex: You have to work hard to get your thinking clean to make it simple. But it’s worth it in the end because once you get there, you can move mountains.',
      quoteZh:
        '简单往往比复杂更难：你必须费力理清思路，才能做到简单。但最终值得——因为一旦做到，你就能移山。',
      sourceTitle: 'BusinessWeek interview, 1998',
      sourceUrl:
        'https://www.bloomberg.com/news/articles/1998-05-25/steve-jobs-on-apples-resurgence',
      verificationStatus: 'verified_secondary',
      rightsStatus: 'review_pending',
    },
    {
      id: 'jobs-10',
      personId: 'steve-jobs',
      quoteEn: 'Stay hungry. Stay foolish.',
      quoteZh: '求知若饥，虚心若愚。',
      sourceTitle:
        'Stanford Commencement address, 2005 — closing words borrowed from the Whole Earth Catalog',
      sourceUrl: 'https://news.stanford.edu/2005/06/12/youve-got-find-love-jobs-says/',
      verificationStatus: 'verified_primary',
      rightsStatus: 'review_pending',
    },
  ],

  'elon-musk': [
    {
      id: 'musk-01',
      personId: 'elon-musk',
      quoteEn:
        'Boil things down to their fundamental truths and reason up from there, as opposed to reasoning by analogy.',
      quoteZh: '把问题还原到最基本的事实，再从那里向上推理，而不是靠类比来推理。',
      sourceTitle: 'TED interview with Chris Anderson, 2013',
      sourceUrl: 'https://www.elonmuskarchive.org/video/ted-2013-02-27',
      verificationStatus: 'verified_primary',
      rightsStatus: 'review_pending',
    },
    {
      id: 'musk-02',
      personId: 'elon-musk',
      quoteEn:
        'When you want to do something new, you have to apply the physics approach.',
      quoteZh: '当你想做一件全新的事，必须采用物理学的方法。',
      sourceTitle: 'TED interview with Chris Anderson, 2013',
      sourceUrl: 'https://www.elonmuskarchive.org/video/ted-2013-02-27',
      verificationStatus: 'verified_primary',
      rightsStatus: 'review_pending',
    },
    {
      id: 'musk-03',
      personId: 'elon-musk',
      quoteEn:
        'One of the biggest mistakes people generally make, and I’m guilty of it too, is wishful thinking.',
      quoteZh:
        '人们最常犯的错误之一，就是一厢情愿的思维——我自己也常犯。',
      sourceTitle: 'World Government Summit, 2017',
      sourceUrl:
        'https://www.elonmuskarchive.org/video/world-government-summit-2017-02-13',
      verificationStatus: 'verified_primary',
      rightsStatus: 'review_pending',
    },
    {
      id: 'musk-04',
      personId: 'elon-musk',
      quoteEn:
        'Always take the position that you are some degree wrong and your goal is to be less wrong over time.',
      quoteZh:
        '始终假设自己在某种程度上是错的，而你的目标，是随着时间推移，错得越来越少。',
      sourceTitle: 'World Government Summit, 2017',
      sourceUrl:
        'https://www.elonmuskarchive.org/video/world-government-summit-2017-02-13',
      verificationStatus: 'verified_primary',
      rightsStatus: 'review_pending',
    },
    {
      id: 'musk-05',
      personId: 'elon-musk',
      quoteEn:
        'When something is important enough, you do it even if the odds are not in your favor.',
      quoteZh: '当一件事足够重要，即使胜算不在你这边，你也会去做。',
      sourceTitle: '60 Minutes interview with Scott Pelley, 2012',
      sourceUrl:
        'https://www.cbsnews.com/news/us-china-russia-elon-musk-entrepreneurs-insane-vision-becomes-reality/',
      verificationStatus: 'verified_secondary',
      rightsStatus: 'review_pending',
    },
    {
      id: 'musk-06',
      personId: 'elon-musk',
      quoteEn:
        'I don’t ever give up. I mean, I’d have to be dead or completely incapacitated.',
      quoteZh: '我从不放弃。要让我放弃，除非我死了，或者彻底失去行动能力。',
      sourceTitle: '60 Minutes interview with Scott Pelley, 2012',
      sourceUrl:
        'https://www.cbsnews.com/news/spacex-entrepreneurs-race-to-space/',
      verificationStatus: 'verified_secondary',
      rightsStatus: 'review_pending',
    },
    {
      id: 'musk-07',
      personId: 'elon-musk',
      quoteEn:
        'Failure is an option here. If things are not failing, you are not innovating enough.',
      quoteZh: '在这里，失败是可以接受的。如果事情没有失败，说明你创新得还不够。',
      sourceTitle: 'Fast Company, 2005',
      sourceUrl:
        'https://www.foxbusiness.com/money/elon-musk-fired-paypay-founded-tesla-spacex.amp',
      verificationStatus: 'verified_secondary',
      rightsStatus: 'review_pending',
    },
    {
      id: 'musk-08',
      personId: 'elon-musk',
      quoteEn: 'First, make your requirements less dumb.',
      quoteZh: '第一步，是让你的需求变得没那么愚蠢。',
      sourceTitle: 'Starbase tour with Everyday Astronaut, 2021',
      sourceUrl:
        'https://www.elonmuskarchive.org/video/starbase-tour-with-everyday-astronaut-part-1-202',
      verificationStatus: 'verified_primary',
      rightsStatus: 'review_pending',
    },
    {
      id: 'musk-09',
      personId: 'elon-musk',
      quoteEn: 'I would like to die on Mars. Just not on impact.',
      quoteZh: '我希望死在火星上。只是别是撞击而死。',
      sourceTitle: 'SXSW keynote, 2013',
      sourceUrl:
        'https://www.hollywoodreporter.com/news/general-news/sxsw-elon-musk-would-like-427154/',
      verificationStatus: 'verified_secondary',
      rightsStatus: 'review_pending',
    },
    {
      id: 'musk-10',
      personId: 'elon-musk',
      quoteEn:
        'You want to wake up in the morning and think the future is going to be great.',
      quoteZh: '你希望清晨醒来时，相信未来会很棒。',
      sourceTitle: 'International Astronautical Congress, 2017',
      sourceUrl: 'https://www.elonmuskarchive.org/video/iac-2017-09-29',
      verificationStatus: 'verified_primary',
      rightsStatus: 'review_pending',
    },
  ],

  'naval-ravikant': [
    {
      id: 'naval-01',
      personId: 'naval-ravikant',
      quoteEn:
        'Seek wealth, not money or status. Wealth is having assets that earn while you sleep.',
      quoteZh:
        '追求财富，而不是金钱或地位。财富是那些在你睡觉时仍在为你赚钱的资产。',
      sourceTitle: 'The Almanack of Naval Ravikant — How to Get Rich',
      sourceUrl:
        'https://www.navalmanack.com/almanack-of-naval-ravikant/understanding-how-wealth-is-created',
      verificationStatus: 'verified_primary',
      rightsStatus: 'review_pending',
    },
    {
      id: 'naval-02',
      personId: 'naval-ravikant',
      quoteEn:
        'You’re not going to get rich renting out your time. You must own equity — a piece of a business — to gain your financial freedom.',
      quoteZh:
        '靠出租时间无法致富。你必须拥有股权——企业的一部分——才能获得财务自由。',
      sourceTitle: 'The Almanack of Naval Ravikant — How to Get Rich',
      sourceUrl:
        'https://www.navalmanack.com/almanack-of-naval-ravikant/understanding-how-wealth-is-created',
      verificationStatus: 'verified_primary',
      rightsStatus: 'review_pending',
    },
    {
      id: 'naval-03',
      personId: 'naval-ravikant',
      quoteEn:
        'Pick an industry where you can play long-term games with long-term people.',
      quoteZh: '选择一个能与长期主义者一起玩长期游戏的行业。',
      sourceTitle: 'The Almanack of Naval Ravikant — How to Get Rich',
      sourceUrl:
        'https://www.navalmanack.com/almanack-of-naval-ravikant/understanding-how-wealth-is-created',
      verificationStatus: 'verified_primary',
      rightsStatus: 'review_pending',
    },
    {
      id: 'naval-04',
      personId: 'naval-ravikant',
      quoteEn:
        'Play iterated games. All the returns in life, whether in wealth, relationships, or knowledge, come from compound interest.',
      quoteZh:
        '玩重复博弈。人生中所有的回报——财富、关系、知识——都来自复利。',
      sourceTitle: 'The Almanack of Naval Ravikant — How to Get Rich',
      sourceUrl:
        'https://www.navalmanack.com/almanack-of-naval-ravikant/understanding-how-wealth-is-created',
      verificationStatus: 'verified_primary',
      rightsStatus: 'review_pending',
    },
    {
      id: 'naval-05',
      personId: 'naval-ravikant',
      quoteEn:
        'Learn to sell. Learn to build. If you can do both, you will be unstoppable.',
      quoteZh: '学会销售，学会构建。两者兼备，你将势不可挡。',
      sourceTitle: 'The Almanack of Naval Ravikant — How to Get Rich',
      sourceUrl:
        'https://www.navalmanack.com/almanack-of-naval-ravikant/understanding-how-wealth-is-created',
      verificationStatus: 'verified_primary',
      rightsStatus: 'review_pending',
    },
    {
      id: 'naval-06',
      personId: 'naval-ravikant',
      quoteEn:
        'Specific knowledge is knowledge you cannot be trained for. If society can train you, it can train someone else and replace you.',
      quoteZh:
        '专长知识是无法被培训出来的知识。如果社会能培训你，它也能培训别人来取代你。',
      sourceTitle: 'The Almanack of Naval Ravikant — How to Get Rich',
      sourceUrl:
        'https://www.navalmanack.com/almanack-of-naval-ravikant/understanding-how-wealth-is-created',
      verificationStatus: 'verified_primary',
      rightsStatus: 'review_pending',
    },
    {
      id: 'naval-07',
      personId: 'naval-ravikant',
      quoteEn:
        'Become the best in the world at what you do. Keep redefining what you do until this is true.',
      quoteZh:
        '成为世界上你所做之事最顶尖的人。不断重新定义你做的事，直到这句话成真。',
      sourceTitle: 'The Almanack of Naval Ravikant — How to Get Rich',
      sourceUrl:
        'https://www.navalmanack.com/almanack-of-naval-ravikant/understanding-how-wealth-is-created',
      verificationStatus: 'verified_primary',
      rightsStatus: 'review_pending',
    },
    {
      id: 'naval-08',
      personId: 'naval-ravikant',
      quoteEn: 'Read what you love until you love to read.',
      quoteZh: '读你热爱的东西，直到你爱上阅读。',
      sourceTitle: 'The Almanack of Naval Ravikant — Learn to Love to Read',
      sourceUrl:
        'https://www.navalmanack.com/almanack-of-naval-ravikant/learn-to-love-to-read',
      verificationStatus: 'verified_primary',
      rightsStatus: 'review_pending',
    },
    {
      id: 'naval-09',
      personId: 'naval-ravikant',
      quoteEn:
        'Happiness is a choice. If you believe it’s a choice, you can start working on it.',
      quoteZh: '幸福是一种选择。如果你相信它是选择，你就可以开始练习它。',
      sourceTitle: 'The Almanack of Naval Ravikant — Happiness Is Learned',
      sourceUrl:
        'https://www.navalmanack.com/almanack-of-naval-ravikant/happiness-is-learned',
      verificationStatus: 'verified_primary',
      rightsStatus: 'review_pending',
    },
    {
      id: 'naval-10',
      personId: 'naval-ravikant',
      quoteEn:
        'Happiness is what’s there when you remove the sense that something is missing in your life.',
      quoteZh:
        '幸福，是当你移除“人生缺了点什么”的感觉之后，仍然留在那里的东西。',
      sourceTitle: 'The Almanack of Naval Ravikant — Happiness Is Learned',
      sourceUrl:
        'https://www.navalmanack.com/almanack-of-naval-ravikant/happiness-is-learned',
      verificationStatus: 'verified_primary',
      rightsStatus: 'review_pending',
    },
  ],

  'charlie-munger': [
    {
      id: 'munger-01',
      personId: 'charlie-munger',
      quoteEn:
        'Spend each day trying to be a little wiser than you were when you woke up.',
      quoteZh: '每天睡前，试着比清晨醒来时更聪明一点。',
      sourceTitle: 'Poor Charlie’s Almanack',
      sourceUrl: 'https://www.expensivity.com/quotations/charlie-munger-quotations/',
      verificationStatus: 'verified_secondary',
      rightsStatus: 'review_pending',
    },
    {
      id: 'munger-02',
      personId: 'charlie-munger',
      quoteEn:
        'It is remarkable how much long-term advantage people like us have gotten by trying to be consistently not stupid, instead of trying to be very intelligent.',
      quoteZh:
        '像我们这样的人，长期优势惊人，靠的不是试图绝顶聪明，而是持续不犯蠢。',
      sourceTitle: 'Wesco Financial annual report, 1989',
      sourceUrl: 'https://quoteinvestigator.com/2025/08/25/not-stupid/',
      verificationStatus: 'verified_primary',
      rightsStatus: 'review_pending',
    },
    {
      id: 'munger-03',
      personId: 'charlie-munger',
      quoteEn:
        'I constantly see people rise in life who are not the smartest, sometimes not even the most diligent, but they are learning machines.',
      quoteZh:
        '我常看到一些人在生活中不断上升：他们不是最聪明的，有时甚至不是最勤奋的，但他们是学习机器。',
      sourceTitle: 'USC Law School commencement address, 2007',
      sourceUrl:
        'https://www.gurufocus.com/news/8539/charlie-mungers-keynote-speech-at-usc-school-of-law-commencement',
      verificationStatus: 'verified_secondary',
      rightsStatus: 'review_pending',
    },
    {
      id: 'munger-04',
      personId: 'charlie-munger',
      quoteEn: 'The safest way to get what you want is to deserve what you want.',
      quoteZh: '得到你想要的东西，最稳妥的方式，是让自己配得上它。',
      sourceTitle:
        'USC Law School commencement address, 2007 / Poor Charlie’s Almanack',
      sourceUrl:
        'https://www.gurufocus.com/news/8539/charlie-mungers-keynote-speech-at-usc-school-of-law-commencement',
      verificationStatus: 'verified_secondary',
      rightsStatus: 'review_pending',
    },
    {
      id: 'munger-05',
      personId: 'charlie-munger',
      quoteEn:
        'The big money is not in the buying and selling, but in the waiting.',
      quoteZh: '大钱不在买卖之中，而在等待之中。',
      sourceTitle: 'Poor Charlie’s Almanack',
      sourceUrl:
        'https://marketrealist.com/what-are-some-lessons-to-learn-from-charlie-munger/',
      verificationStatus: 'verified_secondary',
      rightsStatus: 'review_pending',
    },
    {
      id: 'munger-06',
      personId: 'charlie-munger',
      quoteEn:
        'It’s not supposed to be easy. Anyone who finds it easy is stupid.',
      quoteZh: '这件事本就不该容易。谁觉得容易，谁就是愚蠢。',
      sourceTitle: 'USC Law School commencement address, 2007',
      sourceUrl: 'https://quotebook.io/quotes/people/charlie-munger/',
      verificationStatus: 'verified_secondary',
      rightsStatus: 'review_pending',
    },
    {
      id: 'munger-07',
      personId: 'charlie-munger',
      quoteEn:
        'You don’t have to be brilliant, only a little wiser than the other guys, on average, for a long time.',
      quoteZh:
        '你不必绝顶聪明，只要在很长的时间里，平均比其他人稍微明智一点。',
      sourceTitle: 'USC Law School commencement address, 2007',
      sourceUrl: 'https://quotebook.io/quotes/people/charlie-munger/',
      verificationStatus: 'verified_secondary',
      rightsStatus: 'review_pending',
    },
    {
      id: 'munger-08',
      personId: 'charlie-munger',
      quoteEn: 'Wisdom acquisition is a moral duty.',
      quoteZh: '获取智慧是一种道德责任。',
      sourceTitle: 'USC Law School commencement address, 2007',
      sourceUrl:
        'https://www.gurufocus.com/news/8539/charlie-mungers-keynote-speech-at-usc-school-of-law-commencement',
      verificationStatus: 'verified_secondary',
      rightsStatus: 'review_pending',
    },
    {
      id: 'munger-09',
      personId: 'charlie-munger',
      quoteEn: 'Don’t work for anyone you don’t respect and admire.',
      quoteZh: '不要为你既不尊重也不敬佩的人工作。',
      sourceTitle: 'Poor Charlie’s Almanack — career advice',
      sourceUrl:
        'https://books.chrisgillaspy.com/2017/01/poor-charlies-almanack-expanded-third.html',
      verificationStatus: 'verified_secondary',
      rightsStatus: 'review_pending',
    },
    {
      id: 'munger-10',
      personId: 'charlie-munger',
      quoteEn:
        'The highest form that a civilization can reach is a seamless web of deserved trust.',
      quoteZh: '文明能达到的最高形态，是一张由“应得的信任”织成的无缝之网。',
      sourceTitle: 'USC Law School commencement address, 2007',
      sourceUrl:
        'https://www.gurufocus.com/news/8539/charlie-mungers-keynote-speech-at-usc-school-of-law-commencement',
      verificationStatus: 'verified_secondary',
      rightsStatus: 'review_pending',
    },
  ],

  'cristiano-ronaldo': [
    {
      id: 'ronaldo-01',
      personId: 'cristiano-ronaldo',
      quoteEn: 'I worked for my success. Talent is not enough.',
      quoteZh: '我的成功来自努力。仅有天赋是不够的。',
      sourceTitle: 'Football Italia, quoting ITV’s Piers Morgan interview, 2019',
      sourceUrl: 'https://football-italia.net/ronaldo-juve-goal-my-favourite/',
      verificationStatus: 'verified_secondary',
      rightsStatus: 'review_pending',
    },
    {
      id: 'ronaldo-02',
      personId: 'cristiano-ronaldo',
      quoteEn: 'Dedication, hard work all the time, and belief.',
      quoteZh: '专注、始终如一的努力，以及信念。',
      sourceTitle: 'Ronaldo (2015 documentary)',
      sourceUrl: 'https://www.imdb.com/title/tt5065822/',
      verificationStatus: 'verified_primary',
      rightsStatus: 'review_pending',
    },
    {
      id: 'ronaldo-03',
      personId: 'cristiano-ronaldo',
      quoteEn:
        'Hard work is the only key to success. You have to work when you don’t feel like working.',
      quoteZh: '努力是成功的唯一钥匙。哪怕不想练，也必须练。',
      sourceTitle: 'Ronaldo (2015 documentary)',
      sourceUrl: 'https://www.imdb.com/title/tt5065822/',
      verificationStatus: 'verified_primary',
      rightsStatus: 'review_pending',
    },
    {
      id: 'ronaldo-04',
      personId: 'cristiano-ronaldo',
      quoteEn:
        'I think I’m good, but I think my main strength is my mind. It’s my strongest point.',
      quoteZh: '我认为自己不错，但我最大的优势是头脑。那是我最强的地方。',
      sourceTitle: 'Ronaldo (2015 documentary)',
      sourceUrl: 'https://www.imdb.com/title/tt5065822/',
      verificationStatus: 'verified_primary',
      rightsStatus: 'review_pending',
    },
    {
      id: 'ronaldo-05',
      personId: 'cristiano-ronaldo',
      quoteEn:
        'I am not a perfectionist, but I like to feel that things are done well. More important than that, I feel an endless need to learn, to improve, to evolve — not only to please the coach and the fans, but also to feel satisfied with myself.',
      quoteZh:
        '我不是完美主义者，但我希望事情被做好。更重要的是，我始终渴望学习、进步、进化——不只是为了取悦教练和球迷，也是为了让自己满意。',
      sourceTitle: 'UEFA.com, “Ronaldo on Ronaldo”',
      sourceUrl:
        'https://www.uefa.com/uefachampionsleague/news/0240-0e9820faf5bc-aef12ea39713-1000--how-do-gerd-muller-lionel-messi-and-cristiano-ronaldo-co/',
      verificationStatus: 'verified_secondary',
      rightsStatus: 'review_pending',
    },
    {
      id: 'ronaldo-06',
      personId: 'cristiano-ronaldo',
      quoteEn:
        'It is my conviction that there are no limits to learning, and that it can never stop, no matter what our age.',
      quoteZh:
        '我坚信学习没有上限，无论我们多大年纪，它都不该停止。',
      sourceTitle: 'UEFA.com, “Ronaldo on Ronaldo”',
      sourceUrl:
        'https://www.uefa.com/uefachampionsleague/news/0240-0e9820faf5bc-aef12ea39713-1000--how-do-gerd-muller-lionel-messi-and-cristiano-ronaldo-co/',
      verificationStatus: 'verified_secondary',
      rightsStatus: 'review_pending',
    },
    {
      id: 'ronaldo-07',
      personId: 'cristiano-ronaldo',
      quoteEn:
        'I don’t follow the records, the records follow me. I’m addicted to the success, and I don’t think it’s something bad.',
      quoteZh:
        '我不追逐纪录，纪录追着我跑。我对成功上瘾，而我不觉得这是坏事。',
      sourceTitle: 'ITV interview with Piers Morgan, 2019',
      sourceUrl:
        'https://www.the-independent.com/sport/football/european/cristiano-ronaldo-piers-morgan-interview-lionel-messi-ballon-d-or-champions-league-a9109736.html',
      verificationStatus: 'verified_secondary',
      rightsStatus: 'review_pending',
    },
    {
      id: 'ronaldo-08',
      personId: 'cristiano-ronaldo',
      quoteEn: 'If you’re not motivated, it’s better to stop.',
      quoteZh: '如果你没有动力，最好停下来。',
      sourceTitle: 'ITV interview with Piers Morgan, 2019',
      sourceUrl:
        'https://www.the-independent.com/sport/football/european/cristiano-ronaldo-piers-morgan-interview-lionel-messi-ballon-d-or-champions-league-a9109736.html',
      verificationStatus: 'verified_secondary',
      rightsStatus: 'review_pending',
    },
    {
      id: 'ronaldo-09',
      personId: 'cristiano-ronaldo',
      quoteEn:
        'We are not friends, but we have shared this stage for 15 years. I know that he has pushed me to be a better player and I have pushed him to be a better player as well.',
      quoteZh:
        '我们不是朋友，但在同一个舞台上共享了十五年。我知道他推动我成为更好的球员，我也推动他成为更好的球员。',
      sourceTitle: 'ITV interview with Piers Morgan, 2019',
      sourceUrl:
        'https://www.the-independent.com/sport/football/european/cristiano-ronaldo-piers-morgan-interview-lionel-messi-ballon-d-or-champions-league-a9109736.html',
      verificationStatus: 'verified_secondary',
      rightsStatus: 'review_pending',
    },
    {
      id: 'ronaldo-10',
      personId: 'cristiano-ronaldo',
      quoteEn:
        'I care for the people who like me. I’m not wasting time for the people who don’t like me.',
      quoteZh:
        '我在意喜欢我的人；我不会把时间浪费在不喜欢我的人身上。',
      sourceTitle: 'Piers Morgan Uncensored, 2022',
      sourceUrl:
        'https://www.mirror.co.uk/sport/football/news/cristiano-ronaldo-piersmorgan-full-transcript-28510557.amp',
      verificationStatus: 'verified_secondary',
      rightsStatus: 'review_pending',
    },
  ],
};




