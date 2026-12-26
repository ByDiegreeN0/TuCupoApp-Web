import { useRef, type MouseEvent } from 'react';
import { Link, useLocation, type LinkProps } from 'react-router';

/** A link to another screen that a double click opens only once. */
export function AppLink(props: LinkProps) {
  const { key } = useLocation();
  const leftFrom = useRef<string>(undefined);

  const openOnce = (event: MouseEvent) => {
    // With these keys the browser opens another tab and this screen stays here.
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    if (leftFrom.current === key) event.preventDefault();
    leftFrom.current = key;
  };

  return <Link {...props} onClick={openOnce} />;
}
