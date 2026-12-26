import { httpClient } from '@/shared/infrastructure/httpClient';

import type { FaqItem, FaqRepository } from '../domain/faqItem';

export class FaqRepositoryHttp implements FaqRepository {
  list = () => httpClient.get<FaqItem[]>('/faq');
}
