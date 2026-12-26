import { useForm } from 'react-hook-form';
import { useSearchParams } from 'react-router';

import { ServicePicker, useService } from '@/services';
import { AppError, errorCodeOf } from '@/shared/domain/errors';
import { texts } from '@/shared/texts/es';
import { ActionBar } from '@/shared/ui/ActionBar';
import { AppButton } from '@/shared/ui/AppButton';
import { ErrorState } from '@/shared/ui/ErrorState';
import { Form } from '@/shared/ui/Form';
import { FormTextField } from '@/shared/ui/FormTextField';
import { ProgressBar } from '@/shared/ui/ProgressBar';
import { QueryState } from '@/shared/ui/QueryState';
import { Screen } from '@/shared/ui/Screen';
import { CardsSkeleton } from '@/shared/ui/Skeletons';
import { useNotices } from '@/shared/ui/useNotices';
import { useStepBack } from '@/shared/ui/useStepBack';

import { useBookAppointment } from '../application/mutations';
import { useBooking } from '../application/useBooking';
import { isServiceGone, STEPS } from '../domain/booking';
import { BookingSuccess } from './BookingSuccess';
import { BookingSummary } from './BookingSummary';
import { DayPicker } from './DayPicker';
import { TimePicker } from './TimePicker';

const { booking: t } = texts.appointments;

export function BookScreen() {
  const notices = useNotices();
  const [search] = useSearchParams();
  const [booking, dispatch] = useBooking(search.get('serviceId') ?? undefined);
  const book = useBookAppointment();
  const service = useService(booking.serviceId ?? '');
  const { control, handleSubmit } = useForm({ defaultValues: { description: '' } });

  const { step } = booking;
  const stepNumber = STEPS.indexOf(step) + 1;
  const isFirst = step === 'service';
  const previousStep = () => dispatch({ type: 'BACK' });
  useStepBack(isFirst || book.isSuccess ? null : previousStep);

  function confirm() {
    const { serviceId: chosen, start, description } = booking;
    if (!chosen || !start || book.isPending) return;
    book.mutate(
      { serviceId: chosen, start, description },
      {
        onError: (error) => {
          notices.error(error);
          const code = errorCodeOf(error);
          if (code === 'SCHEDULE_CONFLICT' || code === 'PAST_DATE') {
            dispatch({ type: 'TIME_TAKEN' });
          } else if (isServiceGone(code)) {
            dispatch({ type: 'SERVICE_GONE' });
          }
        },
      },
    );
  }

  if (book.data) return <BookingSuccess appointment={book.data} />;

  const back = isFirst || previousStep;
  const serviceGone = (
    <ErrorState
      title={t.serviceGoneTitle}
      error={new AppError('SERVICE_INACTIVE')}
      actionText={t.chooseService}
      onRetry={() => dispatch({ type: 'SERVICE_GONE' })}
    />
  );
  // A link, or a list loaded a while ago, may lead to a service that is no longer offered.
  if (!isFirst && (service.data?.active === false || isServiceGone(errorCodeOf(service.error)))) {
    return (
      <Screen title={t.service} back={back}>
        {serviceGone}
      </Screen>
    );
  }

  const progress = t.step(stepNumber, STEPS.length);
  const submit = {
    description: () =>
      void handleSubmit(({ description }) => dispatch({ type: 'DESCRIPTION', description }))(),
    summary: confirm,
  };

  return (
    <Screen title={t[step]} detail={progress} back={back}>
      <div className="page">
        <ProgressBar value={stepNumber / STEPS.length} label={progress} />
      </div>
      <Form
        key={step}
        onSubmit={step === 'description' || step === 'summary' ? submit[step] : undefined}
        bar={
          (step === 'description' && (
            <ActionBar atEdge>
              <AppButton text={t.continue} submit />
            </ActionBar>
          )) ||
          (step === 'summary' && (
            <ActionBar atEdge>
              <AppButton text={t.confirm} submit loading={book.isPending} />
            </ActionBar>
          ))
        }
      >
        <div className="animate-step">
          {step === 'service' && (
            <ServicePicker
              value={booking.serviceId}
              onSelect={(selected) => dispatch({ type: 'SERVICE', serviceId: selected })}
            />
          )}
          {step === 'day' && (
            <DayPicker value={booking.day} onSelect={(day) => dispatch({ type: 'DAY', day })} />
          )}
          {step === 'time' && (
            <TimePicker
              day={booking.day}
              serviceId={booking.serviceId}
              value={booking.start}
              onSelect={(start) => dispatch({ type: 'TIME', start })}
              serviceGone={serviceGone}
              emptyAction={
                <AppButton text={t.changeDay} variant="secondary" onPress={previousStep} />
              }
            />
          )}
          {step === 'description' && (
            <FormTextField
              control={control}
              name="description"
              label={t.descriptionLabel}
              placeholder={t.descriptionPlaceholder}
              maxLength={300}
              multiline
            />
          )}
          {step === 'summary' && <Summary {...booking} />}
        </div>
      </Form>
    </Screen>
  );
}

function Summary({
  serviceId = '',
  start = '',
  description,
}: {
  serviceId?: string;
  start?: string;
  description: string;
}) {
  return (
    <QueryState query={useService(serviceId)} skeleton={<CardsSkeleton count={1} height="h-96" />}>
      {(service) => <BookingSummary service={service} start={start} description={description} />}
    </QueryState>
  );
}
