import { texts } from '@/shared/texts/es';
import { AppText } from '@/shared/ui/AppText';
import { IconButton } from '@/shared/ui/IconButton';
import { BackIcon, CalendarIcon, ForwardIcon } from '@/shared/ui/icons';
import { OptionRow } from '@/shared/ui/OptionRow';

import { containsToday, currentPeriod, periodTitle, shiftPeriod } from '../domain/period';
import type { Period, PeriodType } from '../domain/summary';

const t = texts.dashboard;
const TYPES = (['DAY', 'MONTH', 'YEAR'] as const).map((value) => ({
  value,
  text: t.periods[value],
}));

interface Props {
  period: Period;
  onChange: (period: Period) => void;
}

/** Day, month or year, with arrows to move and a shortcut back to today. */
export function PeriodPicker({ period, onChange }: Props) {
  const now = new Date();
  const includesToday = containsToday(period, now);
  // When looking at the present, changing the type keeps showing the present.
  const changeType = (type: PeriodType) =>
    onChange(includesToday ? currentPeriod(type, now) : { ...period, type });

  return (
    <div className="page flex flex-col gap-3 pt-1 pb-2">
      <div className="flex items-center justify-between gap-2">
        <OptionRow options={TYPES} value={period.type} onChange={changeType} label={t.groupBy} />
        <IconButton
          icon={CalendarIcon}
          label={t.current}
          disabled={includesToday}
          onPress={() => onChange(currentPeriod(period.type, now))}
        />
      </div>
      <div className="flex items-center gap-2">
        <IconButton
          icon={BackIcon}
          label={t.previous}
          onPress={() => onChange(shiftPeriod(period, -1))}
        />
        <AppText variant="figure" className="flex-1 text-center text-2xl" aria-live="polite">
          {periodTitle(period, now)}
        </AppText>
        <IconButton
          icon={ForwardIcon}
          label={t.next}
          onPress={() => onChange(shiftPeriod(period, 1))}
        />
      </div>
    </div>
  );
}
