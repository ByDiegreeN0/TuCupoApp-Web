import type { AppointmentStatus } from './appointment';

export interface Interval {
  start: string;
  /** Minutes. */
  duration: number;
}

export interface BookedAppointment extends Interval {
  id: string;
  status: AppointmentStatus;
}

/** Touching at one end (one ends when the other starts) is not overlapping. */
export function intervalsOverlap(a: Interval, b: Interval): boolean {
  const startA = new Date(a.start).getTime();
  const startB = new Date(b.start).getTime();
  return startA < startB + b.duration * 60_000 && startB < startA + a.duration * 60_000;
}

export function findOverlap<T extends BookedAppointment>(
  candidate: Interval & { id?: string },
  appointments: T[],
): T | undefined {
  return appointments.find(
    (appointment) =>
      appointment.status !== 'CANCELED' &&
      appointment.id !== candidate.id &&
      intervalsOverlap(candidate, appointment),
  );
}
