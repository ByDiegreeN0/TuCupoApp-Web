import { contrast, palettes, problems, readPalette } from '../../../tools/brand.js';
import { createPalette, type BrandTheme } from './palette';

const colorsOf = (theme: BrandTheme) =>
  Object.fromEntries(
    Object.entries(createPalette(theme)).map(([token, value]) => [token.slice(2), value]),
  );

/** Primaries of every hue that the backend accepts: they stand out from the lightest and darkest background. */
function acceptedPrimaries(mode: BrandTheme['mode']): string[] {
  const steps = ['00', '33', '66', '99', 'cc', 'ff'];
  const backgrounds = mode === 'LIGHT' ? ['#f5f5f5', '#ffffff'] : ['#000000', '#1f1f1f'];
  return steps
    .flatMap((r) => steps.flatMap((g) => steps.map((b) => `#${r}${g}${b}`)))
    .filter((color) => backgrounds.every((background) => contrast(color, background) >= 3));
}

describe.each(['LIGHT', 'DARK'] as const)('%s', (mode) => {
  it('reads well with any primary the backend accepts', () => {
    const primaries = acceptedPrimaries(mode);
    expect(primaries.length).toBeGreaterThan(50);
    const unreadable = primaries.flatMap((primary) => {
      const onPrimary = contrast('#ffffff', primary) >= 4.5 ? '#ffffff' : '#000000';
      return problems({ colors: colorsOf({ mode, primary, onPrimary }) }).map(
        (problem) => `${primary}: ${problem}`,
      );
    });
    expect(unreadable).toEqual([]);
  });

  it('a gray primary gives gray backgrounds', () => {
    const { background } = colorsOf({ mode, primary: '#808080', onPrimary: '#000000' });
    expect(background).toMatch(/^#(..)\1\1$/);
  });
});

it.each(palettes())('defines the same colors as the palette %s, except the drawings', (name) => {
  const tokens = Object.keys(readPalette(name).colors).filter(
    (token) => !token.startsWith('illustration'),
  );
  const theme: BrandTheme = { mode: 'DARK', primary: '#d9202b', onPrimary: '#ffffff' };
  expect(Object.keys(colorsOf(theme)).sort()).toEqual(tokens.sort());
});

it('keeps the primary exactly as the business chose it', () => {
  const theme: BrandTheme = { mode: 'LIGHT', primary: '#db2777', onPrimary: '#ffffff' };
  expect(createPalette(theme)).toMatchObject({
    '--accent': '#db2777',
    '--accent-foreground': '#ffffff',
  });
});
