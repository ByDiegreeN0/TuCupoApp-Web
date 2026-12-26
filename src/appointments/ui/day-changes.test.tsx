/** A screen left open past midnight must not keep calling today's appointment «Mañana». */
import { QueryClientProvider } from '@tanstack/react-query';
import { act, render, screen } from '@testing-library/react';
import type { ReactElement } from 'react';
import { createMemoryRouter } from 'react-router';
import { RouterProvider } from 'react-router/dom';
import { vi } from 'vitest';

import { queryClient } from '@/shared/infrastructure/queryClient';

import type { AppointmentWithDetails } from '../domain/appointment';
import { AppointmentCard } from './AppointmentCard';
import { AppointmentDetailScreen } from './AppointmentDetailScreen';
import { NextAppointmentCard } from './NextAppointmentCard';

const appointment: AppointmentWithDetails = {
  id: 'a1',
  clientId: 'c1',
  serviceId: 's1',
  start: '2026-12-30T15:00:00.000Z',
  duration: 30,
  price: 35_000,
  status: 'PENDING',
  description: '',
  cancellationReason: null,
  createdAt: '2026-12-20T15:00:00.000Z',
  updatedAt: '2026-12-20T15:00:00.000Z',
  history: [],
  client: { id: 'c1', name: 'Ana', phone: '300', photo: null },
  service: { id: 's1', name: 'Corte clásico', image: null },
};

beforeEach(() => {
  vi.useFakeTimers({ now: new Date('2026-12-29T23:58:00-05:00'), shouldAdvanceTime: true });
  queryClient.setQueryData(['appointments', 'detail', 'a1'], appointment);
});

afterEach(() => {
  vi.useRealTimers();
  queryClient.clear();
});

const screens: [string, ReactElement][] = [
  ['the next appointment', <NextAppointmentCard appointment={appointment} />],
  ['an appointment in a list', <AppointmentCard appointment={appointment} />],
  ['the detail', <AppointmentDetailScreen />],
];

it.each(screens)('%s says «Hoy» when its day arrives', async (_, element) => {
  const router = createMemoryRouter([{ path: '/appointments/:id', element }], {
    initialEntries: ['/appointments/a1'],
  });
  render(
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  );
  expect(await screen.findByText('Mañana')).toBeInTheDocument();
  await act(() => vi.advanceTimersByTimeAsync(5 * 60_000));
  expect(screen.getByText('Hoy')).toBeInTheDocument();
});
