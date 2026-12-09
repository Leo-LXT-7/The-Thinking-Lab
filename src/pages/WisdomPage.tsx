import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  wisdomPeople,
  wisdomQuotes,
  type PersonId,
} from '../content/wisdom';
import { usePageTitle } from '../lib/usePageTitle';

const initialPerson: PersonId = 'steve-jobs';

/** `?figure=<id>` mirrors the selected tab so a single quote page is shareable. */
function isPersonId(value: string | null): value is PersonId {
  return wisdomPeople.some((person) => person.id === value);
}

export default function WisdomPage() {
  usePageTitle('Words of Wisdom — The Thinking Lab');
  const [searchParams, setSearchParams] = useSearchParams();
  const requested = searchParams.get('figure');
  const [activeId, setActiveId] = useState<PersonId>(
    isPersonId(requested) ? requested : initialPerson,
  );
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const copyTimer = useRef<number | null>(null);

  function selectPerson(id: PersonId) {
    setActiveId(id);
    // Replace rather than push: switching tabs is not a navigation step, but
    // the address bar must always describe what is on screen.
    setSearchParams({ figure: id }, { replace: true });
  }

  const activeIndex = wisdomPeople.findIndex((person) => person.id === activeId);
  const activePerson = wisdomPeople[activeIndex] ?? wisdomPeople[0];
  const activeQuotes = wisdomQuotes[activePerson.id];

  useEffect(() => {
    setCopiedId(null);
    if (copyTimer.current !== null) {
      window.clearTimeout(copyTimer.current);
      copyTimer.current = null;
    }
  }, [activeId]);

  useEffect(
    () => () => {
      if (copyTimer.current !== null) window.clearTimeout(copyTimer.current);
    },
    [],
  );

  async function copyQuote(id: string, text: string) {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const field = document.createElement('textarea');
      field.value = text;
      field.setAttribute('readonly', '');
      field.style.position = 'fixed';
      field.style.opacity = '0';
      document.body.appendChild(field);
      field.select();
      try {
        document.execCommand('copy');
      } finally {
        document.body.removeChild(field);
      }
    }

    setCopiedId(id);
    if (copyTimer.current !== null) window.clearTimeout(copyTimer.current);
    copyTimer.current = window.setTimeout(() => {
      setCopiedId(null);
      copyTimer.current = null;
    }, 1600);
  }

  function moveTab(direction: 1 | -1 | 'first' | 'last') {
    let nextIndex = activeIndex;
    if (direction === 'first') nextIndex = 0;
    else if (direction === 'last') nextIndex = wisdomPeople.length - 1;
    else nextIndex = (activeIndex + direction + wisdomPeople.length) % wisdomPeople.length;

    selectPerson(wisdomPeople[nextIndex].id);
    tabRefs.current[nextIndex]?.focus();
  }

  return (
    <main id="main" className="page-shell wisdom-page">
      <header className="page-head wrap wisdom-head">
        <p className="eyebrow">The Wisdom Library</p>
        <h1 className="display-lg">Words of Wisdom</h1>
        <p className="wisdom-subtitle">Great minds. Timeless words.</p>
        <p className="wisdom-cn" lang="zh-Hans">伟大思想，凝结于只言片语。</p>
      </header>

      <div className="wrap wisdom-people-wrap">
        <div className="wisdom-people" role="tablist" aria-label="Choose a thinker">
          {wisdomPeople.map((person, index) => {
            const selected = person.id === activeId;
            return (
              <button
                key={person.id}
                ref={(node) => {
                  tabRefs.current[index] = node;
                }}
                id={`wisdom-tab-${person.id}`}
                type="button"
                role="tab"
                aria-selected={selected}
                aria-controls="wisdom-panel"
                tabIndex={selected ? 0 : -1}
                className={`wisdom-person${selected ? ' is-active' : ''}`}
                onClick={() => selectPerson(person.id)}
                onKeyDown={(event) => {
                  if (event.key === 'ArrowRight') {
                    event.preventDefault();
                    moveTab(1);
                  } else if (event.key === 'ArrowLeft') {
                    event.preventDefault();
                    moveTab(-1);
                  } else if (event.key === 'Home') {
                    event.preventDefault();
                    moveTab('first');
                  } else if (event.key === 'End') {
                    event.preventDefault();
                    moveTab('last');
                  }
                }}
              >
                <span className="wisdom-person-image">
                  <img
                    src={person.image}
                    alt=""
                    loading={index === 0 ? 'eager' : 'lazy'}
                    style={{ objectPosition: person.imagePosition }}
                  />
                </span>
                <span className="wisdom-person-name">{person.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      <section
        className="wisdom-reader"
        id="wisdom-panel"
        role="tabpanel"
        aria-labelledby={`wisdom-tab-${activePerson.id}`}
      >
        <div className="wisdom-reader-head" key={`head-${activePerson.id}`}>
          <h2>{activePerson.name}</h2>
          <span>{activePerson.field}</span>
        </div>

        <div className="wisdom-quote-list" key={activePerson.id}>
          {activeQuotes.map((quote) => {
            const enLines = quote.quoteEn.split('\n\n');
            const zhLines = quote.quoteZh.split('\n\n');

            return (
              <article className="wisdom-quote" key={quote.id}>
                {enLines.map((line, index) => {
                  const blockId = `${quote.id}-${index}`;

                  return (
                    <div className="wisdom-quote-block" key={blockId}>
                      <div className="wisdom-quote-text">
                        <p className="wisdom-quote-en">{line}</p>
                        <p className="wisdom-quote-zh" lang="zh-Hans">
                          {zhLines[index] ?? ''}
                        </p>
                      </div>
                      <button
                        type="button"
                        className={`wisdom-quote-copy${copiedId === blockId ? ' is-copied' : ''}`}
                        onClick={() => copyQuote(blockId, line)}
                        aria-label={
                          copiedId === blockId
                            ? 'Quote copied to clipboard'
                            : `Copy this line by ${activePerson.name}`
                        }
                      >
                        {copiedId === blockId ? 'Copied' : 'Copy'}
                      </button>
                    </div>
                  );
                })}

                <p className="wisdom-quote-source">
                  <span>Source</span>
                  <a href={quote.sourceUrl} target="_blank" rel="noreferrer">
                    {quote.sourceTitle}
                  </a>
                </p>
              </article>
            );
          })}
        </div>
      </section>
    </main>
  );
}
