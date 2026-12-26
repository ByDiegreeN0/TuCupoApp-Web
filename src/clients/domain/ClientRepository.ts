import type { Page } from '@/shared/domain/page';

import type { Client, ClientDetails } from './client';

export interface ClientFilters {
  search?: string;
  page?: number;
}

/** Read only: administration looks clients up, it does not modify them. */
export interface ClientRepository {
  list(filters: ClientFilters): Promise<Page<Client>>;
  get(id: string): Promise<ClientDetails>;
}
