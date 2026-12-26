import { useSyncExternalStore } from 'react';

import { formatRelativeDay, toDayKey } from '@/shared/utils/dates';

const EVERY_MINUTE = 60_000;

function subscribe(check: () => void) {
  const timer = setInterval(check, EVERY_MINUTE);
  // The browser slows down the timers of hidden tabs, so it is also checked on coming back.
  document.addEventListener('visibilitychange', check);
  return () => {
    clearInterval(timer);
    document.removeEventListener('visibilitychange', check);
  };
}

/** Today in Bogotá. It changes on its own if the screen stays open past midnight. */
export const useToday = () => useSyncExternalStore(subscribe, () => toDayKey(new Date()));

/** Day of an appointment as people say it: «Mañana» becomes «Hoy» on its own. */
export function useRelativeDay(instant: string): string {
  useToday();
  return formatRelativeDay(toDayKey(instant), new Date());
}
