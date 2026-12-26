import { credentials } from '@/shared/infrastructure/credentials';
import { mockServer } from '@/mock-server';

import type { PermissionsService } from '../domain/PermissionsService';

export class PermissionsServiceMock implements PermissionsService {
  get = () => mockServer.auth.permissions(credentials.token());
}
