export const APPOINTMENT_STATUSES = ['PENDING', 'COMPLETED', 'CANCELED'] as const;
export type AppointmentStatus = (typeof APPOINTMENT_STATUSES)[number];

export type AppointmentAction = 'CREATED' | 'EDITED' | 'COMPLETED' | 'CANCELED';

export interface AppointmentChange {
  date: string;
  action: AppointmentAction;
  /** Name of whoever made the change. */
  author: string;
  detail: string | null;
}

export interface Appointment {
  id: string;
  clientId: string;
  serviceId: string;
  /** ISO 8601 instant in UTC. */
  start: string;
  /** Minutes. */
  duration: number;
  /** COP at booking time: it does not change if the service price changes later. */
  price: number;
  status: AppointmentStatus;
  description: string;
  cancellationReason: string | null;
  createdAt: string;
  updatedAt: string;
  history: AppointmentChange[];
}

export interface ClientSummary {
  id: string;
  name: string;
  phone: string;
  photo: string | null;
}

export interface ServiceSummary {
  id: string;
  name: string;
  image: string | null;
}

/** What the backend returns: the appointment with the minimum data needed to show it. */
export interface AppointmentWithDetails extends Appointment {
  client: ClientSummary;
  service: ServiceSummary;
}
