import type { Page } from '@/shared/domain/page';
import { httpClient } from '@/shared/infrastructure/httpClient';

import type { AppointmentWithDetails } from '../domain/appointment';
import type { BusinessHours } from '../domain/businessHours';
import type {
  AvailabilityQuery,
  AppointmentFilters,
  NewAppointment,
  AppointmentRepository,
} from '../domain/AppointmentRepository';

export class AppointmentRepositoryHttp implements AppointmentRepository {
  list = (filters: AppointmentFilters) =>
    httpClient.get<Page<AppointmentWithDetails>>('/appointments', { ...filters });
  get = (id: string) => httpClient.get<AppointmentWithDetails>(`/appointments/${id}`);
  create = (data: NewAppointment) => httpClient.post<AppointmentWithDetails>('/appointments', data);
  edit = (id: string, changes: Partial<NewAppointment>) =>
    httpClient.patch<AppointmentWithDetails>(`/appointments/${id}`, changes);
  complete = (id: string) =>
    httpClient.post<AppointmentWithDetails>(`/appointments/${id}/complete`);
  cancel = (id: string, reason: string) =>
    httpClient.post<AppointmentWithDetails>(`/appointments/${id}/cancel`, { reason });
  businessHours = () => httpClient.get<BusinessHours>('/business-hours');
  availability = (query: AvailabilityQuery) =>
    httpClient.get<string[]>('/availability', { ...query });
}
