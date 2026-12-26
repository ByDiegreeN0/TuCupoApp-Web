import { routes } from '@/shared/navigation/routes';
import { texts } from '@/shared/texts/es';
import { AppLink } from '@/shared/ui/AppLink';
import { AppText } from '@/shared/ui/AppText';
import { CARD_LINK } from '@/shared/ui/cardLink';
import { formatRelativeDay, formatTime, toDayKey } from '@/shared/utils/dates';

import type { AppointmentWithDetails } from '../domain/appointment';
import { BigTime } from './BigTime';
import { StatusLabel } from './StatusLabel';

interface Props {
  appointment: AppointmentWithDetails;
  /** Administration needs to know whose appointment it is; the client already knows. */
  showClient?: boolean;
  /** Within a single day the date is redundant. */
  hideDay?: boolean;
}

/** Appointment in a list. Opens the detail. */
export function AppointmentCard({ appointment, showClient = false, hideDay = false }: Props) {
  const { id, start, service, client, status } = appointment;
  const day = formatRelativeDay(toDayKey(start), new Date());
  const title = showClient ? client.name : service.name;
  const details = [showClient && service.name, !hideDay && day].filter(Boolean);

  return (
    <AppLink
      to={routes.appointment(id)}
      aria-label={[title, ...details, formatTime(start), texts.appointments.statuses[status]].join(
        ', ',
      )}
      className={CARD_LINK}
    >
      <div className="w-24 shrink-0">
        <BigTime
          start={start}
          size="list"
          className={status === 'CANCELED' ? 'text-muted line-through' : undefined}
        />
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <AppText variant="title" className="truncate">
          {title}
        </AppText>
        {details.map((detail) => (
          <AppText key={String(detail)} variant="detail" className="truncate">
            {detail}
          </AppText>
        ))}
        <StatusLabel status={status} />
      </div>
    </AppLink>
  );
}
