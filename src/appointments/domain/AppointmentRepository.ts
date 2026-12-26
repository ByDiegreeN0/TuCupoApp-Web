import type { Page } from '@/shared/domain/page';
import type { DayKey } from '@/shared/utils/dates';

import type { AppointmentWithDetails, AppointmentStatus } from './appointment';
import type { BusinessHours } from './businessHours';

export interface AppointmentFilters {
  clientId?: string;
  status?: AppointmentStatus;
  /** ISO instants: from (inclusive) and to (exclusive), compared with the start. */
  from?: string;
  to?: string;
  /** UPCOMING: pending ones that have not ended. HISTORY: all the others. */
  view?: 'UPCOMING' | 'HISTORY';
  order?: 'asc' | 'desc';
  page?: number;
}

export interface NewAppointment {
  serviceId: string;
  start: string;
  description: string;
}

export interface AvailabilityQuery {
  day: DayKey;
  serviceId: string;
  /** When editing, the appointment does not block its own time. */
  excludeAppointmentId?: string;
}

export interface AppointmentRepository {
  list(filters: AppointmentFilters): Promise<Page<AppointmentWithDetails>>;
  get(id: string): Promise<AppointmentWithDetails>;
  create(data: NewAppointment): Promise<AppointmentWithDetails>;
  edit(id: string, changes: Partial<NewAppointment>): Promise<AppointmentWithDetails>;
  complete(id: string): Promise<AppointmentWithDetails>;
  cancel(id: string, reason: string): Promise<AppointmentWithDetails>;
  businessHours(): Promise<BusinessHours>;
  /** Free start times, as ISO instants. */
  availability(query: AvailabilityQuery): Promise<string[]>;
}
