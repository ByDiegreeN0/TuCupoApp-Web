import { mockServer } from '@/mock-server';

import type { BusinessRepository } from '../domain/BusinessRepository';

export class BusinessRepositoryMock implements BusinessRepository {
  findByCode = mockServer.businesses.findByCode;
}
