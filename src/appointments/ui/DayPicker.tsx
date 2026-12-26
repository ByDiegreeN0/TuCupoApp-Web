import { Calendar } from '@heroui/react';
import { parseDate, type CalendarDate } from '@internationalized/date';

import { texts } from '@/shared/texts/es';
import { AppCard } from '@/shared/ui/AppCard';
import { QueryState } from '@/shared/ui/QueryState';
import { CardsSkeleton } from '@/shared/ui/Skeletons';
import { formatLongDay, toDayKey, type DayKey } from '@/shared/utils/dates';

import { useBusinessHours } from '../application/queries';
import { isOpenOn, lastBookableDay } from '../domain/businessHours';

const { calendar: t, editing } = texts.appointments;

interface Props {
  value?: DayKey;
  onSelect: (day: DayKey) => void;
}

/** Calendar with closed, past and too distant days disabled. */
export function DayPicker({ value, onSelect }: Props) {
  const now = new Date();
  const today = toDayKey(now);

  /**
   * The library takes the computer's day as today, which may not be the business's:
   * the mark and the name that screen readers say are set here.
   */
  const isToday = (date: CalendarDate) => date.toString() === today;
  const labelOf = (date: CalendarDate) =>
    [isToday(date) && texts.web.today, formatLongDay(date.toString())].filter(Boolean).join(', ');

  return (
    <QueryState query={useBusinessHours()} skeleton={<CardsSkeleton count={1} height="h-96" />}>
      {(businessHours) => (
        <AppCard>
          <Calendar
            aria-label={editing.day}
            firstDayOfWeek="mon"
            value={value ? parseDate(value) : null}
            onChange={(date) => date && onSelect(date.toString())}
            defaultFocusedValue={parseDate(value ?? today)}
            minValue={parseDate(today)}
            maxValue={parseDate(lastBookableDay(now, businessHours))}
            isDateUnavailable={(date) => !isOpenOn(date.toString(), businessHours)}
          >
            <Calendar.Header>
              <Calendar.NavButton slot="previous" aria-label={t.previousMonth} />
              <Calendar.Heading />
              <Calendar.NavButton slot="next" aria-label={t.nextMonth} />
            </Calendar.Header>
            <Calendar.Grid>
              <Calendar.GridHeader>
                {/* "lun", "mar" → "lu", "ma", like the mobile app. */}
                {(day) => <Calendar.HeaderCell>{day.slice(0, 2)}</Calendar.HeaderCell>}
              </Calendar.GridHeader>
              <Calendar.GridBody>
                {(date) => (
                  <Calendar.Cell
                    date={date}
                    className={isToday(date) ? 'calendar__cell--today' : ''}
                    data-business-today={isToday(date) || undefined}
                    render={(props) => <div {...props} aria-label={labelOf(date)} />}
                  />
                )}
              </Calendar.GridBody>
            </Calendar.Grid>
          </Calendar>
        </AppCard>
      )}
    </QueryState>
  );
}
