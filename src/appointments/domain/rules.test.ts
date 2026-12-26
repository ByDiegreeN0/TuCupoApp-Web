import { AppError, type ErrorCode } from '@/shared/domain/errors';
import { combineDayAndTime } from '@/shared/utils/dates';

import type { Appointment, AppointmentStatus } from './appointment';
import type { BusinessHours } from './businessHours';
import {
  findOverlap,
  cancelAppointment,
  completeAppointment,
  editAppointment,
  intervalsOverlap,
  validateSchedule,
} from './rules';

const day = '2026-12-28';
const a = (time: string) => combineDayAndTime(day, time);
const now = new Date(combineDayAndTime('2026-12-26', '09:00'));
const context = { author: 'Administrador', now };
const businessHours: BusinessHours = {
  days: [1, 2, 3, 4, 5, 6],
  opensAt: '08:00',
  closesAt: '18:00',
  slotMinutes: 30,
  maxBookingDays: 90,
};

function createAppointment(changes: Partial<Appointment> = {}): Appointment {
  return {
    id: 'appointment-1',
    clientId: 'client-1',
    serviceId: 'service-1',
    start: a('10:00'),
    duration: 60,
    price: 45000,
    status: 'PENDING',
    description: '',
    cancellationReason: null,
    createdAt: '2026-12-20T15:00:00.000Z',
    updatedAt: '2026-12-20T15:00:00.000Z',
    history: [
      { date: '2026-12-20T15:00:00.000Z', action: 'CREATED', author: 'Laura', detail: null },
    ],
    ...changes,
  };
}

function codeOf(action: () => unknown): ErrorCode | 'NO_ERROR' {
  try {
    action();
  } catch (error) {
    if (error instanceof AppError) return error.code;
    throw error;
  }
  return 'NO_ERROR';
}

describe('schedule overlaps', () => {
  const base = { start: a('10:00'), duration: 60 };

  it.each([
    ['starts inside', '10:30', 60, true],
    ['ends inside', '09:30', 60, true],
    ['is contained', '10:15', 15, true],
    ['contains it', '09:00', 180, true],
    ['is identical', '10:00', 60, true],
    ['ends right when it starts', '09:00', 60, false],
    ['starts right when it ends', '11:00', 30, false],
  ])('when %s', (_case, time, duration, expected) => {
    expect(intervalsOverlap(base, { start: a(time), duration })).toBe(expected);
  });

  it('finds the appointment taking the time', () => {
    const taken = createAppointment({ id: 'other' });
    expect(findOverlap({ start: a('10:30'), duration: 30 }, [taken])).toBe(taken);
  });

  it('does not clash with canceled appointments or with itself', () => {
    const canceled = createAppointment({ id: 'other', status: 'CANCELED' });
    const own = createAppointment({ id: 'own' });
    const candidate = { id: 'own', start: a('10:30'), duration: 30 };
    expect(findOverlap(candidate, [canceled, own])).toBeUndefined();
  });
});

describe('validateSchedule', () => {
  const validate = (
    time: string,
    duration: number,
    appointments: Appointment[] = [],
    moment = now,
  ) =>
    codeOf(() =>
      validateSchedule({ start: a(time), duration }, { appointments, businessHours, now: moment }),
    );

  it('accepts a free time within business hours', () => {
    expect(validate('10:00', 60)).toBe('NO_ERROR');
  });

  it('rejects an appointment in the past', () => {
    expect(validate('10:00', 60, [], new Date(a('10:01')))).toBe('PAST_DATE');
  });

  it('rejects outside business hours', () => {
    expect(validate('17:30', 60)).toBe('OUTSIDE_BUSINESS_HOURS');
  });

  it('rejects a day beyond the booking limit and accepts the last one', () => {
    const limited = { ...businessHours, maxBookingDays: 2 };
    const validateDay = (date: string) =>
      codeOf(() =>
        validateSchedule(
          { start: combineDayAndTime(date, '10:00'), duration: 30 },
          { appointments: [], businessHours: limited, now },
        ),
      );
    expect(validateDay('2026-12-28')).toBe('NO_ERROR');
    expect(validateDay('2026-12-29')).toBe('TOO_FAR_AHEAD');
  });

  it('rejects a time between two slots', () => {
    expect(validate('10:07', 30)).toBe('VALIDATION');
  });

  it('rejects an overlapping appointment', () => {
    expect(validate('10:30', 30, [createAppointment({ id: 'other' })])).toBe('SCHEDULE_CONFLICT');
  });
});

describe('status changes', () => {
  it('completes a pending appointment and records it in the history', () => {
    const appointment = completeAppointment(createAppointment(), context);
    expect(appointment.status).toBe('COMPLETED');
    expect(appointment.updatedAt).toBe(now.toISOString());
    expect(appointment.history).toHaveLength(2);
    expect(appointment.history[1]).toMatchObject({ action: 'COMPLETED', author: 'Administrador' });
  });

  it('cancels with a reason', () => {
    const appointment = cancelAppointment(createAppointment(), {
      ...context,
      reason: '  Me enfermé ',
    });
    expect(appointment.status).toBe('CANCELED');
    expect(appointment.cancellationReason).toBe('Me enfermé');
    expect(appointment.history[1]).toMatchObject({ action: 'CANCELED', detail: 'Me enfermé' });
  });

  it('cancels without a reason', () => {
    const appointment = cancelAppointment(createAppointment(), { ...context, reason: '' });
    expect(appointment.cancellationReason).toBeNull();
  });

  it('does not modify the original object', () => {
    const original = createAppointment();
    completeAppointment(original, context);
    expect(original.status).toBe('PENDING');
    expect(original.history).toHaveLength(1);
  });

  describe.each<AppointmentStatus>(['COMPLETED', 'CANCELED'])('from %s', (status) => {
    const appointment = createAppointment({ status });
    it.each([
      ['complete', () => completeAppointment(appointment, context)],
      ['cancel', () => cancelAppointment(appointment, { ...context, reason: '' })],
      ['edit', () => editAppointment(appointment, { description: 'x' }, context)],
    ])('does not allow %s', (_action, action) => {
      expect(codeOf(action)).toBe('APPOINTMENT_NOT_PENDING');
    });
  });
});

describe('editAppointment', () => {
  it('describes in the history what changed', () => {
    const appointment = editAppointment(createAppointment(), { start: a('15:30') }, context);
    expect(appointment.start).toBe(a('15:30'));
    expect(appointment.history[1]).toMatchObject({
      action: 'EDITED',
      detail: 'Nueva fecha: lun 28 dic, 3:30 p. m.',
    });
  });

  it('joins several changes without repeating the period of the time', () => {
    const changes = { serviceId: 'service-2', start: a('16:00'), description: 'Otro' };
    const appointment = editAppointment(createAppointment(), changes, context);
    expect(appointment.history[1]?.detail).toBe(
      'Nuevo servicio. Nueva fecha: lun 28 dic, 4:00 p. m. Nuevo comentario',
    );
  });

  it('strips the spaces around the comment', () => {
    const edited = editAppointment(createAppointment(), { description: '  Hola ' }, context);
    expect(edited.description).toBe('Hola');
    const blank = editAppointment(createAppointment(), { description: '   ' }, context);
    expect(blank.description).toBe('');
    expect(blank.history).toHaveLength(1);
  });

  it('adds no history when nothing changed', () => {
    const appointment = editAppointment(createAppointment(), { description: '' }, context);
    expect(appointment.history).toHaveLength(1);
  });
});
