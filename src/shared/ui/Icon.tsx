import type { LucideIcon } from 'lucide-react';

/** Colors of the palette that icons and texts can take. */
export const TONES = {
  foreground: 'text-foreground',
  muted: 'text-muted',
  'accent-foreground': 'text-accent-foreground',
  success: 'text-success',
  warning: 'text-warning',
  danger: 'text-danger',
  /** Whatever color its container has, for example a button. */
  inherit: 'text-current',
} as const;

export type Tone = keyof typeof TONES;

interface Props {
  icon: LucideIcon;
  tone?: Tone;
  size?: number;
}

/** Icons are decorative: the accessible label goes on the control that contains them. */
export function Icon({ icon: Figure, tone = 'foreground', size = 20 }: Props) {
  // In rem, so that they grow with the text.
  const side = `${size / 16}rem`;
  return (
    <Figure
      aria-hidden
      focusable={false}
      strokeWidth={2}
      className={`shrink-0 ${TONES[tone]}`}
      style={{ width: side, height: side }}
    />
  );
}
