export interface ReadingProgress {
  percent: number;
  partId: string;
  partTitle: string;
  chapterTitle?: string;
  updatedAt: number;
}

const STORAGE_PREFIX = 'ttl:progress:';

const storageKey = (slug: string) => `${STORAGE_PREFIX}${slug}`;

export function readProgress(slug: string): ReadingProgress | null {
  try {
    const raw = window.localStorage.getItem(storageKey(slug));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<ReadingProgress>;
    if (
      typeof parsed.percent !== 'number' ||
      !Number.isFinite(parsed.percent) ||
      parsed.percent < 0 ||
      parsed.percent > 100
    ) {
      return null;
    }
    return {
      percent: parsed.percent,
      partId: typeof parsed.partId === 'string' ? parsed.partId : '',
      partTitle: typeof parsed.partTitle === 'string' ? parsed.partTitle : '',
      chapterTitle: typeof parsed.chapterTitle === 'string' ? parsed.chapterTitle : undefined,
      updatedAt: typeof parsed.updatedAt === 'number' ? parsed.updatedAt : 0,
    };
  } catch {
    return null;
  }
}

export function saveProgress(slug: string, progress: ReadingProgress): void {
  try {
    const existing = readProgress(slug);
    if (!existing && progress.percent < 0.5) return;

    // Progress records how far the reader has travelled, not where the page
    // happens to be. Scrolling back to the start must not erase completion.
    if (existing && existing.percent > progress.percent) {
      window.localStorage.setItem(
        storageKey(slug),
        JSON.stringify({
          ...progress,
          percent: existing.percent,
          partId: existing.partId,
          partTitle: existing.partTitle,
        }),
      );
      return;
    }

    window.localStorage.setItem(storageKey(slug), JSON.stringify(progress));
  } catch {
    // Private mode or a full storage quota: progress is a convenience, not a requirement.
  }
}

export function formatReadingTime(minutes: number): string {
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return rest === 0 ? `${hours} hr` : `${hours} hr ${rest} min`;
}
