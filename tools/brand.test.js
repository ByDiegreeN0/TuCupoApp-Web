import fs from 'node:fs';
import path from 'node:path';

import {
  activePalette,
  contrast,
  paint,
  palettes,
  problems,
  readPalette,
  switchPalette,
  updateManifest,
  updatePage,
} from './brand.js';

const read = (currentPath) => fs.readFileSync(path.resolve(currentPath), 'utf8');
const active = activePalette(read('src/global.css'));

describe.each(palettes())('palette %s', (name) => {
  it('defines the same colors as the active one', () => {
    const { colors } = readPalette(name);
    expect(Object.keys(colors).sort()).toEqual(Object.keys(readPalette(active).colors).sort());
  });

  it('reads well', () => {
    expect(problems(readPalette(name))).toEqual([]);
  });
});

it('the page and the manifest match the active palette (if this fails: npm run brand)', () => {
  const page = read('index.html');
  expect(page).toBe(updatePage(page, readPalette(active)));
  const manifest = JSON.parse(read('public/site.webmanifest'));
  expect(manifest).toEqual(updateManifest(manifest, readPalette(active)));
});

it('measures contrast the way WCAG asks', () => {
  expect(contrast('#ffffff', '#000000')).toBeCloseTo(21, 1);
  expect(contrast('#ec4899', '#ffffff')).toBeCloseTo(3.53, 2);
});

it('warns when text is unreadable on the primary color', () => {
  const { mode, colors } = readPalette(active);
  const unreadable = { ...colors, accent: '#f9a8d4', 'accent-foreground': '#ffffff' };
  expect(problems({ mode, colors: unreadable })).toContain(
    'Text on the primary color: --accent-foreground on --accent is 1.8 and must be 4.5 or more.',
  );
});

it('changes only the palette line', () => {
  const css = read('src/global.css');
  const next = switchPalette(css, 'other-brand');
  expect(activePalette(next)).toBe('other-brand');
  expect(switchPalette(next, active)).toBe(css);
});

it('a missing palette says which ones exist', () => {
  expect(() => readPalette('does-not-exist')).toThrow(active);
});

it('changes what the browser paints first without touching anything else', () => {
  const page = read('index.html');
  const other = updatePage(page, { mode: 'dark', colors: { background: '#010203' } });
  expect(other).toContain('data-theme="dark"');
  expect(other).toContain('<meta name="theme-color" content="#010203" />');
  expect(updatePage(other, readPalette(active))).toBe(page);
});

it('paints a drawing with the palette colors', () => {
  const drawing = '<rect fill="var(--accent)"/><rect fill="var(--accent)" stroke="var(--muted)"/>';
  expect(paint(drawing, { accent: '#111111', muted: '#222222' })).toBe(
    '<rect fill="#111111"/><rect fill="#111111" stroke="#222222"/>',
  );
  expect(() => paint('<rect fill="var(--other)"/>', {})).toThrow(/--other/);
});
