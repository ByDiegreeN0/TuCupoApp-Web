import { useReducer } from 'react';

import { bookingReducer, startBooking } from '../domain/booking';

/** State of the booking wizard. It can start with a service already chosen. */
export function useBooking(serviceId?: string) {
  return useReducer(bookingReducer, serviceId, startBooking);
}
