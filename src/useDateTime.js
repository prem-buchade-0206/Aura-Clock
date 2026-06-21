import { useEffect, useRef, useState, useCallback } from 'react';
import {
  padTwoDigits,
  to12Hour,
  getMeridiem,
  formatCalendarLine,
  formatTimezoneOffset,
  getTimezoneName,
  getDayOfYear,
  getISOWeek,
} from '../utils/timeFormatters';

/**
 * useDateTime
 * ------------
 * Drives the clock with a single drift-corrected requestAnimationFrame loop.
 *
 * Performance contract:
 *  - React state (and therefore re-renders) is only committed once the
 *    second actually changes — never on every animation frame.
 *  - A `rAF` loop still runs every frame so the second boundary fires
 *    exactly on time (no setInterval drift), but frames that don't cross
 *    a second boundary never call setState.
 *  - Millisecond-resolution data is NOT exposed as React state at all.
 *    Instead it's broadcast through `subscribeMs`, a plain callback
 *    subscription, so a consumer (e.g. a VFD sweep underline) can mutate
 *    its own DOM node directly via a ref and skip React's render cycle
 *    entirely. This is what keeps peripheral cards (ExtraMetrics,
 *    ThemeToggle, layout chrome) from re-rendering 60x/sec.
 */
export function useDateTime() {
  const [snapshot, setSnapshot] = useState(() => buildSnapshot(new Date()));
  const lastSecondRef = useRef(snapshot.epochSecond);
  const subscribersRef = useRef(new Set());
  const rafIdRef = useRef(null);

  useEffect(() => {
    const tick = () => {
      const now = new Date();
      const epochSecond = Math.floor(now.getTime() / 1000);
      const msFraction = now.getMilliseconds() / 1000;

      // High-frequency broadcast — no setState, no re-render.
      subscribersRef.current.forEach((callback) => callback(msFraction, now));

      // Low-frequency commit — only when the visible second changes.
      if (epochSecond !== lastSecondRef.current) {
        lastSecondRef.current = epochSecond;
        setSnapshot(buildSnapshot(now));
      }

      rafIdRef.current = requestAnimationFrame(tick);
    };

    rafIdRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafIdRef.current) cancelAnimationFrame(rafIdRef.current);
    };
  }, []);

  /** Subscribe to per-frame millisecond fraction updates without re-rendering. */
  const subscribeMs = useCallback((callback) => {
    subscribersRef.current.add(callback);
    return () => subscribersRef.current.delete(callback);
  }, []);

  return { ...snapshot, subscribeMs };
}

function buildSnapshot(now) {
  const hours24 = now.getHours();
  return {
    epochSecond: Math.floor(now.getTime() / 1000),
    hours24,
    hours12: padTwoDigits(to12Hour(hours24)),
    hours24Padded: padTwoDigits(hours24),
    minutes: padTwoDigits(now.getMinutes()),
    seconds: padTwoDigits(now.getSeconds()),
    minutesNum: now.getMinutes(),
    secondsNum: now.getSeconds(),
    meridiem: getMeridiem(hours24),
    calendarLine: formatCalendarLine(now),
    timezoneOffset: formatTimezoneOffset(now),
    timezoneName: getTimezoneName(),
    dayOfYear: getDayOfYear(now),
    isoWeek: getISOWeek(now),
    weekday: now.getDay(),
  };
}
