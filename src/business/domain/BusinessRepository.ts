import type { Business } from './business';

export interface BusinessRepository {
  /** Does not need a session. NOT_FOUND when no business has that code. */
  findByCode(code: string): Promise<Business>;
}
