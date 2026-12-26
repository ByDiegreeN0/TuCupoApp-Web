import { texts } from '@/shared/texts/es';
import { AppText } from '@/shared/ui/AppText';
import { formatRelativeDay, formatTime, toDayKey } from '@/shared/utils/dates';

import type { AppointmentChange } from '../domain/appointment';

const { actions, detail: t } = texts.appointments;

/** Changes to the appointment, from newest to oldest. */
export function AppointmentHistory({ changes }: { changes: AppointmentChange[] }) {
  const recent = [...changes].reverse();
  return (
    <ol>
      {recent.map(({ date, action, author, detail }, index) => (
        <li key={`${date}-${action}`} className="flex gap-4">
          <div className="flex flex-col items-center pt-2" aria-hidden>
            <div
              className={`size-2.5 shrink-0 rounded-full ${
                index === 0 ? 'bg-accent' : 'bg-field-border'
              }`}
            />
            {index < recent.length - 1 && <div className="w-px flex-1 bg-separator" />}
          </div>
          <div className="min-w-0 flex-1 pb-5">
            <AppText variant="title">{actions[action]}</AppText>
            {detail && <AppText>{detail}</AppText>}
            <AppText variant="detail">
              <time dateTime={date}>
                {formatRelativeDay(toDayKey(date), new Date())}, {formatTime(date)}
              </time>
            </AppText>
            <AppText variant="detail">{t.by(author)}</AppText>
          </div>
        </li>
      ))}
    </ol>
  );
}
