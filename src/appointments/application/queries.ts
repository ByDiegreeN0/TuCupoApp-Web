import { keepPreviousData, useInfiniteQuery, useQuery } from '@tanstack/react-query';

import { paginatedOptions, joinPages } from '@/shared/infrastructure/paginatedList';

import type { AvailabilityQuery, AppointmentFilters } from '../domain/AppointmentRepository';
import { appointmentRepository } from '../infrastructure/repository';

type ListFilters = Omit<AppointmentFilters, 'page'>;

export function useAppointments(filters: ListFilters) {
  return useInfiniteQuery({
    ...paginatedOptions,
    queryKey: ['appointments', 'list', filters],
    queryFn: ({ pageParam }) => appointmentRepository.list({ ...filters, page: pageParam }),
    select: joinPages,
    placeholderData: keepPreviousData,
  });
}

export function useAppointment(id: string) {
  return useQuery({
    queryKey: ['appointments', 'detail', id],
    queryFn: () => appointmentRepository.get(id),
  });
}

export function useBusinessHours() {
  return useQuery({
    queryKey: ['appointments', 'businessHours'],
    queryFn: () => appointmentRepository.businessHours(),
    staleTime: 10 * 60_000,
  });
}

/** Free times change with every other booking: they are never trusted from memory. */
export function useAvailability(query: Partial<AvailabilityQuery>) {
  const { day, serviceId, excludeAppointmentId } = query;
  return useQuery({
    queryKey: ['appointments', 'availability', day, serviceId, excludeAppointmentId],
    queryFn: () =>
      appointmentRepository.availability({
        day: day ?? '',
        serviceId: serviceId ?? '',
        excludeAppointmentId,
      }),
    enabled: Boolean(day && serviceId),
    staleTime: 0,
    gcTime: 0,
  });
}
