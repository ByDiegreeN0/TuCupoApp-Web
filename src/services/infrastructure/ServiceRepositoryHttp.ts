import { httpClient } from '@/shared/infrastructure/httpClient';

import type { ServiceFilters, ServiceRepository } from '../domain/ServiceRepository';
import type { ServiceData, RemovalResult, Service } from '../domain/service';

export class ServiceRepositoryHttp implements ServiceRepository {
  list = (filters: ServiceFilters) => httpClient.get<Service[]>('/services', { ...filters });
  get = (id: string) => httpClient.get<Service>(`/services/${id}`);
  create = (data: ServiceData) => httpClient.post<Service>('/services', data);
  update = (id: string, data: ServiceData) => httpClient.put<Service>(`/services/${id}`, data);
  remove = (id: string) => httpClient.delete<{ result: RemovalResult }>(`/services/${id}`);
}
