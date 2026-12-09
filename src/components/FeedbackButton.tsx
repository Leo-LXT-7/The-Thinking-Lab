import { useCallback, useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { siteConfig } from '../config/site';

interface TurnstileApi {
  render: (
    container: HTMLElement,
    options: { sitekey: string; theme?: 'light' | 'dark' | 'auto' },
  ) => string;
  reset: (widgetId?: string) => void;
  remove: (widgetId?: string) => void;
  getResponse: (widgetId?: string) => string | undefined;
}

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

type Status = 'idle' | 'sending' | 'sent' | 'error';

const { accessKey, turnstileSiteKey, subject } = siteConfig.feedback;

function loadTurnstile(): Promise<void> {
  if (window.turnstile) return Promise.resolve();

  return new Promise((resolve) => {
    const existing = document.querySelector<HTMLScriptElement>('script[data-ttl-turnstile]');
    if (existing) {
      existing.addEventListener('load', () => resolve(), { once: true });
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
    script.async = true;
    script.defer = true;
    script.dataset.ttlTurnstile = 'true';
    script.addEventListener('load', () => resolve(), { once: true });
    document.head.appendChild(script);
  });
}

/**
 * Site-wide feedback entry: a floating button that opens a short form.
 * The message is posted to the hosted Web3Forms endpoint configured in
 * src/config/site.ts, so the site itself stays static and stores nothing.
 */
export default function FeedbackButton() {
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState<Status>('idle');
  const [error, setError] = useState('');

  const messageRef = useRef<HTMLTextAreaElement>(null);
  const widgetRef = useRef<HTMLDivElement>(null);
  const widgetId = useRef<string | null>(null);
  const fabRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);

  const close = useCallback(() => {
    setOpen(false);
    setStatus('idle');
    setError('');
    // Hand focus back to the button that opened the dialog, otherwise it is
    // left on <body> and the next Tab restarts from the top of the page.
    window.requestAnimationFrame(() => fabRef.current?.focus());
  }, []);

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const frame = window.requestAnimationFrame(() => messageRef.current?.focus());

    const FOCUSABLE =
      'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), iframe, [tabindex]:not([tabindex="-1"])';

    // aria-modal alone does not stop Tab from reaching the page behind the
    // overlay, so keep the keyboard inside the dialog while it is open.
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        close();
        return;
      }
      if (event.key !== 'Tab' || !dialogRef.current) return;
      const focusables = Array.from(
        dialogRef.current.querySelectorAll<HTMLElement>(FOCUSABLE),
      ).filter((element) => element.offsetParent !== null);
      if (!focusables.length) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      const active = document.activeElement;
      if (event.shiftKey && (active === first || !dialogRef.current.contains(active))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (active === last || !dialogRef.current.contains(active))) {
        event.preventDefault();
        first.focus();
      }
    };

    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.cancelAnimationFrame(frame);
      window.removeEventListener('keydown', onKey);
    };
  }, [open, close]);

  useEffect(() => {
    if (!open || !turnstileSiteKey) return;
    let cancelled = false;

    void loadTurnstile().then(() => {
      if (cancelled || !window.turnstile || !widgetRef.current) return;
      widgetId.current = window.turnstile.render(widgetRef.current, {
        sitekey: turnstileSiteKey,
        theme: 'light',
      });
    });

    return () => {
      cancelled = true;
      if (widgetId.current && window.turnstile) {
        window.turnstile.remove(widgetId.current);
        widgetId.current = null;
      }
    };
  }, [open]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === 'sending') return;

    const form = event.currentTarget;
    const data = new FormData(form);
    const message = String(data.get('message') ?? '').trim();

    if (!message) {
      setStatus('error');
      setError('Please write a short message before sending.');
      return;
    }

    if (!accessKey) {
      setStatus('error');
      setError(
        'The form is not connected yet. Add a Web3Forms access key in src/config/site.ts, then it will deliver to the inbox.',
      );
      return;
    }

    if (turnstileSiteKey) {
      const token = widgetId.current ? window.turnstile?.getResponse(widgetId.current) : '';
      if (!token) {
        setStatus('error');
        setError('Please complete the human check below the message.');
        return;
      }
    }

    setStatus('sending');
    setError('');

    try {
      // Multipart form data keeps this a CORS simple request. A JSON body
      // triggers a preflight OPTIONS, which the endpoint's bot protection
      // answers with a challenge page and the browser reports as a CORS error.
      const payload = new FormData();
      payload.append('access_key', accessKey);
      payload.append('subject', subject);
      payload.append('from_name', 'The Thinking Lab');
      payload.append('name', String(data.get('name') ?? '').trim());
      payload.append('email', String(data.get('email') ?? '').trim());
      payload.append('message', message);
      payload.append('page', window.location.href);
      payload.append('botcheck', '');
      if (widgetId.current) {
        payload.append(
          'cf-turnstile-response',
          window.turnstile?.getResponse(widgetId.current) ?? '',
        );
      }

      const response = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        body: payload,
      });
      const result = (await response.json()) as { success?: boolean; message?: string };
      if (!response.ok || !result.success) {
        throw new Error(result.message || 'The form service could not accept the message.');
      }
      form.reset();
      if (widgetId.current && window.turnstile) window.turnstile.reset(widgetId.current);
      setStatus('sent');
    } catch (caught) {
      if (widgetId.current && window.turnstile) window.turnstile.reset(widgetId.current);
      setStatus('error');
      setError(
        caught instanceof Error
          ? caught.message
          : 'Something went wrong while sending. Please try again.',
      );
    }
  }

  return (
    <>
      <button
        type="button"
        className="feedback-fab"
        ref={fabRef}
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
      >
        <span className="feedback-fab-dot" aria-hidden="true" />
        <span className="feedback-fab-label">Feedback</span>
      </button>

      {open && (
        <div
          className="feedback-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) close();
          }}
        >
          <div
            className="feedback-card"
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="feedback-title"
          >
            <div className="feedback-head">
              <div>
                <p className="eyebrow">Tell us what you think</p>
                <h2 className="feedback-title" id="feedback-title">
                  {status === 'sent' ? 'Thank you.' : 'Feedback'}
                </h2>
              </div>
              <button
                type="button"
                className="feedback-close"
                onClick={close}
                aria-label="Close feedback form"
              >
                ×
              </button>
            </div>

            {status === 'sent' ? (
              <div className="feedback-body">
                <p className="feedback-ok">
                  Your note is on its way. We read every message — it shapes what the
                  library becomes next.
                </p>
                <div className="feedback-actions">
                  <button type="button" className="btn btn-primary" onClick={close}>
                    Close
                  </button>
                </div>
              </div>
            ) : (
              <form className="feedback-body" onSubmit={handleSubmit} noValidate>
                <p className="feedback-lede">
                  Corrections, ideas, and collaboration are all welcome — a typo, a rough
                  passage, a thinker worth adding, or a project worth building together. No
                  account needed.
                </p>

                <div className="feedback-row">
                  <label className="feedback-field">
                    <span>Name <em>optional</em></span>
                    <input type="text" name="name" autoComplete="name" placeholder="Your name" />
                  </label>
                  <label className="feedback-field">
                    <span>Email <em>optional</em></span>
                    <input
                      type="email"
                      name="email"
                      autoComplete="email"
                      placeholder="So we can reply"
                    />
                  </label>
                </div>

                <label className="feedback-field">
                  <span>Message</span>
                  <textarea
                    ref={messageRef}
                    name="message"
                    rows={5}
                    placeholder="What should we know?"
                  />
                </label>

                <input
                  type="checkbox"
                  name="botcheck"
                  className="feedback-botcheck"
                  tabIndex={-1}
                  autoComplete="off"
                />

                {turnstileSiteKey && <div className="feedback-turnstile" ref={widgetRef} />}

                {status === 'error' && error && (
                  <p className="feedback-error" role="alert">
                    {error}
                  </p>
                )}

                <div className="feedback-actions">
                  <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={status === 'sending'}
                  >
                    {status === 'sending' ? 'Sending…' : 'Send feedback'}
                  </button>
                  <p className="feedback-note">
                    Sent straight to the lab. Nothing is stored on this site.
                  </p>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}
