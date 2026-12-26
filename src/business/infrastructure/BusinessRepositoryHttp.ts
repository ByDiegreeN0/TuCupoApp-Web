import { httpClient } from '@/shared/infrastructure/httpClient';

import type { Business } from '../domain/business';
import type { BusinessRepository } from '../domain/BusinessRepository';

export class BusinessRepositoryHttp implements BusinessRepository {
  // Typed by hand: it may have spaces or slashes.
  findByCode = (code: string) =>
    httpClient.get<Business>(`/businesses/${encodeURIComponent(code)}`);
}
