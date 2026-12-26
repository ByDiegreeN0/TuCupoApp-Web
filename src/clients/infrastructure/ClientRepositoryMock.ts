import { credentials } from '@/shared/infrastructure/credentials';
import { mockServer } from '@/mock-server';

import type { ClientFilters, ClientRepository } from '../domain/ClientRepository';

export class ClientRepositoryMock implements ClientRepository {
  list = (filters: ClientFilters) => mockServer.clients.list(credentials.token(), filters);
  get = (id: string) => mockServer.clients.get(credentials.token(), id);
}
