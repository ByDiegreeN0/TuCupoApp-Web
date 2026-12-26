import { credentials } from '@/shared/infrastructure/credentials';
import { mockServer } from '@/mock-server';

import type { ProfileData } from '../domain/profile';
import type { AccountRepository } from '../domain/AccountRepository';

export class AccountRepositoryMock implements AccountRepository {
  get = () => mockServer.account.get(credentials.token());
  update = (data: ProfileData) => mockServer.account.update(credentials.token(), data);
}
