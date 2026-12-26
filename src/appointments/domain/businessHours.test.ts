import { combineDayAndTime } from '@/shared/utils/dates';

import { isWithinBusinessHours, availableTimes, type BusinessHours } from './businessHours';

const businessHours: BusinessHours = {
  days: [1, 2, 3, 4, 5, 6],
  opensAt: '08:00',
  closesAt: '18:00',
  slotMinutes: 30,
  maxBookingDays: 90,
};
const monday = '2026-12-28';
const sunday = '2026-12-27';
const a = (time: string, day = monday) => combineDayAndTime(day, time);

describe('isWithinBusinessHours', () => {
  it('accepts from opening to closing time', () => {
    expect(isWithinBusinessHours(a('08:00'), 30, businessHours)).toBe(true);
    expect(isWithinBusinessHours(a('17:30'), 30, businessHours)).toBe(true);
  });

  it('rejects before opening and when it ends after closing', () => {
    expect(isWithinBusinessHours(a('07:30'), 30, businessHours)).toBe(false);
    expect(isWithinBusinessHours(a('17:30'), 45, businessHours)).toBe(false);
  });

  it('rejects a closed day', () => {
    expect(isWithinBusinessHours(a('10:00', sunday), 30, businessHours)).toBe(false);
  });
});

describe('availableTimes', () => {
  const now = new Date(a('09:10', '2026-12-26'));

  it('offers every slot that fits before closing time', () => {
    const times = availableTimes({
      day: monday,
      duration: 60,
      businessHours,
      appointments: [],
      now,
    });
    expect(times[0]).toBe(a('08:00'));
    expect(times.at(-1)).toBe(a('17:00'));
    expect(times).toHaveLength(19);
  });

  it('offers nothing on a Sunday', () => {
    expect(
      availableTimes({ day: sunday, duration: 30, businessHours, appointments: [], now }),
    ).toEqual([]);
  });

  it('offers nothing beyond the booking limit', () => {
    const times = (day: string) =>
      availableTimes({
        day,
        duration: 30,
        businessHours: { ...businessHours, maxBookingDays: 2 },
        appointments: [],
        now,
      });
    expect(times('2026-12-28')).not.toEqual([]);
    expect(times('2026-12-29')).toEqual([]);
  });

  it('removes times that overlap another appointment', () => {
    const appointments = [
      { id: 'c1', start: a('10:00'), duration: 60, status: 'PENDING' as const },
    ];
    const times = availableTimes({ day: monday, duration: 60, businessHours, appointments, now });
    expect(times).toContain(a('09:00'));
    expect(times).not.toContain(a('09:30'));
    expect(times).not.toContain(a('10:30'));
    expect(times).toContain(a('11:00'));
  });

  it('frees the time of a canceled appointment and of the one being edited', () => {
    const appointments = [
      { id: 'c1', start: a('10:00'), duration: 30, status: 'CANCELED' as const },
      { id: 'c2', start: a('11:00'), duration: 30, status: 'PENDING' as const },
    ];
    const times = availableTimes({
      day: monday,
      duration: 30,
      businessHours,
      appointments,
      now,
      excludeId: 'c2',
    });
    expect(times).toContain(a('10:00'));
    expect(times).toContain(a('11:00'));
  });

  it('does not offer times already past today', () => {
    const times = availableTimes({
      day: monday,
      duration: 30,
      businessHours,
      appointments: [],
      now: new Date(a('15:10')),
    });
    expect(times[0]).toBe(a('15:30'));
  });
});
