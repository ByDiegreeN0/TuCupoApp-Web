import {
  toTime,
  toMinutes,
  toDayKey,
  addDays,
  combineDayAndTime,
  weekday,
  minutesOfDay,
  type DayKey,
} from '@/shared/utils/dates';

import { findOverlap, type BookedAppointment } from './overlaps';

export interface BusinessHours {
  /** Days the business opens: 0 = Sunday … 6 = Saturday. */
  days: number[];
  /** "HH:mm" in local time. */
  opensAt: string;
  closesAt: string;
  /** How many minutes apart start times are offered. */
  slotMinutes: number;
  /** How many days ahead can be booked, counting from today. */
  maxBookingDays: number;
}

export function isOpenOn(day: DayKey, businessHours: BusinessHours): boolean {
  return businessHours.days.includes(weekday(day));
}

/** Last day that can be booked, included. */
export function lastBookableDay(now: Date, { maxBookingDays }: BusinessHours): DayKey {
  return addDays(toDayKey(now), maxBookingDays);
}

/** Appointments start only at the times offered: every `slotMinutes` from opening. */
export function isOnSlot(start: string, { opensAt, slotMinutes }: BusinessHours): boolean {
  const isWholeMinute = new Date(start).getTime() % 60_000 === 0;
  return isWholeMinute && (minutesOfDay(start) - toMinutes(opensAt)) % slotMinutes === 0;
}

export function isWithinBusinessHours(
  start: string,
  duration: number,
  businessHours: BusinessHours,
): boolean {
  const from = minutesOfDay(start);
  return (
    isOpenOn(toDayKey(start), businessHours) &&
    from >= toMinutes(businessHours.opensAt) &&
    from + duration <= toMinutes(businessHours.closesAt)
  );
}

interface TimesQuery {
  day: DayKey;
  duration: number;
  businessHours: BusinessHours;
  appointments: BookedAppointment[];
  now: Date;
  /** Appointment being edited: it must not block its own time. */
  excludeId?: string;
}

export function availableTimes(query: TimesQuery): string[] {
  const { day, duration, businessHours, appointments, now, excludeId } = query;
  if (!isOpenOn(day, businessHours) || day > lastBookableDay(now, businessHours)) return [];

  const times: string[] = [];
  const lastStart = toMinutes(businessHours.closesAt) - duration;
  for (
    let minute = toMinutes(businessHours.opensAt);
    minute <= lastStart;
    minute += businessHours.slotMinutes
  ) {
    const start = combineDayAndTime(day, toTime(minute));
    const isPast = new Date(start) <= now;
    if (!isPast && !findOverlap({ id: excludeId, start, duration }, appointments))
      times.push(start);
  }
  return times;
}
