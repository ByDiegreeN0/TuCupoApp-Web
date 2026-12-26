import { credentials } from '@/shared/infrastructure/credentials';
import { mockServer } from '@/mock-server';

import type { FaqRepository } from '../domain/faqItem';

export class FaqRepositoryMock implements FaqRepository {
  list = () => mockServer.faq.list(credentials.token());
}
