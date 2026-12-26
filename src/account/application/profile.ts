import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { useSession } from '@/auth';
import { isLocalImage } from '@/shared/domain/ImageService';
import { imageService } from '@/shared/infrastructure/imageService';

import type { ProfileData } from '../domain/profile';
import { accountRepository } from '../infrastructure/repository';

export function useProfile() {
  return useQuery({ queryKey: ['account'], queryFn: () => accountRepository.get() });
}

export function useUpdateProfile() {
  const queryClient = useQueryClient();
  const updateUser = useSession((session) => session.updateUser);
  return useMutation({
    mutationFn: async (data: ProfileData) => {
      const { photo } = data;
      const finalUrl = photo && isLocalImage(photo) ? await imageService.upload(photo) : photo;
      return accountRepository.update({ ...data, photo: finalUrl });
    },
    onSuccess: (profile) => {
      const { name, phone, photo } = profile;
      updateUser({ name, phone, photo });
      queryClient.setQueryData(['account'], profile);
      void queryClient.invalidateQueries();
    },
  });
}
