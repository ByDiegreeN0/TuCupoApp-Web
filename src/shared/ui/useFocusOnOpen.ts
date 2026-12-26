import { useEffect, useRef } from 'react';

/** The first screen is announced by the browser itself, as any page that loads. */
let isFirstScreen = true;

/**
 * Keyboard and screen reader users start each screen from its title, not from where they were.
 * It also happens when the title changes, for example with each step of a booking.
 */
export function useFocusOnOpen(title: string) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (isFirstScreen) isFirstScreen = false;
    else heading.current?.focus({ preventScroll: true });
  }, [title]);
  return heading;
}
