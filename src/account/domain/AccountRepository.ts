import type { ProfileData, Profile } from './profile';

export interface AccountRepository {
  get(): Promise<Profile>;
  update(data: ProfileData): Promise<Profile>;
}
