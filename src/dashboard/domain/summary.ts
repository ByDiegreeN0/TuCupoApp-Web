import type { DayKey } from '@/shared/utils/dates';

export type Grouping = 'HOUR' | 'DAY' | 'MONTH';

export interface StatusCounts {
  completed: number;
  pending: number;
  canceled: number;
}

export interface Totals extends StatusCounts {
  /** Every appointment in the period, whatever its status. */
  booked: number;
}

export interface SeriesPoint extends StatusCounts {
  /** Hour (0-23), day of the month (1-31) or month (1-12), depending on the grouping. */
  position: number;
}

export interface AppointmentsSummary {
  totals: Totals;
  series: SeriesPoint[];
}

export interface SummaryQuery {
  from: string;
  to: string;
  grouping: Grouping;
}

export interface DashboardRepository {
  get(query: SummaryQuery): Promise<AppointmentsSummary>;
}

export type PeriodType = 'DAY' | 'MONTH' | 'YEAR';

export interface Period {
  type: PeriodType;
  /** Any day that falls within the period. */
  anchor: DayKey;
}
