/** Types of brand.js for the TypeScript that uses it. */
export interface Palette {
  mode: 'light' | 'dark';
  colors: Record<string, string>;
}
export function palettes(): string[];
export function readPalette(name: string): Palette;
export function contrast(one: string, other: string): number;
export function problems(palette: Pick<Palette, 'colors'>): string[];
