// Visitor activity summary for the team's Telegram. Server only.
//
// One message describes one whole visit: where the visitor came from, which
// pages they opened (with the time of each step) and which contact or external
// links they clicked. The browser only reports after the visitor has accepted
// the "analytics" cookie category (see ActivityTracker).
//
// Contains NO personal data: no IP address, no form content, no names, no
// cookies, no full user agent. Only page paths (without query or hash), the
// kind of action, the referrer's host name, language, browser family, screen
// size and the time. The number of messages is capped, so a busy day (or a
// script) can never flood the chat.

export type ActivityKind =
  | 'page' // a page was opened (path)
  | 'contact' // phone, e-mail, WhatsApp, Instagram, ... (label)
  | 'link' // another external site (host name)
  | 'demo'; // the live site of a portfolio / example project (host name)

export const ACTIVITY_KINDS: readonly ActivityKind[] = [
  'page',
  'contact',
  'link',
  'demo',
];

export type ActivityEvent = {
  kind: ActivityKind;
  value: string;
  /** Seconds since the visit started. */
  at: number;
};

export type VisitReport = {
  events: ActivityEvent[];
  /** "first" for the first message of a visit, "more" for a continuation. */
  part: 'first' | 'more';
  /** True when something high-value happened (contact click, demo). */
  hot: boolean;
  referrer?: string;
  locale?: string;
  viewport?: string;
  userAgent?: string;
  /** Total visit length in seconds. */
  duration: number;
};

const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 25;
let sentTimes: number[] = [];

/** Shortens and cleans text so that no addresses, query strings or control characters get through. */
export function clean(value: unknown, max: number): string {
  if (typeof value !== 'string') return '';
  return value
    .replace(/[\u0000-\u001f\u007f\u2028\u2029]+/g, ' ')
    .replace(/[^\s@]+@[^\s@]+\.[^\s@]+/g, '[e-mail]')
    .replace(/(https?:\/\/[^\s?#]+)[?#]\S*/g, '$1')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, max);
}

export function cleanPath(value: unknown): string {
  if (typeof value !== 'string') return '';
  const path = value
    .split(/[?#]/)[0]
    .replace(/[\u0000-\u001f\u007f]+/g, '')
    .slice(0, 120);
  return path.startsWith('/') ? path : '';
}

/** Host name only, never a path or query. */
export function cleanHost(value: unknown): string {
  if (typeof value !== 'string') return '';
  const host = value.trim().toLowerCase().slice(0, 100);
  return /^[a-z0-9.-]+$/.test(host) ? host : '';
}

/** Browser family and system only, never the full user agent string. */
export function describeBrowser(ua: string | null | undefined): string {
  if (!ua) return '';
  const browser = /Edg\//.test(ua)
    ? 'Edge'
    : /OPR\//.test(ua)
      ? 'Opera'
      : /Firefox\//.test(ua)
        ? 'Firefox'
        : /Chrome\//.test(ua)
          ? 'Chrome'
          : /Safari\//.test(ua)
            ? 'Safari'
            : 'Browser';
  const os = /iPhone|iPad/.test(ua)
    ? 'iOS'
    : /Android/.test(ua)
      ? 'Android'
      : /Windows/.test(ua)
        ? 'Windows'
        : /Mac OS X/.test(ua)
          ? 'macOS'
          : /Linux/.test(ua)
            ? 'Linux'
            : '';
  return os ? `${browser} · ${os}` : browser;
}

/** Crawlers, link previews and headless tools: they are not visitors. */
export function looksLikeBot(ua: string | null | undefined): boolean {
  if (!ua) return true;
  return /bot|crawl|spider|slurp|headless|lighthouse|pagespeed|gtmetrix|preview|facebookexternalhit|embedly|monitor|uptime|curl|wget|python|node-fetch|axios|java\/|go-http/i.test(
    ua,
  );
}

function formatSeconds(total: number): string {
  const seconds = Math.max(0, Math.round(total));
  if (seconds < 60) return `${seconds} с`;
  return `${Math.floor(seconds / 60)} мин ${seconds % 60} с`;
}

function describeEvent(event: ActivityEvent): string {
  const time = `${String(Math.round(event.at)).padStart(3, ' ')} с`;
  switch (event.kind) {
    case 'page':
      return `${time} → ${event.value}`;
    case 'contact':
      return `${time} ✉️ нажали: ${event.value}`;
    case 'demo':
      return `${time} 🌐 открыли сайт проекта: ${event.value}`;
    case 'link':
      return `${time} 🔗 внешний сайт: ${event.value}`;
  }
}

export function buildVisitMessage(
  report: VisitReport,
  now: Date = new Date(),
): string {
  const pages = report.events.filter(event => event.kind === 'page');
  const time = now.toLocaleString('de-DE', { timeZone: 'Europe/Berlin' });

  const lines = [
    `${report.hot ? '🔥' : '👀'} Визит на сайте labrity.com${report.part === 'more' ? ' (продолжение)' : ''}`,
    report.part === 'first'
      ? `Откуда: ${report.referrer || 'напрямую / неизвестно'}`
      : null,
    report.part === 'first'
      ? `Страниц: ${pages.length} · на сайте ${formatSeconds(report.duration)}`
      : `На сайте уже ${formatSeconds(report.duration)}`,
    '',
    ...report.events.map(describeEvent),
    '',
    report.locale ? `Язык: ${clean(report.locale, 5)}` : null,
    report.userAgent || report.viewport
      ? `Устройство: ${[report.userAgent, clean(report.viewport, 16)].filter(Boolean).join(' · ')}`
      : null,
    `Время: ${time}`,
  ].filter((line): line is string => line !== null);

  // Telegram's hard limit is 4096 characters.
  return lines.join('\n').slice(0, 3800);
}

function telegramTarget(): { token: string; chatId: string } | null {
  // A dedicated bot / chat is preferred; the form bot and chat are the fallback.
  const token =
    process.env.TELEGRAM_ACTIVITY_BOT_TOKEN?.trim() ||
    process.env.TELEGRAM_BOT_TOKEN?.trim();
  const chatId =
    process.env.TELEGRAM_ACTIVITY_CHAT_ID?.trim() ||
    process.env.TELEGRAM_CHAT_ID?.trim();
  return token && chatId ? { token, chatId } : null;
}

export async function reportVisit(report: VisitReport): Promise<void> {
  try {
    if (report.events.length === 0) return;

    // Local testing without sending anything to Telegram.
    if (process.env.ACTIVITY_DRY_RUN === '1') {
      console.log('[activity-report]\n' + buildVisitMessage(report));
      return;
    }

    const target = telegramTarget();
    if (!target) return;

    const now = Date.now();
    sentTimes = sentTimes.filter(t => now - t < WINDOW_MS);
    if (sentTimes.length >= MAX_PER_WINDOW) return;
    sentTimes.push(now);

    await fetch(`https://api.telegram.org/bot${target.token}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: target.chatId,
        text: buildVisitMessage(report),
        disable_web_page_preview: true,
      }),
      signal: AbortSignal.timeout(3500),
    });
  } catch {
    // Reporting must never break the site.
  }
}
