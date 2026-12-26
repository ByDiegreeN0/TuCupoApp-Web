import { AppError } from '@/shared/domain/errors';
import { toDayKey, formatShortDay, formatTime } from '@/shared/utils/dates';

import type { AppointmentAction, Appointment } from './appointment';
import { findOverlap, type BookedAppointment, type Interval } from './overlaps';
import {
  isOnSlot,
  isWithinBusinessHours,
  lastBookableDay,
  type BusinessHours,
} from './businessHours';

export { findOverlap, intervalsOverlap } from './overlaps';

interface ChangeContext {
  author: string;
  now: Date;
}

interface Schedule {
  appointments: BookedAppointment[];
  businessHours: BusinessHours;
  now: Date;
}

/** Throws the first reason why the appointment does not fit in the schedule. */
export function validateSchedule(candidate: Interval & { id?: string }, schedule: Schedule): void {
  const { start, duration } = candidate;
  const { appointments, businessHours, now } = schedule;
  if (new Date(start) <= now) throw new AppError('PAST_DATE');
  if (toDayKey(start) > lastBookableDay(now, businessHours)) throw new AppError('TOO_FAR_AHEAD');
  if (!isWithinBusinessHours(start, duration, businessHours)) {
    throw new AppError('OUTSIDE_BUSINESS_HOURS');
  }
  if (!isOnSlot(start, businessHours)) throw new AppError('VALIDATION');
  if (findOverlap(candidate, appointments)) throw new AppError('SCHEDULE_CONFLICT');
}

export function canBeModified(appointment: Pick<Appointment, 'status'>): boolean {
  return appointment.status === 'PENDING';
}

function requirePending(appointment: Appointment): void {
  if (!canBeModified(appointment)) throw new AppError('APPOINTMENT_NOT_PENDING');
}

function recordChange(
  appointment: Appointment,
  changes: Partial<Appointment>,
  action: AppointmentAction,
  detail: string | null,
  { author, now }: ChangeContext,
): Appointment {
  const date = now.toISOString();
  return {
    ...appointment,
    ...changes,
    updatedAt: date,
    history: [...appointment.history, { date, action, author, detail }],
  };
}

export function completeAppointment(appointment: Appointment, context: ChangeContext): Appointment {
  requirePending(appointment);
  return recordChange(appointment, { status: 'COMPLETED' }, 'COMPLETED', null, context);
}

export function cancelAppointment(
  appointment: Appointment,
  context: ChangeContext & { reason: string },
): Appointment {
  requirePending(appointment);
  const reason = context.reason.trim() || null;
  return recordChange(
    appointment,
    { status: 'CANCELED', cancellationReason: reason },
    'CANCELED',
    reason,
    context,
  );
}

export type AppointmentChanges = Partial<
  Pick<Appointment, 'start' | 'description' | 'serviceId' | 'duration' | 'price'>
>;

export function editAppointment(
  appointment: Appointment,
  changes: AppointmentChanges,
  context: ChangeContext,
): Appointment {
  requirePending(appointment);
  const description = changes.description?.trim();
  const details: string[] = [];
  if (changes.serviceId !== undefined && changes.serviceId !== appointment.serviceId) {
    details.push('Nuevo servicio');
  }
  if (changes.start !== undefined && changes.start !== appointment.start) {
    const day = formatShortDay(toDayKey(changes.start));
    details.push(`Nueva fecha: ${day}, ${formatTime(changes.start)}`);
  }
  if (description !== undefined && description !== appointment.description) {
    details.push('Nuevo comentario');
  }
  if (details.length === 0) return appointment;
  const applied = description === undefined ? changes : { ...changes, description };
  // A time already ends in a period: "4:00 p. m."
  const detail = details.join('. ').replaceAll('.. ', '. ');
  return recordChange(appointment, applied, 'EDITED', detail, context);
}
