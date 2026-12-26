import {
  toDayKey,
  combineDayAndTime,
  weekday,
  formatShortDay,
  formatLongDay,
  formatRelativeDay,
  formatDuration,
  formatDate,
  formatTime,
  formatMonth,
  minutesOfDay,
  addDays,
  addMinutes,
} from './dates';

describe('Bogota time zone', () => {
  it('assigns an early-morning UTC time to the day before', () => {
    // 03:00 UTC on the 26th is 22:00 on the 25th in Bogota.
    expect(toDayKey('2026-12-26T03:00:00.000Z')).toBe('2026-12-25');
  });

  it('converts a local day and time to ISO in UTC', () => {
    expect(combineDayAndTime('2026-12-25', '15:30')).toBe('2026-12-25T20:30:00.000Z');
  });

  it('counts minutes since local midnight', () => {
    expect(minutesOfDay('2026-12-25T20:30:00.000Z')).toBe(15 * 60 + 30);
  });

  it('agrees with Intl for America/Bogota all year round', () => {
    const intl = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Bogota' });
    for (let day = 0; day < 365; day += 1) {
      const date = new Date(Date.UTC(2026, 0, 1 + day, (day * 7) % 24, 15));
      expect(toDayKey(date)).toBe(intl.format(date));
    }
  });
});

describe('day operations', () => {
  it('crosses the end of the month and of the year', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('2028-03-01', -1)).toBe('2028-02-29');
  });

  it('knows the day of the week (0 = Sunday)', () => {
    expect(weekday('2026-12-25')).toBe(5);
    expect(weekday('2026-12-27')).toBe(0);
  });

  it('adds minutes to an instant', () => {
    expect(addMinutes('2026-12-25T20:30:00.000Z', 45)).toBe('2026-12-25T21:15:00.000Z');
  });
});

describe('Spanish formats', () => {
  it.each([
    ['2026-12-25T13:00:00.000Z', '8:00 a. m.'],
    ['2026-12-25T17:00:00.000Z', '12:00 p. m.'],
    ['2026-12-25T20:30:00.000Z', '3:30 p. m.'],
    ['2026-12-25T05:05:00.000Z', '12:05 a. m.'],
  ])('shows %s as %s', (iso, expected) => {
    expect(formatTime(iso)).toBe(expected);
  });

  it('writes days, months and dates', () => {
    expect(formatLongDay('2026-12-25')).toBe('Viernes 25 de diciembre');
    expect(formatShortDay('2026-12-25')).toBe('vie 25 dic');
    expect(formatMonth('2026-12-25')).toBe('Diciembre de 2026');
    expect(formatDate('2026-01-05')).toBe('5 de enero de 2026');
  });

  it('names today, tomorrow and yesterday', () => {
    const now = new Date('2026-12-25T15:00:00.000Z');
    expect(formatRelativeDay('2026-12-25', now)).toBe('Hoy');
    expect(formatRelativeDay('2026-12-26', now)).toBe('Mañana');
    expect(formatRelativeDay('2026-12-24', now)).toBe('Ayer');
    expect(formatRelativeDay('2026-12-29', now)).toBe('Martes 29 de diciembre');
  });

  it('includes the year when it is not the current one', () => {
    const now = new Date('2026-12-25T15:00:00.000Z');
    expect(formatRelativeDay('2027-01-04', now)).toBe('Lunes 4 de enero de 2027');
  });

  it.each([
    [30, '30 min'],
    [60, '1 h'],
    [90, '1 h 30 min'],
  ])('summarizes %i minutes as %s', (minutes, expected) => {
    expect(formatDuration(minutes)).toBe(expected);
  });
});
