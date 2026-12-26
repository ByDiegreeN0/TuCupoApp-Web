import { credentials } from '@/shared/infrastructure/credentials';
import { mockServer } from '@/mock-server';

import type { ServiceFilters, ServiceRepository } from '../domain/ServiceRepository';
import type { ServiceData } from '../domain/service';

const { services } = mockServer;
const { token } = credentials;

export class ServiceRepositoryMock implements ServiceRepository {
  list = (filters: ServiceFilters) => services.list(token(), filters);
  get = (id: string) => services.get(token(), id);
  create = (data: ServiceData) => services.create(token(), data);
  update = (id: string, data: ServiceData) => services.update(token(), id, data);
  remove = (id: string) => services.remove(token(), id);
}
