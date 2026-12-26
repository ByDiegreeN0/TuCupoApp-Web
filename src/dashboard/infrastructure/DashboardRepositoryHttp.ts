import { httpClient } from '@/shared/infrastructure/httpClient';

import type { SummaryQuery, DashboardRepository, AppointmentsSummary } from '../domain/summary';

export class DashboardRepositoryHttp implements DashboardRepository {
  get = (query: SummaryQuery) => httpClient.get<AppointmentsSummary>('/dashboard', { ...query });
}
