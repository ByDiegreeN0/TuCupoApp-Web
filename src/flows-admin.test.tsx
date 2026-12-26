/** Full administration flows on the real app, with the mock server. */
import { vi } from 'vitest';
import { act, fireEvent, screen, waitFor } from '@testing-library/react';

import { useSession } from '@/auth';
import { queryClient } from '@/shared/infrastructure/queryClient';
import { findControl, openRoute, press, queryControls, write } from '@/shared/testing/app';
import { texts } from '@/shared/texts/es';
import { TEST_ACCOUNTS, mockServer } from '@/mock-server';

const { appointments, clients, dashboard, services, common } = texts;

beforeEach(async () => {
  mockServer.network.latency = [0, 0];
  await useSession.getState().signIn(TEST_ACCOUNTS.admin);
});

afterEach(async () => {
  vi.useRealTimers();
  mockServer.network.failing = false;
  await act(async () => useSession.getState().signOut());
  queryClient.clear();
});

describe('dashboard left open until the next day', () => {
  const openLateAtNight = async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    vi.setSystemTime(new Date('2026-12-30T23:58:00-05:00'));
    await openRoute('/dashboard');
    await screen.findByText(dashboard.chart.DAY);
  };
  const midnightPasses = () => act(() => vi.advanceTimersByTimeAsync(5 * 60_000));

  it('«Hoy» becomes the new day', async () => {
    await openLateAtNight();
    await midnightPasses();
    expect(screen.getByText('Hoy')).toBeInTheDocument();
    await press(dashboard.previous);
    expect(await screen.findByText('Ayer')).toBeInTheDocument();
  });

  it('another day that the person chose stays, with its right name', async () => {
    await openLateAtNight();
    await press(dashboard.next);
    await midnightPasses();
    expect(await screen.findByText('Hoy')).toBeInTheDocument();
    await press(dashboard.previous);
    expect(await screen.findByText('Ayer')).toBeInTheDocument();
  });
});

describe('dashboard', () => {
  it('switches between day, month and year and moves between periods', async () => {
    await openRoute('/dashboard');
    expect(await screen.findByText(dashboard.chart.DAY)).toBeInTheDocument();
    expect(screen.getByText('Hoy')).toBeInTheDocument();

    await press(dashboard.periods.YEAR);
    const year = new Date().getFullYear();
    expect(await screen.findByText(String(year))).toBeInTheDocument();
    expect(await screen.findByText(dashboard.chart.YEAR)).toBeInTheDocument();

    await press(dashboard.previous);
    expect(await screen.findByText(String(year - 1))).toBeInTheDocument();
    await press(dashboard.current);
    expect(await screen.findByText(String(year))).toBeInTheDocument();
  });

  it('opens the detail of an appointment from the period list', async () => {
    const { path } = await openRoute('/dashboard');
    // Last month always has completed appointments, whatever the day and time of the test.
    await press(dashboard.periods.MONTH);
    await press(dashboard.previous);
    await press(new RegExp(`${appointments.statuses.COMPLETED}$`));
    await screen.findByText(appointments.detail.title);
    expect(path()).toMatch(/^\/appointments\//);
  });
});

describe('clients', () => {
  it('searches, opens the detail and filters the history without being able to edit anything', async () => {
    const { path } = await openRoute('/clients');
    await findControl(/^Andrés Molina/);
    await write(clients.search, 'nadie se llama así');
    expect(await screen.findByText(clients.noResults)).toBeInTheDocument();

    await write(clients.search, 'andres molina');
    await press(/^Andrés Molina/);
    expect(await screen.findByText(clients.lastVisit)).toBeInTheDocument();
    expect(path()).toMatch(/^\/clients\//);
    expect(queryControls(common.edit)).toHaveLength(0);

    await press(appointments.filters.PENDING);
    await waitFor(() =>
      expect(queryControls(new RegExp(`${appointments.statuses.COMPLETED}$`))).toHaveLength(0),
    );
    expect(queryControls(new RegExp(`${appointments.statuses.PENDING}$`)).length).toBeGreaterThan(
      0,
    );
  });
});

describe('appointments', () => {
  /** The seed's forgotten appointment: it is past and still pending. */
  async function openPending() {
    const { token } = await mockServer.auth.signIn(TEST_ACCOUNTS.admin);
    const { items } = await mockServer.appointments.list(token, {
      status: 'PENDING',
      order: 'desc',
    });
    await openRoute(`/appointments/${items[0]!.id}`);
    await screen.findByText(appointments.detail.title);
  }

  it('marks an appointment as completed and the actions disappear', async () => {
    await openPending();
    await press(appointments.detail.changeStatus);
    await press(appointments.statusDialog.complete);
    expect((await screen.findAllByText(appointments.statuses.COMPLETED)).length).toBeGreaterThan(0);
    await waitFor(() => expect(queryControls(appointments.detail.edit)).toHaveLength(0));
    expect(queryControls(appointments.detail.cancel)).toHaveLength(0);
  });

  it('cancels an appointment of a client, with confirmation and reason', async () => {
    await openPending();
    await press(appointments.detail.cancel);
    expect(await screen.findByText(appointments.cancellation.title)).toBeInTheDocument();
    expect(screen.queryAllByText(appointments.statuses.CANCELED)).toHaveLength(0);

    await write(appointments.cancellation.reason, 'El cliente avisó que no viene');
    await press(appointments.cancellation.confirm);
    expect((await screen.findAllByText(appointments.statuses.CANCELED)).length).toBeGreaterThan(0);
    expect((await screen.findAllByText('El cliente avisó que no viene')).length).toBeGreaterThan(0);
    await waitFor(() => expect(queryControls(appointments.detail.changeStatus)).toHaveLength(0));
  });

  it('edits the description of a pending appointment', async () => {
    await openPending();
    await press(appointments.detail.edit);
    await write(appointments.booking.descriptionLabel, 'Cambio hecho por administración');
    await press(common.save);
    expect(await screen.findByText('Cambio hecho por administración')).toBeInTheDocument();
  });
});

describe('services', () => {
  it('creates it only once with two very quick taps', async () => {
    await openRoute('/services/new');
    await write(services.name, 'Toque doble');
    await write(services.price, '12500');
    const button = await findControl(services.create);
    // Both within the same act: the second one arrives before the button is redrawn.
    await act(async () => {
      fireEvent.click(button);
      fireEvent.click(button);
    });
    await screen.findAllByText('Toque doble');
    const { token } = await mockServer.auth.signIn(TEST_ACCOUNTS.admin);
    const all = await mockServer.services.list(token, { includeInactive: true });
    expect(all.filter(({ name }) => name === 'Toque doble')).toHaveLength(1);
  });

  it('if saving fails it keeps what was written and can be saved again', async () => {
    const { path } = await openRoute('/services/new');
    await write(services.name, 'Segundo intento');
    await write(services.price, '13500');
    mockServer.network.failing = true;
    await press(services.create);
    expect((await screen.findAllByText(texts.errors.NETWORK)).length).toBeGreaterThan(0);

    mockServer.network.failing = false;
    await press(services.create);
    expect(await screen.findByText('Segundo intento')).toBeInTheDocument();
    expect(path()).toBe('/services');
  });

  it('creates a service and shows it in the catalog', async () => {
    const { path } = await openRoute('/services/new');
    await press(services.create);
    expect((await screen.findAllByText(texts.validation.required)).length).toBeGreaterThan(0);

    await write(services.name, 'Mascarilla negra');
    await write(services.description, 'Limpieza profunda.');
    await write(services.price, '20000');
    await press('30 min');
    await press(services.create);

    expect(await screen.findByText('Mascarilla negra')).toBeInTheDocument();
    expect(path()).toBe('/services');
    expect(screen.getByText(/20\.000/)).toBeInTheDocument();
  });

  it('a service with appointments is deactivated instead of deleted', async () => {
    await openRoute('/services');
    await press(`${common.edit} Corte clásico`);
    await press(services.remove);
    await press(services.removeConfirm);
    expect(await screen.findByText(services.deactivated)).toBeInTheDocument();
    expect(await screen.findByText(services.inactive)).toBeInTheDocument();
    expect(screen.getByText('Corte clásico')).toBeInTheDocument();
  });
});

it('if the network fails on clients, it warns and recovers on retry', async () => {
  mockServer.network.failing = true;
  await openRoute('/clients');
  await screen.findByText(texts.errors.NETWORK, {}, { timeout: 4000 });

  mockServer.network.failing = false;
  await press(common.retry);
  expect(await findControl(/^Andrés Molina/)).toBeInTheDocument();
});

const failed = () =>
  queryClient.getQueryCache().findAll({ predicate: ({ state }) => state.status === 'error' });

it('if refreshing fails it keeps the data, warns once and recovers on retry', async () => {
  vi.useFakeTimers({ shouldAdvanceTime: true });
  await openRoute('/dashboard');
  await screen.findByText(dashboard.chart.DAY);

  mockServer.network.failing = true;
  void queryClient.refetchQueries({ type: 'active' });
  expect(await screen.findAllByText(common.refreshError)).toHaveLength(1);
  expect(screen.getByText(dashboard.chart.DAY)).toBeInTheDocument();

  // Long enough to read it and reach the button.
  await act(() => vi.advanceTimersByTimeAsync(6000));
  expect(screen.getByRole('button', { name: common.retry })).toBeInTheDocument();

  mockServer.network.failing = false;
  await press(common.retry);
  await waitFor(() => expect(screen.queryByText(common.refreshError)).not.toBeInTheDocument());
  await waitFor(() => expect(queryClient.isFetching() + failed().length).toBe(0));
});
