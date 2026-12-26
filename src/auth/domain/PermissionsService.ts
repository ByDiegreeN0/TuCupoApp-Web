import type { PermissionsResponse } from './session';

export interface PermissionsService {
  /** User, roles and current permissions of whoever is signed in. */
  get(): Promise<PermissionsResponse>;
}
