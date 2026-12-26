import { useEffect, useState } from 'react';

const DELAY = 300;

/** Returns the text once typing stops, to avoid querying the server on every key. */
export function useDebouncedText(text: string): string {
  const [debounced, setDebounced] = useState(text);
  useEffect(() => {
    const delay = setTimeout(() => setDebounced(text), DELAY);
    return () => clearTimeout(delay);
  }, [text]);
  return debounced;
}
