/**
 * Changes the app's own brand with a single command: its icon and how it looks before
 * knowing the business. The colors of each business come from the backend.
 *
 *   npm run brand            reapplies the active palette (after editing it or changing a drawing)
 *   npm run brand pink       activates another palette from src/shared/theme/palettes/
 *
 * Updates the palette in src/global.css, the colors the browser reads from index.html and
 * site.webmanifest, and the images that are drawn from assets/brand/.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const PALETTES = path.join(ROOT, 'src/shared/theme/palettes');
const CSS = path.join(ROOT, 'src/global.css');
const PAGE = path.join(ROOT, 'index.html');
const MANIFEST = path.join(ROOT, 'public/site.webmanifest');
const DRAWINGS = path.join(ROOT, 'assets/brand');
const PUBLIC = path.join(ROOT, 'public');
const ASSETS = path.join(ROOT, 'src/assets');

/** The service drawings belong to the sample barbershop: they keep its colors in any brand. */
const SAMPLE_PALETTE = 'red';

const PALETTE_IMPORT = /(@import '\.\/shared\/theme\/palettes\/)([\w-]+)(\.css')/;

/** Text on background, and the contrast WCAG AA asks for: 4.5 to read, 3 to tell shapes apart. */
const PAIRS = [
  ['Text on the primary color', 'accent-foreground', 'accent', 4.5],
  ['Primary color on the background', 'accent', 'background', 3],
  ['Primary color on cards', 'accent', 'surface', 3],
  ['Secondary button text', 'default-foreground', 'default', 4.5],
  ['Text on the background', 'foreground', 'background', 4.5],
  ['Text on cards', 'foreground', 'surface-tertiary', 4.5],
  ['Muted text on the background', 'muted', 'background', 4.5],
  ['Muted text on cards', 'muted', 'surface', 4.5],
  ['Muted text on cards', 'muted', 'surface-secondary', 4.5],
  ['Muted text in dialogs', 'muted', 'overlay', 4.5],
  ['Text typed in a field', 'field-foreground', 'field-background', 4.5],
  ['Placeholder inside a field', 'field-placeholder', 'field-background', 4.5],
  ['Field borders', 'field-border', 'background', 3],
  ['Completed status', 'success', 'surface', 4.5],
  ['Pending status', 'warning', 'surface', 4.5],
  ['Errors and cancel', 'danger', 'surface', 4.5],
  ['Errors and cancel', 'danger', 'overlay', 4.5],
  ['Cancel button', 'danger', 'danger-soft', 4.5],
  ['Cancel button in a dialog', 'danger', 'danger-soft-overlay', 4.5],
];

export const palettes = () =>
  fs
    .readdirSync(PALETTES)
    .filter((file) => file.endsWith('.css'))
    .map((file) => path.basename(file, '.css'));

/** Reads a palette: whether it is light or dark, and its colors already resolved, without `var()`. */
export function readPalette(name) {
  if (!palettes().includes(name)) {
    throw new Error(`There is no palette "${name}". Available: ${palettes().join(', ')}.`);
  }
  const css = fs
    .readFileSync(path.join(PALETTES, `${name}.css`), 'utf8')
    .replace(/\/\*[\s\S]*?\*\//g, '');
  const mode = /color-scheme:\s*(dark|light);/.exec(css)?.[1];
  if (!mode) {
    throw new Error(`Palette "${name}" must have "color-scheme: dark" or "color-scheme: light".`);
  }

  const declared = new Map([...css.matchAll(/--([\w-]+):\s*([^;]+);/g)].map(([, k, v]) => [k, v]));
  const resolver = (value) => {
    const other = /^var\(--([\w-]+)\)$/.exec(value)?.[1];
    return other ? resolver(declared.get(other) ?? '') : value;
  };
  const colors = {};
  for (const [token, value] of declared) {
    colors[token] = resolver(value);
    if (token !== 'backdrop' && !/^#[0-9a-f]{6}$/i.test(colors[token])) {
      throw new Error(
        `Palette "${name}": --${token} must be a color like #1a2b3c, not "${value}".`,
      );
    }
  }
  return { mode, colors };
}

function luminance(color) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const channel = parseInt(color.slice(i, i + 2), 16) / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrast(one, other) {
  const [light, dark] = [luminance(one), luminance(other)].sort((a, b) => b - a);
  return (light + 0.05) / (dark + 0.05);
}

/** HeroUI's soft tint: 15% of the color over the background. */
const tint = (color, background) =>
  [1, 3, 5].reduce((hex, i) => {
    const [a, b] = [color, background].map((c) => parseInt(c.slice(i, i + 2), 16));
    return (
      hex +
      Math.round(a * 0.15 + b * 0.85)
        .toString(16)
        .padStart(2, '0')
    );
  }, '#');

/** What would be hard to read with this palette. Empty when everything is fine. */
export const problems = ({ colors }) => {
  const { danger, background, overlay } = colors;
  const all = {
    ...colors,
    'danger-soft': tint(danger, background),
    'danger-soft-overlay': tint(danger, overlay),
  };
  return PAIRS.flatMap(([what, text, behind, min]) => {
    const ratio = contrast(all[text], all[behind]);
    // Truncated instead of rounded: 4.46 must not read as 4.5.
    const figure = (Math.floor(ratio * 10) / 10).toFixed(1);
    return ratio >= min
      ? []
      : [`${what}: --${text} on --${behind} is ${figure} and must be ${min} or more.`];
  });
};

export const activePalette = (css) => PALETTE_IMPORT.exec(css)?.[2];
export const switchPalette = (css, name) => css.replace(PALETTE_IMPORT, `$1${name}$3`);

/** What the browser paints before the app loads. */
export const updatePage = (html, { mode, colors }) =>
  html
    .replace(/(<html[^>]* data-theme=")\w+(")/, `$1${mode}$2`)
    .replace(/(<meta name="theme-color" content=")[^"]+(")/, `$1${colors.background}$2`);

export const updateManifest = (manifest, { colors }) => ({
  ...manifest,
  background_color: colors.background,
  theme_color: colors.background,
});

export const paint = (svg, colors) =>
  svg.replace(/var\(--([\w-]+)\)/g, (_, token) => {
    if (!colors[token])
      throw new Error(`The drawing uses --${token}, which is not in the palette.`);
    return colors[token];
  });

async function drawImages({ colors }) {
  // Loaded here because it is a binary: the tests and the other functions do not need it.
  const { default: sharp } = await import('sharp');
  const logo = paint(fs.readFileSync(path.join(DRAWINGS, 'logo.svg'), 'utf8'), colors);
  fs.writeFileSync(path.join(PUBLIC, 'favicon.svg'), logo);
  fs.writeFileSync(path.join(ASSETS, 'logo.svg'), logo);

  /** The logo centered on the brand's background: the system rounds the corners as it likes. */
  const icon = async (side, file) => {
    const drawing = await sharp(Buffer.from(logo), { density: 300 })
      .resize(Math.round(side * 0.64))
      .toBuffer();
    await sharp({
      create: { width: side, height: side, channels: 3, background: colors.background },
    })
      .composite([{ input: drawing }])
      .png()
      .toFile(path.join(PUBLIC, file));
  };
  await icon(192, 'icon-192.png');
  await icon(512, 'icon-512.png');
  await icon(180, 'apple-touch-icon.png');

  const sample = readPalette(SAMPLE_PALETTE).colors;
  const services = fs.readdirSync(path.join(DRAWINGS, 'services'));
  fs.mkdirSync(path.join(ASSETS, 'services'), { recursive: true });
  for (const file of services) {
    const drawing = fs.readFileSync(path.join(DRAWINGS, 'services', file), 'utf8');
    fs.writeFileSync(path.join(ASSETS, 'services', file), paint(drawing, sample));
  }
  return services.length + 5;
}

async function apply(requested) {
  const css = fs.readFileSync(CSS, 'utf8');
  const name = requested ?? activePalette(css);
  const palette = readPalette(name);

  const images = await drawImages(palette);
  const manifest = updateManifest(JSON.parse(fs.readFileSync(MANIFEST, 'utf8')), palette);
  fs.writeFileSync(MANIFEST, `${JSON.stringify(manifest, null, 2)}\n`);
  fs.writeFileSync(PAGE, updatePage(fs.readFileSync(PAGE, 'utf8'), palette));
  fs.writeFileSync(CSS, switchPalette(css, name));

  console.log(`Palette "${name}" (${palette.mode}) applied.`);
  console.log(`Updated src/global.css, index.html, site.webmanifest and ${images} images.`);
  const notices = problems(palette);
  if (notices.length) console.warn(`\nWarning, this is hard to read:\n- ${notices.join('\n- ')}`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  apply(process.argv[2]).catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  });
}
