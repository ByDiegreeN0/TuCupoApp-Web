import { useQuery } from '@tanstack/react-query';

import type { SummaryQuery } from '../domain/summary';
import { dashboardRepository } from '../infrastructure/repository';

export function useSummary(query: SummaryQuery) {
  return useQuery({
    queryKey: ['dashboard', query],
    queryFn: () => dashboardRepository.get(query),
  });
}
