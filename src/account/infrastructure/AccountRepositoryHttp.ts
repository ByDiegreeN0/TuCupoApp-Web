import { httpClient } from '@/shared/infrastructure/httpClient';

import type { ProfileData, Profile } from '../domain/profile';
import type { AccountRepository } from '../domain/AccountRepository';

export class AccountRepositoryHttp implements AccountRepository {
  get = () => httpClient.get<Profile>('/account');
  update = (data: ProfileData) => httpClient.put<Profile>('/account', data);
}
