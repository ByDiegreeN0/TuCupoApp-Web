import { chooseSource } from '@/shared/infrastructure/dataSource';

import type { AuthService } from '../domain/AuthService';
import type { PermissionsService } from '../domain/PermissionsService';
import { AuthServiceHttp } from './AuthServiceHttp';
import { AuthServiceMock } from './AuthServiceMock';
import { PermissionsServiceHttp } from './PermissionsServiceHttp';
import { PermissionsServiceMock } from './PermissionsServiceMock';

export const authService: AuthService = chooseSource<AuthService>('AuthService', {
  mock: () => new AuthServiceMock(),
  api: () => new AuthServiceHttp(),
});

export const permissionsService: PermissionsService = chooseSource<PermissionsService>(
  'PermissionsService',
  { mock: () => new PermissionsServiceMock(), api: () => new PermissionsServiceHttp() },
);
