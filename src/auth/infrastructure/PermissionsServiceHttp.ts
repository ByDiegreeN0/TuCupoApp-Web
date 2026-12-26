import { httpClient } from '@/shared/infrastructure/httpClient';

import type { PermissionsService } from '../domain/PermissionsService';
import type { PermissionsResponse } from '../domain/session';

export class PermissionsServiceHttp implements PermissionsService {
  get = () => httpClient.get<PermissionsResponse>('/auth/permissions');
}
