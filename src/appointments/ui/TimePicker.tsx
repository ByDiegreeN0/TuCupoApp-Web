import type { ReactNode } from 'react';

import { errorCodeOf } from '@/shared/domain/errors';
import { texts } from '@/shared/texts/es';
import { AppText } from '@/shared/ui/AppText';
import { EmptyState } from '@/shared/ui/EmptyState';
import { FadeInView } from '@/shared/ui/FadeInView';
import { PendingIcon } from '@/shared/ui/icons';
import { OptionPill } from '@/shared/ui/OptionRow';
import { QueryState } from '@/shared/ui/QueryState';
import { CardsSkeleton } from '@/shared/ui/Skeletons';
import { formatTime, minutesOfDay } from '@/shared/utils/dates';

import { useAvailability } from '../application/queries';
import type { AvailabilityQuery } from '../domain/AppointmentRepository';
import { isServiceGone } from '../domain/booking';

const { booking: t } = texts.appointments;
const NOON = 12 * 60;

interface Props extends Partial<AvailabilityQuery> {
  value?: string;
  onSelect: (start: string) => void;
  /** What to offer when that day has no times left. */
  emptyAction?: ReactNode;
  /** What to show if the service stopped being offered. */
  serviceGone?: ReactNode;
}

/** Free times of the day, split into morning and afternoon. */
export function TimePicker({ value, onSelect, emptyAction, serviceGone, ...query }: Props) {
  const availability = useAvailability(query);
  if (serviceGone && isServiceGone(errorCodeOf(availability.error))) return serviceGone;
  return (
    <QueryState
      query={availability}
      skeleton={<CardsSkeleton count={3} height="h-14" />}
      isEmpty={(times) => times.length === 0}
      empty={
        <EmptyState
          icons={[PendingIcon]}
          title={t.noTimesTitle}
          detail={t.noTimesDetail}
          action={emptyAction}
        />
      }
    >
      {(times) => {
        const groups = [
          { title: t.morning, times: times.filter((time) => minutesOfDay(time) < NOON) },
          { title: t.afternoon, times: times.filter((time) => minutesOfDay(time) >= NOON) },
        ];
        return (
          <div className="flex flex-col gap-5">
            {groups.map(
              (group, index) =>
                group.times.length > 0 && (
                  <FadeInView key={group.title} index={index}>
                    <AppText variant="title" className="pb-3">
                      {group.title}
                    </AppText>
                    <div className="flex flex-wrap gap-2" role="group" aria-label={group.title}>
                      {group.times.map((time) => (
                        <OptionPill
                          key={time}
                          text={formatTime(time)}
                          selected={time === value}
                          onPress={() => onSelect(time)}
                        />
                      ))}
                    </div>
                  </FadeInView>
                ),
            )}
          </div>
        );
      }}
    </QueryState>
  );
}
