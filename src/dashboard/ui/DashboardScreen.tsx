import { lazy, Suspense, useMemo, useState } from 'react';

import { AppointmentCard, useAppointments } from '@/appointments';
import { texts } from '@/shared/texts/es';
import { AppCard } from '@/shared/ui/AppCard';
import { AppText } from '@/shared/ui/AppText';
import { EmptyState } from '@/shared/ui/EmptyState';
import { ErrorState } from '@/shared/ui/ErrorState';
import { FadeInView } from '@/shared/ui/FadeInView';
import { CalendarIcon } from '@/shared/ui/icons';
import { PaginatedList } from '@/shared/ui/PaginatedList';
import { QueryState } from '@/shared/ui/QueryState';
import { Screen } from '@/shared/ui/Screen';
import { Bone } from '@/shared/ui/Skeletons';
import { useToday } from '@/shared/ui/useToday';

import { useSummary } from '../application/useSummary';
import { currentPeriod, followToday, periodQuery } from '../domain/period';
import type { Period } from '../domain/summary';
import { PeriodPicker } from './PeriodPicker';
import { PeriodTotals } from './PeriodTotals';

// The chart library is heavy and clients never see it: it is only downloaded here.
const AppointmentsChart = lazy(() =>
  import('./AppointmentsChart').then((module) => ({ default: module.AppointmentsChart })),
);

const t = texts.dashboard;

export function DashboardScreen() {
  const [period, setPeriod] = useState<Period>(() => currentPeriod('DAY', new Date()));
  const today = useToday();
  const [lastDay, setLastDay] = useState(today);
  if (today !== lastDay) {
    setLastDay(today);
    setPeriod(followToday(period, lastDay, today));
  }
  const query = useMemo(() => periodQuery(period), [period]);
  const { from, to } = query;
  const isDay = period.type === 'DAY';
  const summary = useSummary(query);
  // A day reads like a schedule, from first to last appointment; the rest, from newest to oldest.
  const appointments = useAppointments({ from, to, order: isDay ? 'asc' : 'desc' });
  const refresh = () => Promise.all([summary.refetch(), appointments.refetch()]);

  return (
    <Screen title={t.title}>
      <PeriodPicker period={period} onChange={setPeriod} />
      {summary.isError && !summary.data ? (
        <div className="flex grow flex-col justify-center">
          <ErrorState
            error={summary.error}
            retrying={summary.isFetching}
            onRetry={() => void refresh()}
          />
        </div>
      ) : (
        <PaginatedList
          query={appointments}
          keyExtractor={({ id }) => id}
          draw={(appointment) => (
            <AppointmentCard appointment={appointment} showClient hideDay={isDay} />
          )}
          empty={<EmptyState icons={[CalendarIcon]} title={t.emptyTitle} detail={t.emptyDetail} />}
          header={
            <>
              <QueryState query={summary} skeleton={<Bone className="h-120 w-full" />}>
                {({ totals, series }) => (
                  <FadeInView key={`${period.type}-${period.anchor}`}>
                    <AppCard className="gap-6">
                      <PeriodTotals totals={totals} />
                      {totals.booked > 0 && (
                        <Suspense fallback={<Bone className="h-60 w-full" />}>
                          <AppointmentsChart series={series} period={period} />
                        </Suspense>
                      )}
                    </AppCard>
                  </FadeInView>
                )}
              </QueryState>
              {appointments.data?.total !== 0 && (
                <AppText variant="section" className="mt-4">
                  {t.list}
                </AppText>
              )}
            </>
          }
        />
      )}
    </Screen>
  );
}
