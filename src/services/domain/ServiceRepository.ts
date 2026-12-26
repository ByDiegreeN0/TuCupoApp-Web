import type { ServiceData, RemovalResult, Service } from './service';

export interface ServiceFilters {
  includeInactive?: boolean;
}

export interface ServiceRepository {
  list(filters: ServiceFilters): Promise<Service[]>;
  get(id: string): Promise<Service>;
  create(data: ServiceData): Promise<Service>;
  update(id: string, data: ServiceData): Promise<Service>;
  remove(id: string): Promise<{ result: RemovalResult }>;
}
