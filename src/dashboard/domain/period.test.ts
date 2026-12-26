import { combineDayAndTime } from '@/shared/utils/dates';

import {
  fillSeries,
  periodQuery,
  containsToday,
  followToday,
  axisLabel,
  pointLabel,
  shiftPeriod,
  periodTitle,
} from './period';

const startOf = (day: string) => combineDayAndTime(day, '00:00');

describe('periodQuery', () => {
  it('a day goes from midnight to midnight, by hour', () => {
    expect(periodQuery({ type: 'DAY', anchor: '2026-12-25' })).toEqual({
      from: startOf('2026-12-25'),
      to: startOf('2026-12-26'),
      grouping: 'HOUR',
    });
  });

  it('a month goes from the 1st to the 1st of the next month, by day', () => {
    expect(periodQuery({ type: 'MONTH', anchor: '2026-12-25' })).toEqual({
      from: startOf('2026-12-01'),
      to: startOf('2027-01-01'),
      grouping: 'DAY',
    });
  });

  it('a year goes from January to January, by month', () => {
    expect(periodQuery({ type: 'YEAR', anchor: '2026-12-25' })).toEqual({
      from: startOf('2026-01-01'),
      to: startOf('2027-01-01'),
      grouping: 'MONTH',
    });
  });
});

describe('shiftPeriod', () => {
  it('does not skip February when moving on from January 31', () => {
    expect(shiftPeriod({ type: 'MONTH', anchor: '2027-01-31' }, 1).anchor).toBe('2027-02-01');
  });

  it('goes back from January to December', () => {
    expect(shiftPeriod({ type: 'MONTH', anchor: '2027-01-15' }, -1).anchor).toBe('2026-12-01');
  });

  it('moves days and years', () => {
    expect(shiftPeriod({ type: 'DAY', anchor: '2026-12-31' }, 1).anchor).toBe('2027-01-01');
    expect(shiftPeriod({ type: 'YEAR', anchor: '2026-05-10' }, -1).anchor).toBe('2025-01-01');
  });
});

it('titles each period', () => {
  const now = new Date('2026-12-25T15:00:00.000Z');
  expect(periodTitle({ type: 'DAY', anchor: '2026-12-25' }, now)).toBe('Hoy');
  expect(periodTitle({ type: 'MONTH', anchor: '2026-12-25' }, now)).toBe('Diciembre de 2026');
  expect(periodTitle({ type: 'YEAR', anchor: '2026-12-25' }, now)).toBe('2026');
});

it('knows whether the period includes today', () => {
  const now = new Date('2026-12-25T15:00:00.000Z');
  expect(containsToday({ type: 'DAY', anchor: '2026-12-25' }, now)).toBe(true);
  expect(containsToday({ type: 'DAY', anchor: '2026-12-24' }, now)).toBe(false);
  expect(containsToday({ type: 'MONTH', anchor: '2026-12-01' }, now)).toBe(true);
  expect(containsToday({ type: 'MONTH', anchor: '2027-01-01' }, now)).toBe(false);
  expect(containsToday({ type: 'YEAR', anchor: '2026-01-01' }, now)).toBe(true);
});

describe('followToday, when the day changes with the dashboard open', () => {
  const before = '2026-12-31';
  const today = '2027-01-01';

  it('whoever was looking at the present keeps looking at it', () => {
    expect(followToday({ type: 'DAY', anchor: before }, before, today).anchor).toBe(today);
    expect(followToday({ type: 'MONTH', anchor: '2026-12-01' }, before, today)).toEqual({
      type: 'MONTH',
      anchor: today,
    });
    expect(followToday({ type: 'YEAR', anchor: '2026-01-01' }, before, today).anchor).toBe(today);
  });

  it('any other period stays where the person left it', () => {
    const yesterday = { type: 'DAY', anchor: '2026-12-30' } as const;
    expect(followToday(yesterday, before, today)).toBe(yesterday);
  });

  it('nothing changes while the period still includes today', () => {
    const month = { type: 'MONTH', anchor: '2026-12-05' } as const;
    expect(followToday(month, '2026-12-30', '2026-12-31')).toBe(month);
  });
});

it('names every chart point in full', () => {
  expect(pointLabel(14, { type: 'DAY', anchor: '2026-12-25' })).toBe('2:00 p. m.');
  expect(pointLabel(5, { type: 'MONTH', anchor: '2026-12-25' })).toBe('Sábado 5 de diciembre');
  expect(pointLabel(3, { type: 'YEAR', anchor: '2026-12-25' })).toBe('Marzo de 2026');
});

describe('axisLabel', () => {
  const axis = (type: 'DAY' | 'MONTH' | 'YEAR', count: number, from = 1) =>
    Array.from({ length: count }, (_, index) =>
      axisLabel(from + index, { type, anchor: '2026-12-25' }),
    );

  it('for a month it labels one day per week so they do not collide', () => {
    expect(axis('MONTH', 31).filter(Boolean)).toEqual(['1', '8', '15', '22', '29']);
  });

  it('uses twelve-hour times for a day and short months for a year', () => {
    expect(axis('DAY', 6, 8)).toEqual(['8', '9', '10', '11', '12', '1']);
    expect(axis('YEAR', 3)).toEqual(['ene', 'feb', 'mar']);
  });
});

describe('fillSeries', () => {
  const point = { position: 3, completed: 2, pending: 0, canceled: 1 };

  it('fills days and months without appointments with zeros', () => {
    const month = fillSeries([point], { type: 'MONTH', anchor: '2027-02-10' });
    expect(month).toHaveLength(28);
    expect(month[2]).toEqual(point);
    expect(month[0]).toEqual({ position: 1, completed: 0, pending: 0, canceled: 0 });
    expect(fillSeries([], { type: 'YEAR', anchor: '2027-02-10' })).toHaveLength(12);
  });

  it('for a day it goes from the first to the last hour with appointments, at least 8 to 17', () => {
    const hours = fillSeries([{ ...point, position: 19 }], {
      type: 'DAY',
      anchor: '2027-02-10',
    });
    expect(hours[0]?.position).toBe(8);
    expect(hours.at(-1)?.position).toBe(19);
  });
});
