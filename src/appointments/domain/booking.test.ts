import { bookingReducer, startBooking, type BookingAction, type Booking } from './booking';

const apply = (booking: Booking, ...actions: BookingAction[]) =>
  actions.reduce(bookingReducer, booking);

const DAY = '2026-12-28';
const TIME = '2026-12-28T15:00:00.000Z';

const inSummary = () =>
  apply(
    startBooking(),
    { type: 'SERVICE', serviceId: 's1' },
    { type: 'DAY', day: DAY },
    { type: 'TIME', start: TIME },
    { type: 'DESCRIPTION', description: '  degradado bajo ' },
  );

it('starts with the service, or with the day if one is already chosen', () => {
  expect(startBooking().step).toBe('service');
  expect(startBooking('s1')).toMatchObject({ step: 'day', serviceId: 's1' });
});

it('each choice moves to the next step until the summary', () => {
  expect(inSummary()).toMatchObject({
    step: 'summary',
    serviceId: 's1',
    day: DAY,
    start: TIME,
    description: 'degradado bajo',
  });
});

it('going back keeps the choices and stops at the first step', () => {
  const back = apply(inSummary(), { type: 'BACK' }, { type: 'BACK' });
  expect(back).toMatchObject({ step: 'time', start: TIME });
  expect(apply(startBooking(), { type: 'BACK' }).step).toBe('service');
});

it('changing the day or the service discards the time, because it may not be free', () => {
  expect(apply(inSummary(), { type: 'DAY', day: '2026-12-29' }).start).toBeUndefined();
  expect(apply(inSummary(), { type: 'SERVICE', serviceId: 's2' }).start).toBeUndefined();
});

it('choosing the same again keeps the time', () => {
  expect(apply(inSummary(), { type: 'DAY', day: DAY }).start).toBe(TIME);
});

it('if the service is no longer offered, it goes back to choosing one without losing the rest', () => {
  const booking = apply(inSummary(), { type: 'SERVICE_GONE' });
  expect(booking).toMatchObject({ step: 'service', day: DAY, description: 'degradado bajo' });
  expect(booking.serviceId).toBeUndefined();
  expect(booking.start).toBeUndefined();
});

it('if someone takes the time, it goes back to choosing a time without losing the rest', () => {
  const booking = apply(inSummary(), { type: 'TIME_TAKEN' });
  expect(booking).toMatchObject({ step: 'time', day: DAY, description: 'degradado bajo' });
  expect(booking.start).toBeUndefined();
});
