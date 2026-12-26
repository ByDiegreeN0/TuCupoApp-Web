import { AppText } from '@/shared/ui/AppText';
import { timeParts } from '@/shared/utils/dates';

const SIZES = {
  list: { time: 'text-3xl', period: 'text-sm' },
  detail: { time: 'text-8xl', period: 'text-3xl' },
} as const;

interface Props {
  start: string;
  size: keyof typeof SIZES;
  /** Text color. */
  className?: string;
}

/** The appointment's time, the protagonist across the app. */
export function BigTime({ start, size, className = 'text-foreground' }: Props) {
  const { time, period } = timeParts(start);
  const classes = SIZES[size];
  return (
    <AppText as="p" className="flex flex-wrap items-baseline gap-x-1.5">
      <AppText as="span" variant="figure" className={`${classes.time} ${className}`}>
        {time}
      </AppText>{' '}
      <AppText
        as="span"
        variant="figure"
        className={`${classes.period} whitespace-nowrap ${className}`}
      >
        {period}
      </AppText>
    </AppText>
  );
}
