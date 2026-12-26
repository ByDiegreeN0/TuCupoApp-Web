/** A double click on something that opens a screen must open it only once. */
import { act, fireEvent } from '@testing-library/react';

import { useSession } from '@/auth';
import { TEST_ACCOUNTS, mockServer } from '@/mock-server';
import { queryClient } from '@/shared/infrastructure/queryClient';
import { findControl, openRoute } from '@/shared/testing/app';
import { texts } from '@/shared/texts/es';

const { appointments, services, account, auth, common } = texts;

beforeEach(() => {
  mockServer.network.latency = [0, 0];
});

afterEach(async () => {
  await act(async () => useSession.getState().signOut());
  queryClient.clear();
});

/** Two clicks on the same element, before the new screen covers it. */
async function doubleClick(label: string | RegExp) {
  const element = await findControl(label);
  await act(async () => {
    fireEvent.click(element);
    fireEvent.click(element);
  });
}

it.each([
  ['booking', 'client', '/home', appointments.book, /^\/book/],
  [
    'an appointment',
    'client',
    '/home',
    new RegExp(`^${appointments.home.next}`),
    /^\/appointments/,
  ],
  ['booking a service', 'client', '/services', new RegExp(`^${services.book} `), /^\/book/],
  ['editing the account', 'client', '/account', account.edit, /^\/account\/edit/],
  [
    'an appointment card',
    'admin',
    '/dashboard',
    /(Pendiente|Completada|Cancelada)$/,
    /^\/appointments/,
  ],
  ['a client', 'admin', '/clients', /^Andrés Molina/, /^\/clients\/./],
  ['a new service', 'admin', '/services', services.newService, /^\/services\/new/],
  ['editing a service', 'admin', '/services', new RegExp(`^${common.edit} `), /^\/services\/./],
] as const)('opens %s once (%s)', async (_case, role, from, label, opened) => {
  await useSession.getState().signIn(TEST_ACCOUNTS[role]);
  const { path } = await openRoute(from);
  const pages = window.history.length;
  await doubleClick(label);
  expect(path()).toMatch(opened);
  expect(window.history.length).toBe(pages + 1);
});

it('opens the sign-up screen once', async () => {
  const { path } = await openRoute('/sign-in');
  const pages = window.history.length;
  await doubleClick(auth.createAccount);
  expect(path()).toBe('/sign-up');
  expect(window.history.length).toBe(pages + 1);
});
