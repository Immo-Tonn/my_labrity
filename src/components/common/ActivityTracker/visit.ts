'use client';

import * as CookieConsentApi from 'vanilla-cookieconsent';

import { stripLocale } from '@/utils/localizedPath';

// Client-side state of the current visit. Kept in memory only (a visit ends
// when the tab is closed), so nothing is stored on the visitor's device.

type Kind = 'page' | 'contact' | 'link' | 'demo';
type ActivityEvent = { k: Kind; v: string; at: number };

const OPT_OUT_KEY = 'labrity-notrack';
const IDLE_FLUSH_MS = 30_000; // send after 30 s without new actions
const HOT_FLUSH_MS = 3_000; // contact clicks are sent almost immediately
const NEW_VISIT_AFTER_MS = 30 * 60 * 1000;
const MAX_EVENTS = 40;
const MIN_SINGLE_PAGE_SECONDS = 5; // a bounce under 5 s is not reported

const state = {
  startedAt: 0,
  lastEventAt: 0,
  events: [] as ActivityEvent[],
  sentUpTo: 0,
  firstSent: false,
  hot: false,
  idleTimer: undefined as ReturnType<typeof setTimeout> | undefined,
  hotTimer: undefined as ReturnType<typeof setTimeout> | undefined,
};

const SOCIAL: ReadonlyArray<readonly [RegExp, string]> = [
  [/(^|\.)wa\.me$|(^|\.)whatsapp\.com$/, 'WhatsApp'],
  [/(^|\.)instagram\.com$/, 'Instagram'],
  [/(^|\.)facebook\.com$|(^|\.)fb\.com$/, 'Facebook'],
  [/(^|\.)linkedin\.com$/, 'LinkedIn'],
  [/(^|\.)t\.me$|(^|\.)telegram\.me$/, 'Telegram'],
];

function storageGet(): string | null {
  try {
    return localStorage.getItem(OPT_OUT_KEY);
  } catch {
    return null;
  }
}

/** ?notrack=1 switches the tracker off in the team's own browser, ?track=1 switches it on again. */
export function syncOptOutFromUrl(): void {
  try {
    const params = new URLSearchParams(location.search);
    if (params.get('notrack') === '1') localStorage.setItem(OPT_OUT_KEY, '1');
    else if (params.get('track') === '1') localStorage.removeItem(OPT_OUT_KEY);
  } catch {
    // Storage may be blocked: then nothing changes.
  }
}

/** True only after the visitor accepted the "analytics" cookie category. */
function hasAnalyticsConsent(): boolean {
  try {
    return CookieConsentApi.acceptedCategory('analytics');
  } catch {
    return false;
  }
}

export function isTrackingEnabled(): boolean {
  try {
    const force = (window as unknown as { __REPORT_FORCE?: boolean })
      .__REPORT_FORCE;
    if (
      !force &&
      /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname)
    ) {
      return false;
    }
    if (navigator.webdriver && !force) return false;
    if (
      /bot|crawl|spider|headless|lighthouse|preview/i.test(navigator.userAgent)
    ) {
      return false;
    }
    if (storageGet() === '1') return false;
    return hasAnalyticsConsent();
  } catch {
    return false;
  }
}

function resetVisit(now: number): void {
  state.startedAt = now;
  state.lastEventAt = now;
  state.events = [];
  state.sentUpTo = 0;
  state.firstSent = false;
  state.hot = false;
}

/** Drops everything collected so far without sending it (consent withdrawn). */
export function discardVisit(): void {
  clearTimeout(state.idleTimer);
  clearTimeout(state.hotTimer);
  resetVisit(0);
  state.startedAt = 0;
}

function push(kind: Kind, value: string, hot = false): void {
  const now = Date.now();
  if (!state.startedAt || now - state.lastEventAt > NEW_VISIT_AFTER_MS) {
    resetVisit(now);
  }
  state.lastEventAt = now;

  if (state.events.length >= MAX_EVENTS) return;
  const last = state.events[state.events.length - 1];
  if (last && last.k === kind && last.v === value) return;
  // The same contact / external click is listed once per visit.
  if (
    kind !== 'page' &&
    state.events.some(e => e.k === kind && e.v === value)
  ) {
    return;
  }

  state.events.push({
    k: kind,
    v: value,
    at: Math.round((now - state.startedAt) / 1000),
  });

  clearTimeout(state.idleTimer);
  state.idleTimer = setTimeout(flushVisit, IDLE_FLUSH_MS);

  if (hot) {
    state.hot = true;
    clearTimeout(state.hotTimer);
    state.hotTimer = setTimeout(flushVisit, HOT_FLUSH_MS);
  }
}

export function flushVisit(): void {
  clearTimeout(state.idleTimer);
  clearTimeout(state.hotTimer);

  // Consent may have been withdrawn since the events were collected.
  if (!isTrackingEnabled()) {
    discardVisit();
    return;
  }

  const pending = state.events.slice(state.sentUpTo);
  if (pending.length === 0) return;

  const duration = Math.round((Date.now() - state.startedAt) / 1000);
  const onlyOnePage =
    !state.firstSent && pending.length === 1 && pending[0].k === 'page';
  // Skip an instant bounce (page opened and closed): not worth a message.
  if (onlyOnePage && duration < MIN_SINGLE_PAGE_SECONDS) return;

  const part = state.firstSent ? 'more' : 'first';
  const hot = state.hot;
  state.sentUpTo = state.events.length;
  state.firstSent = true;
  state.hot = false;

  try {
    let referrer = '';
    if (part === 'first' && document.referrer) {
      const host = new URL(document.referrer).hostname;
      if (host && host !== location.hostname) {
        referrer = host.replace(/^www\./, '');
      }
    }

    void fetch('/api/report', {
      method: 'POST',
      keepalive: true,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        events: pending,
        part,
        hot,
        duration,
        referrer,
        locale: document.documentElement.lang,
        viewport: `${innerWidth}x${innerHeight}`,
      }),
    }).catch(() => undefined);
  } catch {
    // Never break the page.
  }
}

export function recordPage(pathname: string | null): void {
  if (!pathname) return;
  push('page', pathname);
}

/** Pages whose outgoing links lead to a project's live (demo) site. */
function isProjectContext(pathname: string): boolean {
  const { path } = stripLocale(pathname);
  return (
    path === '/' || path === '/portfolio' || path.startsWith('/website-fuer-')
  );
}

export function recordClick(target: EventTarget | null): void {
  const link = (target as Element | null)?.closest?.('a');
  if (!link) return;
  const href = link.getAttribute('href') ?? '';

  if (href.startsWith('mailto:')) return push('contact', 'E-Mail', true);
  if (href.startsWith('tel:')) return push('contact', 'Telefon', true);

  try {
    const url = new URL(href, location.href);
    if (url.origin === location.origin) {
      if (link.hasAttribute('download') || /\.pdf$/i.test(url.pathname)) {
        push('contact', 'PDF', true);
      }
      return; // normal navigation is recorded as a page
    }

    const host = url.hostname.replace(/^www\./, '');
    const social = SOCIAL.find(([pattern]) => pattern.test(host));
    if (social) return push('contact', social[1], true);

    // On the portfolio, the home page or an industry page, an outgoing link is
    // the project's live site.
    if (isProjectContext(location.pathname)) return push('demo', host, true);
    push('link', host);
  } catch {
    // Not a link we understand.
  }
}
