import { routes } from '@/shared/navigation/routes';
import { texts } from '@/shared/texts/es';
import { AppLink } from '@/shared/ui/AppLink';
import { AppText } from '@/shared/ui/AppText';
import { formatDuration, formatRelativeDay, formatTime, toDayKey } from '@/shared/utils/dates';

import type { AppointmentWithDetails } from '../domain/appointment';
import { BigTime } from './BigTime';

/** The client's next appointment: the first thing people look for when opening the app. */
export function NextAppointmentCard({ appointment }: { appointment: AppointmentWithDetails }) {
  const { id, start, service, duration } = appointment;
  const day = formatRelativeDay(toDayKey(start), new Date());
  const { next } = texts.appointments.home;

  return (
    <AppLink
      to={routes.appointment(id)}
      aria-label={[next, service.name, day, formatTime(start)].join(', ')}
      className="block rounded-4xl bg-accent p-6 transition-opacity duration-200 outline-none hover:opacity-95 focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-background active:opacity-90"
    >
      <AppText className="font-medium text-accent-foreground">{next}</AppText>
      <AppText variant="figure" className="mt-3 text-accent-foreground">
        {day}
      </AppText>
      <BigTime start={start} size="detail" className="text-accent-foreground" />
      <AppText variant="title" className="mt-2 text-lg text-accent-foreground">
        {service.name}
      </AppText>
      <AppText className="text-accent-foreground">{formatDuration(duration)}</AppText>
    </AppLink>
  );
}
