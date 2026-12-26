import { routes } from '@/shared/navigation/routes';
import { texts } from '@/shared/texts/es';
import { AppButton } from '@/shared/ui/AppButton';
import { AppText } from '@/shared/ui/AppText';
import { Icon } from '@/shared/ui/Icon';
import { CheckIcon } from '@/shared/ui/icons';
import { PageTitle } from '@/shared/ui/PageTitle';
import { useFocusOnOpen } from '@/shared/ui/useFocusOnOpen';
import { formatRelativeDay, formatTime, toDayKey } from '@/shared/utils/dates';

import type { AppointmentWithDetails } from '../domain/appointment';

const { booking: t } = texts.appointments;

/** End of the booking: a ring in the business's color appears, then the check mark and finally the details. */
export function BookingSuccess({ appointment }: { appointment: AppointmentWithDetails }) {
  const heading = useFocusOnOpen(t.successTitle);
  const day = formatRelativeDay(toDayKey(appointment.start), new Date()).toLowerCase();
  const spoken = /^(hoy|mañana)/.test(day) ? day : `el ${day}`;
  const detail = t.successDetail(spoken, formatTime(appointment.start));
  return (
    <div className="flex min-h-dvh flex-col bg-background pt-[env(safe-area-inset-top)]">
      <PageTitle title={t.successTitle} />
      <div className="page flex grow flex-col items-center justify-center gap-2 py-8">
        <div
          className="mb-6 flex size-36 animate-zoom items-center justify-center rounded-full bg-accent"
          aria-hidden
        >
          <div className="flex size-28 items-center justify-center rounded-full bg-background">
            <div className="animate-zoom" style={{ animationDelay: '200ms' }}>
              <Icon icon={CheckIcon} tone="success" size={56} />
            </div>
          </div>
        </div>
        <div
          className="flex animate-enter flex-col items-center gap-2"
          style={{ animationDelay: '300ms', animationDuration: '300ms' }}
        >
          <AppText
            ref={heading}
            tabIndex={-1}
            variant="screen"
            className="text-center text-5xl"
            aria-describedby="booking-success"
          >
            {t.successTitle}
          </AppText>
          <AppText id="booking-success" className="text-center text-lg text-muted">
            {detail}
          </AppText>
        </div>
      </div>
      <div
        className="page flex animate-fade flex-col gap-2 pb-[calc(env(safe-area-inset-bottom)+1.25rem)] md:max-w-md"
        style={{ animationDelay: '600ms' }}
      >
        {/* They replace the finished wizard: going back must not open it again. */}
        <AppButton text={t.viewAppointment} to={routes.appointment(appointment.id)} replace />
        <AppButton text={t.goHome} variant="ghost" to={routes.home} replace />
      </div>
    </div>
  );
}
