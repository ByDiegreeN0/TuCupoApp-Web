export function normalize(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

/** Search ignoring accents and case: every word must appear. */
export function matches(text: string, search: string): boolean {
  const base = normalize(text);
  return normalize(search)
    .split(/\s+/)
    .every((word) => base.includes(word));
}

/** First letters of the first two names. Emojis and signs do not count: it may be empty. */
export function initials(name: string): string {
  return name
    .split(/\s+/)
    .flatMap((word) => word.match(/\p{L}/u) ?? [])
    .slice(0, 2)
    .join('')
    .toUpperCase();
}
