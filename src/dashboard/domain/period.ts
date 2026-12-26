import {
  toTime,
  toDayKey,
  combineDayAndTime,
  formatLongDay,
  formatRelativeDay,
  formatTime,
  formatMonth,
  shortMonthName,
  firstDayOfMonth,
  addDays,
  type DayKey,
} from '@/shared/utils/dates';

import type { SummaryQuery, Period, SeriesPoint, PeriodType } from './summary';

const FIRST_HOUR = 8;
const LAST_HOUR = 17;

export function currentPeriod(type: PeriodType, now: Date): Period {
  return { type, anchor: toDayKey(now) };
}

function firstDayOfYear(day: DayKey, years = 0): DayKey {
  return `${Number(day.slice(0, 4)) + years}-01-01`;
}

function bounds({ type, anchor }: Period): [DayKey, DayKey] {
  if (type === 'DAY') return [anchor, addDays(anchor, 1)];
  if (type === 'MONTH') return [firstDayOfMonth(anchor), firstDayOfMonth(anchor, 1)];
  return [firstDayOfYear(anchor), firstDayOfYear(anchor, 1)];
}

const GROUPING = { DAY: 'HOUR', MONTH: 'DAY', YEAR: 'MONTH' } as const;

export function periodQuery(period: Period): SummaryQuery {
  const [from, to] = bounds(period);
  return {
    from: combineDayAndTime(from, '00:00'),
    to: combineDayAndTime(to, '00:00'),
    grouping: GROUPING[period.type],
  };
}

export function shiftPeriod({ type, anchor }: Period, steps: 1 | -1): Period {
  if (type === 'DAY') return { type, anchor: addDays(anchor, steps) };
  if (type === 'MONTH') return { type, anchor: firstDayOfMonth(anchor, steps) };
  return { type, anchor: firstDayOfYear(anchor, steps) };
}

export function periodTitle({ type, anchor }: Period, now: Date): string {
  if (type === 'DAY') return formatRelativeDay(anchor, now);
  if (type === 'YEAR') return anchor.slice(0, 4);
  return formatMonth(anchor);
}

function includes(period: Period, day: DayKey): boolean {
  const [from, to] = bounds(period);
  return from <= day && day < to;
}

export function containsToday(period: Period, now: Date): boolean {
  return includes(period, toDayKey(now));
}

/** When the day changes, whoever was looking at the present keeps looking at the present. */
export function followToday(period: Period, previousDay: DayKey, today: DayKey): Period {
  const leftBehind = includes(period, previousDay) && !includes(period, today);
  return leftBehind ? { ...period, anchor: today } : period;
}

const twoDigits = (value: number) => String(value).padStart(2, '0');

/** Full name of a point in the series: an hour, a day or a month. */
export function pointLabel(position: number, { type, anchor }: Period): string {
  if (type === 'DAY') return formatTime(combineDayAndTime(anchor, toTime(position * 60)));
  if (type === 'MONTH') return formatLongDay(`${anchor.slice(0, 7)}-${twoDigits(position)}`);
  return formatMonth(`${anchor.slice(0, 4)}-${twoDigits(position)}-01`);
}

/** Text under each bar. Five fit in a month: the rest stay empty. */
export function axisLabel(position: number, { type }: Period): string {
  if (type === 'DAY') return String(position % 12 || 12);
  if (type === 'MONTH') return position % 7 === 1 ? String(position) : '';
  return shortMonthName(position - 1);
}

/** The backend only sends positions with appointments; the chart also needs the zeros. */
export function fillSeries(series: SeriesPoint[], period: Period): SeriesPoint[] {
  let from = 1;
  let to = 12;
  if (period.type === 'DAY') {
    const hours = series.map(({ position }) => position);
    from = Math.min(FIRST_HOUR, ...hours);
    to = Math.max(LAST_HOUR, ...hours);
  } else if (period.type === 'MONTH') {
    const [, next] = bounds(period);
    to = Number(addDays(next, -1).slice(8));
  }
  return Array.from({ length: to - from + 1 }, (_, index) => {
    const position = from + index;
    return (
      series.find((point) => point.position === position) ?? {
        position,
        completed: 0,
        pending: 0,
        canceled: 0,
      }
    );
  });
}
