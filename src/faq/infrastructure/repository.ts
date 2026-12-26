import { chooseSource } from '@/shared/infrastructure/dataSource';

import type { FaqRepository } from '../domain/faqItem';
import { FaqRepositoryHttp } from './FaqRepositoryHttp';
import { FaqRepositoryMock } from './FaqRepositoryMock';

export const faqRepository = chooseSource<FaqRepository>('FaqRepository', {
  mock: () => new FaqRepositoryMock(),
  api: () => new FaqRepositoryHttp(),
});
