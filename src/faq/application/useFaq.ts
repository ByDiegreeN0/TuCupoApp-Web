import { useQuery } from '@tanstack/react-query';

import { faqRepository } from '../infrastructure/repository';

export function useFaq() {
  return useQuery({
    queryKey: ['faq'],
    queryFn: () => faqRepository.list(),
    staleTime: 10 * 60_000,
  });
}
