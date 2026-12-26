import type {
  AppointmentChange,
  Appointment,
  AppointmentStatus,
} from '@/appointments/domain/appointment';
import { isOpenOn, type BusinessHours } from '@/appointments/domain/businessHours';
import {
  toTime,
  toMinutes,
  toDayKey,
  combineDayAndTime,
  addDays,
  addMinutes,
} from '@/shared/utils/dates';
import type { Service } from '@/services/domain/service';

import { createRandom } from './random';
import type { Account } from './accounts';

const DAYS_BACK = 365;
const DAYS_AHEAD = 21;
const REASONS = ['Me salió un viaje', 'No alcanzo a llegar', null];

interface SeedInput {
  now: Date;
  businessHours: BusinessHours;
  accounts: Account[];
  services: Service[];
  comments: string[];
  idPrefix: string;
}

/** A year of history and three weeks ahead, without overlaps and within business hours. */
export function createAppointments({
  now,
  businessHours,
  accounts,
  services,
  comments,
  idPrefix,
}: SeedInput): Appointment[] {
  const random = createRandom(42);
  const admin = accounts.find(({ role }) => role === 'ADMIN')!;
  const clients = accounts.filter(({ role }) => role === 'CLIENT');
  const [demo, ...others] = clients as [Account, ...Account[]];
  const today = toDayKey(now);
  const closesAt = toMinutes(businessHours.closesAt);
  const appointments: Appointment[] = [];
  let future = 0;

  for (let offset = -DAYS_BACK; offset <= DAYS_AHEAD; offset += 1) {
    const day = addDays(today, offset);
    if (!isOpenOn(day, businessHours)) continue;
    // The business grows over the year, and the distant days are still filling up.
    const occupancy = offset > 7 ? 0.25 : 0.35 + 0.3 * ((offset + DAYS_BACK) / DAYS_BACK);

    let minute = toMinutes(businessHours.opensAt);
    while (minute < closesAt) {
      const service = random.pick(services);
      if (random.next() > occupancy || minute + service.duration > closesAt) {
        minute += businessHours.slotMinutes;
        continue;
      }
      const start = combineDayAndTime(day, toTime(minute));
      const end = addMinutes(start, service.duration);
      const hasEnded = new Date(end) <= now;
      if (!hasEnded) future += 1;
      // The demo account has two upcoming appointments and a visit every few weeks.
      const isDemo = future === 4 || future === 19 || (hasEnded && random.next() < 0.012);
      const client = isDemo ? demo : random.pick(others);
      const canceled = !(future === 4 || future === 19) && random.next() < 0.12;
      const status: AppointmentStatus = canceled ? 'CANCELED' : hasEnded ? 'COMPLETED' : 'PENDING';

      const ago = (minutes: number) => addMinutes(now.toISOString(), -minutes);
      const createdAt = [addMinutes(start, -random.integer(1, 9) * 24 * 60), ago(180)].sort()[0]!;
      const closedAt = canceled
        ? [addMinutes(start, -random.integer(2, 20) * 60), ago(60)].sort()[0]!
        : end;
      const reason = canceled ? random.pick(REASONS) : null;

      const history: AppointmentChange[] = [
        { date: createdAt, action: 'CREATED', author: client.name, detail: null },
      ];
      if (status !== 'PENDING') {
        history.push({
          date: closedAt < createdAt ? createdAt : closedAt,
          action: status,
          author: canceled ? client.name : admin.name,
          detail: reason,
        });
      }
      appointments.push({
        id: `${idPrefix}appointment-${appointments.length + 1}`,
        clientId: client.id,
        serviceId: service.id,
        start,
        duration: service.duration,
        price: service.price,
        status,
        description: random.pick(comments),
        cancellationReason: reason,
        createdAt,
        updatedAt: history.at(-1)!.date,
        history,
      });
      minute += Math.ceil(service.duration / businessHours.slotMinutes) * businessHours.slotMinutes;
    }
  }

  // A past appointment nobody closed: administration must be able to complete or cancel it.
  const forgotten = appointments.findLast(({ status }) => status === 'COMPLETED');
  if (forgotten) {
    forgotten.status = 'PENDING';
    forgotten.history = forgotten.history.slice(0, 1);
    forgotten.updatedAt = forgotten.createdAt;
  }
  return appointments;
}
