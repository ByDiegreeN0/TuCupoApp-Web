import { chooseSource } from '@/shared/infrastructure/dataSource';

import type { AppointmentRepository } from '../domain/AppointmentRepository';
import { AppointmentRepositoryHttp } from './AppointmentRepositoryHttp';
import { AppointmentRepositoryMock } from './AppointmentRepositoryMock';

export const appointmentRepository = chooseSource<AppointmentRepository>('AppointmentRepository', {
  mock: () => new AppointmentRepositoryMock(),
  api: () => new AppointmentRepositoryHttp(),
});
