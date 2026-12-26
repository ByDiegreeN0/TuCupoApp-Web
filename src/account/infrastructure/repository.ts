import { chooseSource } from '@/shared/infrastructure/dataSource';

import type { AccountRepository } from '../domain/AccountRepository';
import { AccountRepositoryHttp } from './AccountRepositoryHttp';
import { AccountRepositoryMock } from './AccountRepositoryMock';

export const accountRepository = chooseSource<AccountRepository>('AccountRepository', {
  mock: () => new AccountRepositoryMock(),
  api: () => new AccountRepositoryHttp(),
});
