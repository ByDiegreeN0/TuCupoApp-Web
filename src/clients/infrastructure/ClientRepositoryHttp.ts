import type { Page } from '@/shared/domain/page';
import { httpClient } from '@/shared/infrastructure/httpClient';

import type { Client, ClientDetails } from '../domain/client';
import type { ClientFilters, ClientRepository } from '../domain/ClientRepository';

export class ClientRepositoryHttp implements ClientRepository {
  list = (filters: ClientFilters) => httpClient.get<Page<Client>>('/clients', { ...filters });
  get = (id: string) => httpClient.get<ClientDetails>(`/clients/${id}`);
}
