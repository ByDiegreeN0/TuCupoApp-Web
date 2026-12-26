export interface Client {
  id: string;
  name: string;
  email: string;
  phone: string;
  photo: string | null;
  /** "YYYY-MM-DD" day. */
  birthDate: string | null;
  /** Internal business notes: the client never sees them. */
  notes: string;
  registeredAt: string;
}

export interface ClientDetails extends Client {
  /** Completed appointments. */
  totalVisits: number;
  /** Instant of the last completed appointment. */
  lastVisit: string | null;
}
