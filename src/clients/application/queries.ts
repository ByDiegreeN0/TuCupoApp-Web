import { keepPreviousData, useInfiniteQuery, useQuery } from '@tanstack/react-query';

import { paginatedOptions, joinPages } from '@/shared/infrastructure/paginatedList';

import { clientRepository } from '../infrastructure/repository';

export function useClients(search: string) {
  return useInfiniteQuery({
    ...paginatedOptions,
    queryKey: ['clients', 'list', search],
    queryFn: ({ pageParam }) => clientRepository.list({ search, page: pageParam }),
    select: joinPages,
    placeholderData: keepPreviousData,
  });
}

export function useClient(id: string) {
  return useQuery({
    queryKey: ['clients', 'detail', id],
    queryFn: () => clientRepository.get(id),
  });
}
