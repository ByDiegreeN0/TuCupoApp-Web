/** Saving answers as soon as the server does: it does not wait for the lists to be fetched again. */
import { QueryClientProvider, useQuery } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react';
import type { PropsWithChildren } from 'react';

import { useUpdateProfile } from '@/account/application/profile';
import { useCompleteAppointment } from '@/appointments/application/mutations';
import { useSession } from '@/auth';
import { TEST_ACCOUNTS, mockServer } from '@/mock-server';
import { useRemoveService, useSaveService } from '@/services/application/services';
import { queryClient } from '@/shared/infrastructure/queryClient';

const wrapper = ({ children }: PropsWithChildren) => (
  <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
);

const service = {
  name: 'Mascarilla',
  description: '',
  image: null,
  duration: 30,
  price: 20_000,
  active: true,
};

beforeEach(async () => {
  mockServer.network.latency = [0, 0];
  await useSession.getState().signIn(TEST_ACCOUNTS.admin);
});

afterEach(async () => {
  await act(async () => useSession.getState().signOut());
});

/** Something on screen whose second fetch never ends. */
function useSlowList(queryKey: string[]) {
  return useQuery({
    queryKey,
    queryFn: () =>
      queryClient.getQueryData(queryKey) ? new Promise<string>(() => {}) : Promise.resolve('data'),
  });
}

async function prepare<T>(useMutationHook: () => T, slowKey = ['slow']) {
  const { result } = renderHook(
    () => ({ slow: useSlowList(slowKey), mutation: useMutationHook() }),
    { wrapper },
  );
  await waitFor(() => expect(result.current.slow.data).toBe('data'));
  return result;
}

const token = async () => (await mockServer.auth.signIn(TEST_ACCOUNTS.admin)).token;

it('an appointment', async () => {
  const { items } = await mockServer.appointments.list(await token(), { status: 'PENDING' });
  const result = await prepare(() => useCompleteAppointment(items[0]!.id));
  await act(async () => result.current.mutation.mutate());
  await waitFor(() => expect(result.current.mutation.isSuccess).toBe(true));
});

it('a service, whose detail shows the change right away', async () => {
  const { id } = await mockServer.services.create(await token(), service);
  const result = await prepare(() => useSaveService(id));
  await act(async () => result.current.mutation.mutate({ ...service, name: 'Otra' }));
  await waitFor(() => expect(result.current.mutation.isSuccess).toBe(true));
  expect(queryClient.getQueryData(['services', 'detail', id])).toMatchObject({ name: 'Otra' });
});

it('the removal of a service', async () => {
  const { id } = await mockServer.services.create(await token(), service);
  const result = await prepare(() => useRemoveService(), ['services', 'list']);
  await act(async () => result.current.mutation.mutate(id));
  await waitFor(() => expect(result.current.mutation.isSuccess).toBe(true));
});

it('the account, whose data shows the change right away', async () => {
  const result = await prepare(() => useUpdateProfile());
  const data = { name: 'Carolina D.', phone: '3105550101', photo: null, birthDate: null };
  await act(async () => result.current.mutation.mutate(data));
  await waitFor(() => expect(result.current.mutation.isSuccess).toBe(true));
  expect(queryClient.getQueryData(['account'])).toMatchObject({ name: 'Carolina D.' });
});
