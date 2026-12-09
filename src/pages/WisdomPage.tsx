import { useEffect, useRef, useState } from 'react';
import {
  wisdomPeople,
  wisdomQuotes,
  type PersonId,
} from '../content/wisdom';
import { usePageTitle } from '../lib/usePageTitle';

const initialPerson: PersonId = 'steve-jobs';

export default function WisdomPage() {
  usePageTitle('Words of Wisdom — The Thinking Lab');
  const [activeId, setActiveId] = useState<PersonId>(initialPerson);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const copyTimer = useRef<number | null>(null);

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

    setActiveId(wisdomPeople[nextIndex].id);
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
                onClick={() => setActiveId(person.id)}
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
          {activeQuotes.map((quote) => (
            <article className="wisdom-quote" key={quote.id}>
              <div className="wisdom-quote-en">
                {quote.quoteEn.split('\n\n').map((line) => (
                  <p key={line}>{line}</p>
                ))}
              </div>
              <button
                type="button"
                className={`wisdom-quote-copy${copiedId === quote.id ? ' is-copied' : ''}`}
                onClick={() => copyQuote(quote.id, quote.quoteEn)}
                aria-label={
                  copiedId === quote.id
                    ? 'Quote copied to clipboard'
                    : `Copy this quote by ${activePerson.name}`
                }
              >
                {copiedId === quote.id ? 'Copied' : 'Copy'}
              </button>
              <div className="wisdom-quote-zh" lang="zh-Hans">
                {quote.quoteZh.split('\n\n').map((line) => (
                  <p key={line}>{line}</p>
                ))}
              </div>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
