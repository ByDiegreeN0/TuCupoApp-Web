import { chooseSource } from '@/shared/infrastructure/dataSource';

import type { BusinessRepository } from '../domain/BusinessRepository';
import { BusinessRepositoryHttp } from './BusinessRepositoryHttp';
import { BusinessRepositoryMock } from './BusinessRepositoryMock';

export const businessRepository = chooseSource<BusinessRepository>('BusinessRepository', {
  mock: () => new BusinessRepositoryMock(),
  api: () => new BusinessRepositoryHttp(),
});
