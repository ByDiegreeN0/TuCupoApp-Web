import { useMutation, useQueryClient } from '@tanstack/react-query';

import type { AppointmentWithDetails } from '../domain/appointment';
import type { NewAppointment } from '../domain/AppointmentRepository';
import { appointmentRepository } from '../infrastructure/repository';

/**
 * A change in the schedule affects lists, dashboard, client visits and free
 * times. Everything is marked stale; only what is on screen is fetched again,
 * without making whoever saved wait for it.
 */
function useAppointmentAction<Variables>(
  action: (data: Variables) => Promise<AppointmentWithDetails>,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: action,
    // The detail shows the change instantly, without waiting for the new query.
    onSuccess: (appointment) =>
      queryClient.setQueryData(['appointments', 'detail', appointment.id], appointment),
    onSettled: () => void queryClient.invalidateQueries(),
  });
}

export const useBookAppointment = () =>
  useAppointmentAction((data: NewAppointment) => appointmentRepository.create(data));

export const useEditAppointment = (id: string) =>
  useAppointmentAction((changes: Partial<NewAppointment>) =>
    appointmentRepository.edit(id, changes),
  );

export const useCompleteAppointment = (id: string) =>
  useAppointmentAction<void>(() => appointmentRepository.complete(id));

export const useCancelAppointment = (id: string) =>
  useAppointmentAction((reason: string) => appointmentRepository.cancel(id, reason));
