/** What each business chooses. Every other color is deduced from here. */
export interface BrandTheme {
  mode: 'LIGHT' | 'DARK';
  /** "#rrggbb", like every color here. */
  primary: string;
  onPrimary: string;
}

/** The darkest and the lightest channel of a shade: the hue of the primary fills what is between. */
type Shade = readonly [darkest: number, lightest: number];

const SHADES = {
  LIGHT: {
    background: [0xf5, 0xfd],
    surface: [0xff, 0xff],
    'surface-secondary': [0xe8, 0xf9],
    'surface-tertiary': [0xdb, 0xf4],
    overlay: [0xff, 0xff],
    default: [0xdf, 0xf6],
    foreground: [0x17, 0x2a],
    muted: [0x57, 0x6b],
    line: [0xd8, 0xef],
    field: [0xff, 0xff],
    'field-placeholder': [0x60, 0x73],
    'field-border': [0x74, 0x92],
    segment: [0xff, 0xff],
  },
  DARK: {
    background: [0x09, 0x0b],
    surface: [0x14, 0x18],
    'surface-secondary': [0x1d, 0x23],
    'surface-tertiary': [0x26, 0x2e],
    overlay: [0x19, 0x1f],
    default: [0x26, 0x2e],
    foreground: [0xf0, 0xf7],
    muted: [0xa0, 0xb0],
    line: [0x2c, 0x35],
    field: [0x14, 0x18],
    'field-placeholder': [0x87, 0x94],
    'field-border': [0x5f, 0x6d],
    segment: [0x30, 0x3a],
  },
} as const satisfies Record<BrandTheme['mode'], Record<string, Shade>>;

/** The same in every business: green, yellow and red carry meaning. */
const STATUSES = {
  LIGHT: {
    '--backdrop': 'rgba(20, 20, 20, 0.45)',
    '--success': '#117a48',
    '--success-foreground': '#ffffff',
    '--warning': '#8f5400',
    '--warning-foreground': '#ffffff',
    '--danger': '#a63310',
    '--danger-foreground': '#ffffff',
  },
  DARK: {
    '--backdrop': 'rgba(0, 0, 0, 0.7)',
    '--success': '#4cc38a',
    '--success-foreground': '#06170f',
    '--warning': '#f2b04a',
    '--warning-foreground': '#1d1202',
    '--danger': '#ff7b72',
    '--danger-foreground': '#210504',
  },
};

/** A shade with the hue of a color. A gray has no hue: it gives a gray. */
function tint(color: string, [darkest, lightest]: Shade): string {
  const channels = [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16));
  const min = Math.min(...channels);
  const range = Math.max(...channels) - min;
  return channels.reduce((hex, channel) => {
    const position = range === 0 ? 0.5 : (channel - min) / range;
    const value = Math.round(darkest + position * (lightest - darkest));
    return hex + value.toString(16).padStart(2, '0');
  }, '#');
}

/**
 * Every color token of the app for a business. The shades are narrow enough to read
 * well with any hue: palette.test.ts measures it.
 */
export function createPalette({ mode, primary, onPrimary }: BrandTheme) {
  const shades = SHADES[mode];
  const shade = (name: keyof typeof shades) => tint(primary, shades[name]);
  const text = shade('foreground');
  return {
    '--accent': primary,
    '--accent-foreground': onPrimary,
    '--default': shade('default'),
    '--default-foreground': text,
    '--background': shade('background'),
    '--surface': shade('surface'),
    '--surface-foreground': text,
    '--surface-secondary': shade('surface-secondary'),
    '--surface-secondary-foreground': text,
    '--surface-tertiary': shade('surface-tertiary'),
    '--surface-tertiary-foreground': text,
    '--overlay': shade('overlay'),
    '--overlay-foreground': text,
    '--foreground': text,
    '--muted': shade('muted'),
    '--border': shade('line'),
    '--separator': shade('line'),
    '--field-background': shade('field'),
    '--field-foreground': text,
    '--field-placeholder': shade('field-placeholder'),
    '--field-border': shade('field-border'),
    '--segment': shade('segment'),
    '--segment-foreground': text,
    ...STATUSES[mode],
  };
}
