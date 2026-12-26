/** Full client flows on the real app, with the mock server. */
import { act, screen } from '@testing-library/react';

import { findControl, openRoute, press, queryControls, write } from '@/shared/testing/app';
import { useSession } from '@/auth';
import { queryClient } from '@/shared/infrastructure/queryClient';
import { texts } from '@/shared/texts/es';
import { addDays, formatLongDay, toDayKey, weekday } from '@/shared/utils/dates';
import { TEST_ACCOUNTS, mockServer } from '@/mock-server';

const { booking, detail, cancellation, book, statuses } = texts.appointments;

/** A network failure is retried once on its own before warning. */
const DELAY = { timeout: 4000 };

beforeEach(async () => {
  mockServer.network.latency = [0, 0];
  await useSession.getState().signIn(TEST_ACCOUNTS.client);
});

afterEach(async () => {
  mockServer.network.failing = false;
  await act(async () => useSession.getState().signOut());
  queryClient.clear();
});

/** An open day two weeks from now. */
function targetDay() {
  const day = addDays(toDayKey(new Date()), 15);
  return weekday(day) === 0 ? addDays(day, 1) : day;
}

async function chooseDay() {
  await screen.findByText(booking.day);
  const day = targetDay();
  if (day.slice(0, 7) !== toDayKey(new Date()).slice(0, 7)) {
    await press(texts.appointments.calendar.nextMonth);
  }
  await press(formatLongDay(day));
}

/** From the day step to the summary. */
async function reachSummary(description: string) {
  await chooseDay();
  await screen.findByText(booking.time);
  await press(/^\d{1,2}:\d{2} [ap]\. m\.$/);
  await write(booking.descriptionLabel, description);
  await press(booking.continue);
  await screen.findByText(description);
}

/** From the day step to the confirmation. */
async function finishBooking(description: string) {
  await reachSummary(description);
  await press(booking.confirm);
  await screen.findByText(booking.successTitle);
}

it('after booking from the services tab, "go home" opens the home tab', async () => {
  const { path } = await openRoute('/services');
  await press(`${texts.services.book} Corte clásico`);
  await finishBooking('Desde servicios');
  await press(booking.goHome);
  await findControl(new RegExp(`^${texts.appointments.home.next}`));
  expect(path()).toBe('/home');
});

it('books an appointment step by step and sees it on the home screen', async () => {
  const { path } = await openRoute('/book');
  await press(/^Corte clásico/);
  await finishBooking('Prueba de punta a punta');
  await press(booking.viewAppointment);
  expect(await screen.findByText('Prueba de punta a punta')).toBeInTheDocument();
  expect(path()).toMatch(/^\/appointments\//);
});

describe('a service that is no longer offered', () => {
  const ID = 'servicio-4';

  async function setActive(active: boolean) {
    const { token } = await mockServer.auth.signIn(TEST_ACCOUNTS.admin);
    const { id: _, ...data } = await mockServer.services.get(token, ID);
    await mockServer.services.update(token, ID, { ...data, active });
  }

  afterEach(() => setActive(true));

  it('says so from the start and lets choose another one', async () => {
    await setActive(false);
    await openRoute(`/book?serviceId=${ID}`);
    expect(await screen.findByText(texts.errors.SERVICE_INACTIVE)).toBeInTheDocument();
    expect(queryControls(texts.appointments.calendar.nextMonth)).toHaveLength(0);
    await press(booking.chooseService);
    expect(await screen.findByText(booking.service)).toBeInTheDocument();
  });

  it('says so if it changes right before confirming', async () => {
    await openRoute(`/book?serviceId=${ID}`);
    await reachSummary('Último momento');
    await setActive(false);
    await press(booking.confirm);
    expect(await screen.findByText(booking.service)).toBeInTheDocument();
    expect(queryControls(booking.confirm)).toHaveLength(0);
  });

  it('says so if it changes before choosing the time', async () => {
    await openRoute(`/book?serviceId=${ID}`);
    await screen.findByText(booking.day);
    await setActive(false);
    await chooseDay();
    await press(booking.chooseService);
    expect(await screen.findByText(booking.service)).toBeInTheDocument();
  });
});

it('cancels an own appointment from the detail and cannot do it again', async () => {
  await openRoute('/home');
  await press(new RegExp(`^${texts.appointments.home.next}`));

  await screen.findByText(detail.title);
  expect(queryControls(detail.edit)).toHaveLength(0);
  await press(detail.cancel);
  await write(cancellation.reason, 'Viajo ese día');
  await press(cancellation.confirm);

  expect((await screen.findAllByText(statuses.CANCELED)).length).toBeGreaterThan(0);
  expect((await screen.findAllByText('Viajo ese día')).length).toBeGreaterThan(0);
  expect(queryControls(detail.cancel)).toHaveLength(0);
});

it('always has the booking button at hand on the home screen', async () => {
  const { path } = await openRoute('/home');
  await press(book);
  await screen.findByText(booking.service);
  expect(path()).toBe('/book');
});

it('if the network fails it shows a single notice and recovers on retry', async () => {
  mockServer.network.failing = true;
  await openRoute('/home');
  expect(await screen.findAllByText(texts.errors.NETWORK, {}, DELAY)).toHaveLength(1);
  expect(queryControls(book)).toHaveLength(1);

  mockServer.network.failing = false;
  await press(texts.common.retry);
  expect(await screen.findByText(texts.appointments.home.next, {}, DELAY)).toBeInTheDocument();
  expect(screen.queryByText(texts.errors.NETWORK)).not.toBeInTheDocument();
});

describe("the browser's back button", () => {
  it('goes back one step of the booking and only leaves from the first one', async () => {
    const app = await openRoute('/home');
    await press(book);
    await press(/^Corte clásico/);
    await screen.findByText(booking.day);
    await app.back();
    expect(await screen.findByText(booking.service)).toBeInTheDocument();
    expect(app.path()).toBe('/book');
    await app.back();
    expect(app.path()).toBe('/home');
  });

  it('after confirming, it does not open the finished booking again', async () => {
    const app = await openRoute('/home');
    await press(book);
    await press(/^Corte clásico/);
    await finishBooking('Sin repetir');
    await press(booking.viewAppointment);
    await screen.findByText(detail.title);
    await app.back();
    expect(app.path()).toBe('/home');
  });
});

it('if canceling fails, what was written stays there', async () => {
  await openRoute('/home');
  await press(new RegExp(`^${texts.appointments.home.next}`));
  await press(detail.cancel);
  await write(cancellation.reason, 'Me enfermé');
  mockServer.network.failing = true;
  await press(cancellation.confirm);
  expect(await screen.findByText(texts.errors.NETWORK)).toBeInTheDocument();
  expect(screen.getByLabelText(cancellation.reason)).toHaveValue('Me enfermé');
});
