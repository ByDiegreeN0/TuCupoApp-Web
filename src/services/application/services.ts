import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { isLocalImage } from '@/shared/domain/ImageService';
import { imageService } from '@/shared/infrastructure/imageService';

import type { ServiceFilters } from '../domain/ServiceRepository';
import type { ServiceData } from '../domain/service';
import { serviceRepository } from '../infrastructure/repository';

export function useServices(filters: ServiceFilters = {}) {
  return useQuery({
    queryKey: ['services', 'list', filters],
    queryFn: () => serviceRepository.list(filters),
  });
}

export function useService(id: string) {
  return useQuery({
    queryKey: ['services', 'detail', id],
    queryFn: () => serviceRepository.get(id),
    enabled: Boolean(id),
  });
}

/** Creates when there is no id; if the image is new, uploads it first. */
export function useSaveService(id?: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: ServiceData) => {
      const { image } = data;
      const finalUrl = image && isLocalImage(image) ? await imageService.upload(image) : image;
      const complete = { ...data, image: finalUrl };
      return id ? serviceRepository.update(id, complete) : serviceRepository.create(complete);
    },
    // The lists are fetched again without making whoever saved wait for them.
    onSuccess: (service) => {
      queryClient.setQueryData(['services', 'detail', service.id], service);
      void queryClient.invalidateQueries();
    },
  });
}

export function useRemoveService() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => serviceRepository.remove(id),
    // The deleted service's detail no longer exists: it is discarded instead of fetched again.
    onSuccess: (_result, id) => {
      queryClient.removeQueries({ queryKey: ['services', 'detail', id] });
      void queryClient.invalidateQueries({ queryKey: ['services', 'list'] });
    },
  });
}
