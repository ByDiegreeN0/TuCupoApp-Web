import { credentials } from '@/shared/infrastructure/credentials';
import { mockServer } from '@/mock-server';

import type { SummaryQuery, DashboardRepository } from '../domain/summary';

export class DashboardRepositoryMock implements DashboardRepository {
  get = (query: SummaryQuery) => mockServer.dashboard.get(credentials.token(), query);
}
