import { Can, useSession } from '@/auth';
import { routes } from '@/shared/navigation/routes';
import { texts } from '@/shared/texts/es';
import { ActionBar } from '@/shared/ui/ActionBar';
import { AppButton } from '@/shared/ui/AppButton';
import { AppText } from '@/shared/ui/AppText';
import { EmptyState } from '@/shared/ui/EmptyState';
import { ErrorState } from '@/shared/ui/ErrorState';
import { FadeInView } from '@/shared/ui/FadeInView';
import { CalendarIcon, CalendarPlusIcon, PendingIcon, ServicesIcon } from '@/shared/ui/icons';
import { PaginatedList } from '@/shared/ui/PaginatedList';
import { QueryState } from '@/shared/ui/QueryState';
import { Screen } from '@/shared/ui/Screen';
import { CardsSkeleton } from '@/shared/ui/Skeletons';

import { useAppointments } from '../application/queries';
import { AppointmentCard } from './AppointmentCard';
import { NextAppointmentCard } from './NextAppointmentCard';

const { home: t, book } = texts.appointments;

export function HomeScreen() {
  const name = useSession(({ user }) => user?.name.split(' ')[0] ?? '');
  const upcoming = useAppointments({ view: 'UPCOMING', order: 'asc' });
  const history = useAppointments({ view: 'HISTORY', order: 'desc' });

  const refresh = () => Promise.all([upcoming.refetch(), history.refetch()]);
  const failsAlways = upcoming.isError && history.isError && !upcoming.data && !history.data;
  const empty = upcoming.data?.total === 0 && history.data?.total === 0;

  return (
    <Screen title={t.greeting(name)}>
      {empty ? (
        <div className="flex grow flex-col justify-center">
          <EmptyState
            icons={[ServicesIcon, CalendarIcon, PendingIcon]}
            title={t.emptyTitle}
            detail={t.emptyDetail}
          />
        </div>
      ) : failsAlways ? (
        <div className="flex grow flex-col justify-center">
          <ErrorState
            error={upcoming.error}
            retrying={upcoming.isFetching}
            onRetry={() => void refresh()}
          />
        </div>
      ) : (
        <PaginatedList
          query={history}
          keyExtractor={({ id }) => id}
          draw={(appointment) => <AppointmentCard appointment={appointment} />}
          empty={<AppText className="text-muted">{t.noHistory}</AppText>}
          header={
            <>
              <QueryState
                query={upcoming}
                skeleton={<CardsSkeleton count={1} height="h-64" />}
                isEmpty={({ items }) => items.length === 0}
                empty={<AppText className="text-muted">{t.noUpcoming}</AppText>}
              >
                {({ items: [next, ...others] }) => (
                  <>
                    {next && (
                      <FadeInView>
                        <NextAppointmentCard appointment={next} />
                      </FadeInView>
                    )}
                    {others.length > 0 && (
                      <>
                        <AppText variant="section" className="mt-4">
                          {t.upcoming}
                        </AppText>
                        <ul className="flex flex-col gap-3">
                          {others.map((appointment, index) => (
                            <li key={appointment.id}>
                              <FadeInView index={index + 1}>
                                <AppointmentCard appointment={appointment} />
                              </FadeInView>
                            </li>
                          ))}
                        </ul>
                      </>
                    )}
                  </>
                )}
              </QueryState>
              <AppText variant="section" className="mt-4">
                {t.history}
              </AppText>
            </>
          }
        />
      )}
      <Can permission="appointments.own.create">
        <ActionBar>
          <AppButton text={book} icon={CalendarPlusIcon} to={routes.book()} />
        </ActionBar>
      </Can>
    </Screen>
  );
}
