import {
  Fragment,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { Link, Navigate, useParams, useSearchParams } from 'react-router-dom';
import { getBook } from '../content/books';
import { getReaderHtml } from '../content/readerContent';
import { readProgress, saveProgress } from '../lib/progress';
import { usePageTitle } from '../lib/usePageTitle';
import '../reader/book.css';
import '../reader/naval.css';
import '../reader/munger.css';
import '../reader/ronaldo.css';
import '../styles/reader-ui.css';

const THEME_KEY = 'ttl:reader:theme';

function getInitialNight(): boolean {
  try {
    return window.localStorage.getItem(THEME_KEY) === 'night';
  } catch {
    return false;
  }
}

export default function ReaderPage() {
  const { slug } = useParams();
  const book = getBook(slug);
  usePageTitle(book ? `${book.title} — The Thinking Lab` : 'Reader — The Thinking Lab');
  const [searchParams] = useSearchParams();
  const resume = searchParams.get('resume') === '1';

  const [night, setNight] = useState(getInitialNight);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [progressPercent, setProgressPercent] = useState(0);
  const [activePart, setActivePart] = useState(book?.parts[0]?.id ?? '');
  const [activeChapter, setActiveChapter] = useState('');
  const [showTop, setShowTop] = useState(false);
  const [scrolling, setScrolling] = useState(false);

  const sideRef = useRef<HTMLElement>(null);
  const menuBtnRef = useRef<HTMLButtonElement>(null);
  const scrollIdleRef = useRef<number | undefined>(undefined);
  const canSaveRef = useRef(false);
  const lastSavedRef = useRef(0);
  const activePartRef = useRef(activePart);
  const activeChapterRef = useRef('');
  const restoreTimeoutRef = useRef<number | undefined>(undefined);

  const bookHtml = useMemo(() => (book ? getReaderHtml(book) : ''), [book]);

  useEffect(() => {
    document.body.classList.add('reader-body');
    document.body.classList.toggle('reader-night', night);
    const themeMeta = document.querySelector('meta[name="theme-color"]');
    const previousTheme = themeMeta?.getAttribute('content') ?? '#F8F4EA';
    themeMeta?.setAttribute('content', night ? '#191614' : '#F8F4EA');
    return () => {
      document.body.classList.remove('reader-body', 'reader-night');
      themeMeta?.setAttribute('content', previousTheme);
    };
  }, [night]);

  useEffect(() => {
    try {
      window.localStorage.setItem(THEME_KEY, night ? 'night' : 'paper');
    } catch {
      // Ignore storage restrictions.
    }
  }, [night]);

  useEffect(() => {
    const previous = window.history.scrollRestoration;
    window.history.scrollRestoration = 'manual';
    return () => {
      window.history.scrollRestoration = previous;
    };
  }, []);

  useEffect(() => {
    if (!book) return;
    canSaveRef.current = false;
    const hash = window.location.hash;
    const frame = window.requestAnimationFrame(() => {
      if (hash) {
        const target = document.getElementById(hash.slice(1));
        target?.scrollIntoView({ behavior: 'auto', block: 'start' });
      } else if (resume) {
        const saved = readProgress(book.slug);
        if (saved) {
          const max = document.documentElement.scrollHeight - window.innerHeight;
          window.scrollTo({ top: (saved.percent / 100) * Math.max(0, max), behavior: 'auto' });
        }
      } else {
        window.scrollTo({ top: 0, behavior: 'auto' });
      }
      restoreTimeoutRef.current = window.setTimeout(() => {
        canSaveRef.current = true;
        // Record the restored or anchored position immediately, without
        // waiting for the reader to scroll.
        window.dispatchEvent(new Event('scroll'));
      }, 350);
    });
    return () => {
      window.cancelAnimationFrame(frame);
      if (restoreTimeoutRef.current !== undefined) {
        window.clearTimeout(restoreTimeoutRef.current);
      }
    };
  }, [book, resume]);

  const updateReadingState = useCallback(() => {
    if (!book) return;
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const percent =
      scrollable > 0
        ? Math.min(100, Math.max(0, (window.scrollY / scrollable) * 100))
        : 0;
    setProgressPercent(percent);
    setShowTop(window.scrollY > 600);

    // On narrow screens the floating arrow fades out while the page is
    // moving and comes back once the reader stops, so it never sits on a line
    // of text mid-scroll.
    setScrolling(true);
    window.clearTimeout(scrollIdleRef.current);
    scrollIdleRef.current = window.setTimeout(() => setScrolling(false), 420);

    let current = book.parts[0]?.id ?? '';
    for (const part of book.parts) {
      const element = document.getElementById(part.id);
      if (element && element.getBoundingClientRect().top <= 140) {
        current = part.id;
      } else {
        break;
      }
    }

    if (current !== activePartRef.current) {
      activePartRef.current = current;
      setActivePart(current);
    }

    // Track the chapter as well so the drawer can mark the exact position, not
    // just the enclosing part.
    let chapter = '';
    for (const part of book.parts) {
      for (const item of part.chapters) {
        const element = document.getElementById(item.id);
        if (element && element.getBoundingClientRect().top <= 140) {
          chapter = item.id;
        }
      }
    }

    if (chapter !== activeChapterRef.current) {
      activeChapterRef.current = chapter;
      setActiveChapter(chapter);
    }

    if (canSaveRef.current) {
      const now = Date.now();
      if (now - lastSavedRef.current > 600) {
        lastSavedRef.current = now;
        const active = book.parts.find((part) => part.id === current);
        saveProgress(book.slug, {
          percent,
          partId: current,
          partTitle: active?.title ?? '',
          updatedAt: now,
        });
      }
    }
  }, [book]);

  useEffect(() => {
    if (!book) return;
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(() => {
        ticking = false;
        updateReadingState();
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    updateReadingState();
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [book, updateReadingState]);

  useEffect(() => {
    if (!book) return;
    const flush = () => {
      if (!canSaveRef.current) return;
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      const percent =
        scrollable > 0
          ? Math.min(100, Math.max(0, (window.scrollY / scrollable) * 100))
          : 0;
      const active = book.parts.find((part) => part.id === activePartRef.current);
      saveProgress(book.slug, {
        percent,
        partId: activePartRef.current,
        partTitle: active?.title ?? '',
        updatedAt: Date.now(),
      });
    };
    const onVisibility = () => {
      if (document.visibilityState === 'hidden') flush();
    };
    window.addEventListener('pagehide', flush);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.removeEventListener('pagehide', flush);
      document.removeEventListener('visibilitychange', onVisibility);
      flush();
    };
  }, [book]);

  useEffect(() => {
    const side = sideRef.current;
    if (!side) return;
    const current = side.querySelector<HTMLElement>('.np.on');
    if (!current) return;
    const sideRect = side.getBoundingClientRect();
    const linkRect = current.getBoundingClientRect();
    const topPadding = 70;
    const bottomPadding = 20;
    if (linkRect.top < sideRect.top + topPadding) {
      side.scrollTop -= sideRect.top + topPadding - linkRect.top;
    } else if (linkRect.bottom > sideRect.bottom - bottomPadding) {
      side.scrollTop += linkRect.bottom - (sideRect.bottom - bottomPadding);
    }
  }, [activePart]);

  // Closing the drawer must not drop focus on <body>: that throws the reader
  // back to the top of the document on the next Tab. Return it to the button
  // that opened the drawer instead, without moving the scroll position.
  const closeDrawer = useCallback((returnFocus = true) => {
    setDrawerOpen(false);
    if (returnFocus) {
      window.requestAnimationFrame(() => {
        menuBtnRef.current?.focus({ preventScroll: true });
      });
    }
  }, []);

  // Jumping to a chapter moves the reading position; a keyboard user should
  // land on the heading they asked for rather than stay on the old link.
  const focusSection = useCallback((id: string) => {
    const element = document.getElementById(id);
    if (!element) return;
    if (!element.hasAttribute('tabindex')) element.setAttribute('tabindex', '-1');
    element.focus({ preventScroll: true });
  }, []);

  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeDrawer(true);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [drawerOpen, closeDrawer]);

  useEffect(() => {
    if (!drawerOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previous;
    };
  }, [drawerOpen]);

  useEffect(() => {
    return () => {
      window.clearTimeout(scrollIdleRef.current);
    };
  }, []);

  if (!book) return <Navigate to="/library" replace />;

  return (
    <div
      className={`reader-scope${night ? ' night' : ''}${drawerOpen ? ' drawer' : ''}`}
      data-book={book.slug}
    >
      <div className="reader-progress" aria-hidden="true">
        <span style={{ width: `${progressPercent}%` }} />
      </div>

      <header className="top">
        <div className="brand">
          <Link to="/" className="lab">
            The Thinking Lab
          </Link>
          <span className="sep" aria-hidden="true">
            /
          </span>
          <Link to={`/book/${book.slug}`} className="book">
            {book.title}
          </Link>
        </div>
        <div className="tools">
          <button
            className="tbtn"
            id="menuBtn"
            ref={menuBtnRef}
            type="button"
            onClick={() => setDrawerOpen((open) => !open)}
            aria-expanded={drawerOpen}
            aria-controls="reader-contents"
          >
            Contents
          </button>
          <button
            className="tbtn btn-ico"
            id="nightBtn"
            type="button"
            onClick={() => setNight((value) => !value)}
            aria-label={night ? 'Switch to paper reading' : 'Switch to night reading'}
            aria-pressed={night}
            title={night ? 'Paper reading' : 'Night reading'}
          >
            <svg className="i-moon" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z" />
            </svg>
            <svg className="i-sun" viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="12" cy="12" r="4.2" />
              <path d="M12 2.6v2.4M12 19v2.4M2.6 12h2.4M19 12h2.4M5.1 5.1l1.7 1.7M17.2 17.2l1.7 1.7M18.9 5.1l-1.7 1.7M6.8 17.2l-1.7 1.7" />
            </svg>
          </button>
        </div>
      </header>

      <aside className="side" id="reader-contents" ref={sideRef}>
        <div className="side-label">Contents</div>
        {book.parts.map((part) => (
          <Fragment key={part.id}>
            <a
              className={`np${activePart === part.id ? ' on' : ''}`}
              href={`#${part.id}`}
              onClick={() => {
                closeDrawer(false);
                window.requestAnimationFrame(() => focusSection(part.id));
              }}
              aria-current={activePart === part.id ? 'location' : undefined}
            >
              {part.image && (
                <div className="np-th">
                  <img
                    src={part.image}
                    alt=""
                    style={{ objectPosition: part.imagePosition }}
                    loading="lazy"
                  />
                </div>
              )}
              <div className="np-tx">
                <div className="np-k">{part.number}</div>
                <div className="np-title">{part.title}</div>
                <div className="np-sub">{part.subtitle}</div>
              </div>
            </a>
            {activePart === part.id && (
              <div className="np-ch">
                {part.chapters.map((chapter) => (
                  <a
                    key={chapter.id}
                    href={`#${chapter.id}`}
                    className={activeChapter === chapter.id ? 'on' : undefined}
                    aria-current={activeChapter === chapter.id ? 'location' : undefined}
                    onClick={() => {
                      closeDrawer(false);
                      window.requestAnimationFrame(() => focusSection(chapter.id));
                    }}
                  >
                    {chapter.title}
                  </a>
                ))}
              </div>
            )}
          </Fragment>
        ))}
      </aside>

      <div
        className="scrim"
        onClick={() => closeDrawer(true)}
        aria-hidden="true"
      />

      <main className="main">
        <div className="col" dangerouslySetInnerHTML={{ __html: bookHtml }} />
      </main>

      <button
        className={`fab${showTop ? ' show' : ''}${scrolling ? ' is-scrolling' : ''}`}
        id="fab"
        type="button"
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        aria-label="Back to top"
      >
        ↑
      </button>
    </div>
  );
}

