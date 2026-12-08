/**
 * Hand-written editorial copy for the book detail page, keyed by slug.
 *
 * Kept outside `src/content/<slug>/` on purpose: the extraction script owns that
 * folder and would overwrite anything stored there. Everything here is optional;
 * the detail page hides the sections a book does not define.
 */
export interface BookTheme {
  title: string;
  body: string;
}

export interface BookExtra {
  intro?: string;
  themes?: BookTheme[];
  start?: string;
}

export const bookExtras: Record<string, BookExtra> = {
  'the-mind-of-elon-musk': {
    intro:
      'Most books about Elon Musk tell the story of what he built. This one asks how he thinks. Drawing on interviews, talks, and public conversations, it reconstructs the intellectual habits behind his decisions — from first-principles reasoning to building organizations that can execute at scale.',
    themes: [
      {
        title: 'Think from first principles',
        body: 'Separate inherited assumptions from what is actually true, and reason upward from the underlying facts.',
      },
      {
        title: 'Build and execute',
        body: 'Turn ideas into systems that survive contact with reality — through iteration, speed, focus, and ownership.',
      },
      {
        title: 'Lead, see, and live',
        body: 'Understand how organizations scale, how technology shapes the future, and what ambition costs the person who carries it.',
      },
    ],
    start:
      'The first part is about how to think: first principles, questioning assumptions, rationality, and the limits of independent reasoning.',
  },
  'the-mind-of-steve-jobs': {
    intro:
      'Most books about Steve Jobs retell the story of Apple. This one asks how he saw. Drawing on biographies, interviews, and his own public talks, it reconstructs eighteen mindsets — from the discipline of attention to the cost of a standard almost nobody else could meet.',
    themes: [
      {
        title: 'See differently',
        body: 'Question assumptions, connect distant ideas, and notice what everyone else has taught themselves to ignore.',
      },
      {
        title: 'Focus relentlessly',
        body: 'Decide what matters, say no to everything else, and simplify until the essential thing is unmistakable.',
      },
      {
        title: 'Create exceptionally',
        body: 'Develop taste, care about craft, and integrate every part into a whole that feels inevitable.',
      },
    ],
    start:
      'The first part is about perception: curiosity, intuition, and the habit of looking at ordinary things until they become strange.',
  },
  'the-mind-of-naval-ravikant': {
    intro:
      'Most writing about Naval Ravikant arrives as a collection of aphorisms. This one asks how the pieces fit together. Drawing on his essays, podcasts, and public conversations, it follows a single argument across six parts — from wealth as productive capacity to freedom as the end it serves.',
    themes: [
      {
        title: 'Wealth is built',
        body: 'Money is earned; wealth is owned. Think in assets, equity, and code that keep working after the hours stop.',
      },
      {
        title: 'Knowledge and leverage',
        body: 'Find what only you can do, then multiply it with permissionless leverage: code, media, and capital.',
      },
      {
        title: 'Judgment and freedom',
        body: 'Long horizons, clear thinking, and wanting less turn earned wealth into a life you do not need to escape.',
      },
    ],
    start:
      'The first part is about what wealth actually is: productive capacity and ownership, not the size of a salary.',
  },
  'the-mind-of-charlie-munger': {
    intro:
      'Most writing about Charlie Munger collects his one-liners. This one follows the method underneath them. Drawing on his speeches, shareholder meetings, and published interviews, it traces a single discipline across five parts — building a latticework of models, mapping the psychology of misjudgment, inverting the problem, and knowing the edge of your competence.',
    themes: [
      {
        title: 'Build a latticework',
        body: 'Learn the big ideas of every discipline, then connect them; a fact you cannot place is a fact you cannot use.',
      },
      {
        title: 'Avoid stupidity',
        body: 'Long-run results come less from brilliant moves than from refusing the predictable ways smart people ruin themselves.',
      },
      {
        title: 'Think, then live',
        body: 'Inversion, incentives, and a margin of safety are habits of character as much as techniques of judgment.',
      },
    ],
    start:
      'The first part is about the mind itself: why intelligence is not judgment, what usable knowledge is, and how honest uncertainty protects you.',
  },
  'the-mind-of-cristiano-ronaldo': {
    intro:
      'Most writing about Cristiano Ronaldo argues about who he is. This one treats his career as a case in sustained excellence. Drawing on the public record of his decisions, routines, and reinventions, it follows seven parts — from the architecture of ambition to the discipline system, the competitive mind, mastery, resilience, leadership, and the science of staying at the top.',
    themes: [
      {
        title: 'Turn ambition into structure',
        body: 'A goal only matters when it changes how time, attention, and sacrifice are allocated — and when it becomes a standard you can act on.',
      },
      {
        title: 'Build a system, not a mood',
        body: 'Discipline is repetition with feedback: specific routines, measurable standards, recovery, and adjustments that survive motivation.',
      },
      {
        title: 'Compete, then reinvent',
        body: 'Use rivals as benchmarks, then keep changing the method as the body and the game change — without surrendering the core standard.',
      },
    ],
    start:
      'The first part is about ambition: where it comes from, what it costs, and how a dream turns into a set of concrete decisions.',
  },
};
