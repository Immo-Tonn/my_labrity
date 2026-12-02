'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';

import {
  discardVisit,
  flushVisit,
  isTrackingEnabled,
  recordClick,
  recordPage,
  syncOptOutFromUrl,
} from './visit';

/**
 * Tells the team (one Telegram message per visit, see lib/activityReport.ts)
 * which pages a visitor opened and which contact or external links they
 * clicked. Runs only after the visitor accepted the "analytics" cookie
 * category and stops (and forgets the visit) when the consent is withdrawn.
 * Only the kind of action and page paths are sent: never what was typed or
 * copied, never an address or a name. No cookies, no storage for visitors, no
 * third party.
 */
export function ActivityTracker() {
  const pathname = usePathname();
  const [enabled, setEnabled] = useState(false);

  // Follow the cookie consent (vanilla-cookieconsent fires these events).
  useEffect(() => {
    syncOptOutFromUrl();

    const update = () => {
      const next = isTrackingEnabled();
      setEnabled(previous => {
        if (previous && !next) discardVisit();
        return next;
      });
    };

    update();
    window.addEventListener('cc:onConsent', update);
    window.addEventListener('cc:onChange', update);

    return () => {
      window.removeEventListener('cc:onConsent', update);
      window.removeEventListener('cc:onChange', update);
    };
  }, []);

  useEffect(() => {
    if (!enabled) return;

    const onClick = (event: MouseEvent) => recordClick(event.target);
    // The page is being left or hidden: send what has been collected so far.
    const onHide = () => {
      if (document.visibilityState === 'hidden') flushVisit();
    };
    const onPageHide = () => flushVisit();

    document.addEventListener('click', onClick, true);
    document.addEventListener('visibilitychange', onHide);
    window.addEventListener('pagehide', onPageHide);

    return () => {
      document.removeEventListener('click', onClick, true);
      document.removeEventListener('visibilitychange', onHide);
      window.removeEventListener('pagehide', onPageHide);
    };
  }, [enabled]);

  useEffect(() => {
    if (!enabled) return;
    recordPage(pathname);
  }, [enabled, pathname]);

  return null;
}
