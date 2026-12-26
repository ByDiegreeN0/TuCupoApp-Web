import { chooseSource } from '@/shared/infrastructure/dataSource';

import type { ClientRepository } from '../domain/ClientRepository';
import { ClientRepositoryHttp } from './ClientRepositoryHttp';
import { ClientRepositoryMock } from './ClientRepositoryMock';

export const clientRepository = chooseSource<ClientRepository>('ClientRepository', {
  mock: () => new ClientRepositoryMock(),
  api: () => new ClientRepositoryHttp(),
});
