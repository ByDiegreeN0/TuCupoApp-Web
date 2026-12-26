import { useReducer, type ReactNode } from 'react';
import { useForm } from 'react-hook-form';
import { useParams } from 'react-router';

import { useServices, type Service } from '@/services';
import { AppError } from '@/shared/domain/errors';
import { texts } from '@/shared/texts/es';
import { ActionBar } from '@/shared/ui/ActionBar';
import { AppButton } from '@/shared/ui/AppButton';
import { AppText } from '@/shared/ui/AppText';
import { ErrorState } from '@/shared/ui/ErrorState';
import { Form } from '@/shared/ui/Form';
import { FormTextField } from '@/shared/ui/FormTextField';
import { OptionRow } from '@/shared/ui/OptionRow';
import { QueryState } from '@/shared/ui/QueryState';
import { Screen } from '@/shared/ui/Screen';
import { DetailSkeleton } from '@/shared/ui/Skeletons';
import { useGoBack } from '@/shared/ui/useGoBack';
import { useNotices } from '@/shared/ui/useNotices';
import { formatTime, toDayKey } from '@/shared/utils/dates';

import { useEditAppointment } from '../application/mutations';
import { useAppointment } from '../application/queries';
import type { AppointmentWithDetails } from '../domain/appointment';
import { bookingReducer } from '../domain/booking';
import { canBeModified } from '../domain/rules';
import { DayPicker } from './DayPicker';
import { TimePicker } from './TimePicker';

const { editing: t, booking: r } = texts.appointments;

export function EditAppointmentScreen() {
  const { id = '' } = useParams();
  const goBack = useGoBack();
  return (
    <Screen title={t.title} back>
      <QueryState query={useAppointment(id)} skeleton={<DetailSkeleton />}>
        {(appointment) =>
          canBeModified(appointment) ? (
            <AppointmentForm key={appointment.id} appointment={appointment} />
          ) : (
            <ErrorState
              title={t.closed}
              error={new AppError('APPOINTMENT_NOT_PENDING')}
              actionText={texts.common.goBack}
              onRetry={goBack}
            />
          )
        }
      </QueryState>
    </Screen>
  );
}

function AppointmentForm({ appointment }: { appointment: AppointmentWithDetails }) {
  const notices = useNotices();
  const goBack = useGoBack();
  const { mutate, isPending } = useEditAppointment(appointment.id);
  const { control, handleSubmit } = useForm({
    defaultValues: { description: appointment.description },
  });
  // Same rules as when booking: another service or day requires choosing the time again.
  const [{ serviceId, day, start }, dispatch] = useReducer(bookingReducer, {
    step: 'summary',
    serviceId: appointment.serviceId,
    day: toDayKey(appointment.start),
    start: appointment.start,
    description: appointment.description,
  });

  const save = handleSubmit(({ description }) => {
    if (isPending || !start) return;
    mutate(
      { serviceId, start, description },
      {
        onSuccess: () => {
          notices.success(t.done);
          goBack();
        },
        onError: notices.error,
      },
    );
  });

  return (
    <Form
      onSubmit={() => void save()}
      bar={
        <ActionBar atEdge>
          <AppButton text={texts.common.save} submit loading={isPending} disabled={!start} />
        </ActionBar>
      }
    >
      <Section title={t.service}>
        <QueryState query={useServices()} skeleton={<div className="h-12" />}>
          {(services) => (
            <OptionRow
              label={t.service}
              atEdge
              options={serviceOptions(appointment, services)}
              value={serviceId ?? ''}
              onChange={(selected) => dispatch({ type: 'SERVICE', serviceId: selected })}
            />
          )}
        </QueryState>
        {serviceId !== appointment.serviceId && <AppText variant="detail">{t.priceNotice}</AppText>}
      </Section>
      <Section title={t.day}>
        <DayPicker value={day} onSelect={(selected) => dispatch({ type: 'DAY', day: selected })} />
      </Section>
      <Section title={t.time}>
        {start === appointment.start && (
          <AppText className="text-muted">{t.currentTime(formatTime(start))}</AppText>
        )}
        <TimePicker
          day={day}
          serviceId={serviceId}
          excludeAppointmentId={appointment.id}
          value={start}
          onSelect={(selected) => dispatch({ type: 'TIME', start: selected })}
        />
      </Section>
      <FormTextField
        control={control}
        name="description"
        label={r.descriptionLabel}
        maxLength={300}
        multiline
      />
    </Form>
  );
}

/** The appointment's service goes first, so it is seen right away, and is listed even if inactive. */
function serviceOptions({ service }: AppointmentWithDetails, activeServices: Service[]) {
  const others = activeServices.filter(({ id }) => id !== service.id);
  return [service, ...others].map(({ id, name }) => ({ value: id, text: name }));
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex min-w-0 flex-col gap-3">
      <AppText variant="section">{title}</AppText>
      {children}
    </section>
  );
}
