import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';

import { AppText } from './AppText';
import { FadeInView } from './FadeInView';
import { Icon } from './Icon';

const POSITIONS = [
  {
    place: 'size-14 -mr-3 mt-7',
    background: 'bg-surface-tertiary -rotate-10',
    tone: 'foreground',
    size: 24,
  },
  { place: 'size-20 z-10', background: 'bg-accent', tone: 'accent-foreground', size: 36 },
  {
    place: 'size-14 -ml-3 mt-7',
    background: 'bg-surface-tertiary rotate-10',
    tone: 'foreground',
    size: 24,
  },
] as const;

interface Props {
  /** Left, center and right. With only one, the center one is shown. */
  icons: [LucideIcon, LucideIcon, LucideIcon] | [LucideIcon];
  title: string;
  detail?: string;
  action?: ReactNode;
}

/** Nothing to show yet: its icons float for a moment, under 5 s (longer would need a pause button). */
export function EmptyState({ icons, title, detail, action }: Props) {
  const visible = icons.length === 1 ? [POSITIONS[1]] : POSITIONS;
  return (
    <FadeInView className="flex flex-col items-center gap-2 px-8 py-10">
      <div className="mb-4 flex items-start justify-center" aria-hidden>
        {visible.map(({ place, background, tone, size }, index) => (
          <div
            key={place}
            className={`animate-float ${place}`}
            style={{ animationDelay: `${index * 200}ms` }}
          >
            <div className={`flex size-full items-center justify-center rounded-3xl ${background}`}>
              <Icon icon={icons[index] ?? icons[0]} size={size} tone={tone} />
            </div>
          </div>
        ))}
      </div>
      <AppText variant="section" className="text-center">
        {title}
      </AppText>
      {detail && <AppText className="text-center text-muted">{detail}</AppText>}
      {action && <div className="mt-4 flex w-full max-w-sm flex-col">{action}</div>}
    </FadeInView>
  );
}
