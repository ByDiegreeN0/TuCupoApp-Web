import type { ErrorCode } from '@/shared/domain/errors';
import type { DayKey } from '@/shared/utils/dates';

/** Booking steps, in order. */
export const STEPS = ['service', 'day', 'time', 'description', 'summary'] as const;
export type Step = (typeof STEPS)[number];

/** An appointment being put together. */
export interface Booking {
  step: Step;
  serviceId?: string;
  day?: DayKey;
  start?: string;
  description: string;
}

export type BookingAction =
  | { type: 'SERVICE'; serviceId: string }
  | { type: 'DAY'; day: DayKey }
  | { type: 'TIME'; start: string }
  | { type: 'DESCRIPTION'; description: string }
  | { type: 'BACK' }
  /** Someone booked the time while it was being confirmed. */
  | { type: 'TIME_TAKEN' }
  /** The service stopped being offered while booking it. */
  | { type: 'SERVICE_GONE' };

/** Whoever books gets NOT_FOUND for a deactivated service: its existence is not revealed. */
export function isServiceGone(code: ErrorCode): boolean {
  return code === 'SERVICE_INACTIVE' || code === 'NOT_FOUND';
}

export function startBooking(serviceId?: string): Booking {
  return { step: serviceId ? 'day' : 'service', serviceId, description: '' };
}

export function bookingReducer(booking: Booking, action: BookingAction): Booking {
  switch (action.type) {
    case 'SERVICE': {
      const { serviceId } = action;
      // Another service may last longer: the chosen time might no longer fit.
      const start = serviceId === booking.serviceId ? booking.start : undefined;
      return { ...booking, step: 'day', serviceId, start };
    }
    case 'DAY': {
      const start = action.day === booking.day ? booking.start : undefined;
      return { ...booking, step: 'time', day: action.day, start };
    }
    case 'TIME':
      return { ...booking, step: 'description', start: action.start };
    case 'DESCRIPTION':
      return { ...booking, step: 'summary', description: action.description.trim() };
    case 'BACK':
      return { ...booking, step: STEPS[STEPS.indexOf(booking.step) - 1] ?? booking.step };
    case 'TIME_TAKEN':
      return { ...booking, step: 'time', start: undefined };
    case 'SERVICE_GONE':
      return { ...booking, step: 'service', serviceId: undefined, start: undefined };
  }
}
