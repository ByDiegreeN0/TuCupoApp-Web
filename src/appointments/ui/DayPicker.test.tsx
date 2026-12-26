/** vite.config.ts sets the computer in Tokyo: there it is already the next day. */
import { QueryClientProvider } from '@tanstack/react-query';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { vi } from 'vitest';

import { useSession } from '@/auth';
import { TEST_ACCOUNTS, mockServer } from '@/mock-server';
import { queryClient } from '@/shared/infrastructure/queryClient';
import { combineDayAndTime } from '@/shared/utils/dates';

import { DayPicker } from './DayPicker';

beforeEach(async () => {
  mockServer.network.latency = [0, 0];
  await useSession.getState().signIn(TEST_ACCOUNTS.client);
  vi.useFakeTimers({
    now: new Date(combineDayAndTime('2026-12-28', '15:00')),
    toFake: ['Date'],
  });
});

afterEach(async () => {
  vi.useRealTimers();
  await act(async () => useSession.getState().signOut());
  queryClient.clear();
});

it("marks today in the business's time zone and returns the day that was chosen", async () => {
  const onSelect = vi.fn();
  render(
    <QueryClientProvider client={queryClient}>
      <DayPicker onSelect={onSelect} />
    </QueryClientProvider>,
  );
  const today = await screen.findByRole('button', { name: 'hoy, Lunes 28 de diciembre' });
  expect(new Date().getDate()).toBe(29);
  expect(today).toHaveAttribute('data-business-today');
  expect(document.querySelectorAll('[data-business-today]')).toHaveLength(1);

  expect(screen.getByRole('button', { name: 'Domingo 27 de diciembre' })).toHaveAttribute(
    'aria-disabled',
    'true',
  );
  fireEvent.click(screen.getByRole('button', { name: 'Miércoles 30 de diciembre' }));
  expect(onSelect).toHaveBeenCalledWith('2026-12-30');
});
