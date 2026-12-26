import { chooseSource } from '@/shared/infrastructure/dataSource';

import type { DashboardRepository } from '../domain/summary';
import { DashboardRepositoryHttp } from './DashboardRepositoryHttp';
import { DashboardRepositoryMock } from './DashboardRepositoryMock';

export const dashboardRepository = chooseSource<DashboardRepository>('DashboardRepository', {
  mock: () => new DashboardRepositoryMock(),
  api: () => new DashboardRepositoryHttp(),
});
