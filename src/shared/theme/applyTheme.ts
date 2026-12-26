import { createPalette, type BrandTheme } from './palette';

/** Dresses the whole app, already on screen, in the colors of a business. */
export function applyTheme(theme: BrandTheme): void {
  const root = document.documentElement;
  const mode = theme.mode === 'DARK' ? 'dark' : 'light';
  const palette = createPalette(theme);
  for (const [token, value] of Object.entries(palette)) root.style.setProperty(token, value);
  root.style.colorScheme = mode;
  root.dataset.theme = mode;
  // What the browser paints around the page, for example the address bar on a phone.
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute('content', palette['--background']);
}
