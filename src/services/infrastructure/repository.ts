import { chooseSource } from '@/shared/infrastructure/dataSource';

import type { ServiceRepository } from '../domain/ServiceRepository';
import { ServiceRepositoryHttp } from './ServiceRepositoryHttp';
import { ServiceRepositoryMock } from './ServiceRepositoryMock';

export const serviceRepository = chooseSource<ServiceRepository>('ServiceRepository', {
  mock: () => new ServiceRepositoryMock(),
  api: () => new ServiceRepositoryHttp(),
});
