import { useMutation } from '@tanstack/react-query';

import { businessRepository } from '../infrastructure/repository';

export function useFindBusiness() {
  return useMutation({ mutationFn: (code: string) => businessRepository.findByCode(code) });
}
