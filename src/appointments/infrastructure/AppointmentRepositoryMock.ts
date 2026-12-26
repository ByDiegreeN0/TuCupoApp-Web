import { credentials } from '@/shared/infrastructure/credentials';
import { mockServer } from '@/mock-server';

import type {
  AvailabilityQuery,
  AppointmentFilters,
  NewAppointment,
  AppointmentRepository,
} from '../domain/AppointmentRepository';

const { appointments } = mockServer;
const { token } = credentials;

export class AppointmentRepositoryMock implements AppointmentRepository {
  list = (filters: AppointmentFilters) => appointments.list(token(), filters);
  get = (id: string) => appointments.get(token(), id);
  create = (data: NewAppointment) => appointments.create(token(), data);
  edit = (id: string, changes: Partial<NewAppointment>) => appointments.edit(token(), id, changes);
  complete = (id: string) => appointments.complete(token(), id);
  cancel = (id: string, reason: string) => appointments.cancel(token(), id, reason);
  businessHours = () => appointments.businessHours(token());
  availability = (query: AvailabilityQuery) => appointments.availability(token(), query);
}
