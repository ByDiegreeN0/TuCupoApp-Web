import { useForm } from 'react-hook-form';

import { texts } from '@/shared/texts/es';
import { AppButton } from '@/shared/ui/AppButton';
import { AppDialog } from '@/shared/ui/AppDialog';
import { FormTextField } from '@/shared/ui/FormTextField';
import { useNotices } from '@/shared/ui/useNotices';

import { useCancelAppointment } from '../application/mutations';

const { cancellation: t } = texts.appointments;

interface Props {
  appointmentId: string;
  isOpen: boolean;
  onClose: () => void;
}

/** Canceling cannot be undone: it always asks for confirmation. */
export function CancelDialog({ appointmentId, isOpen, onClose }: Props) {
  const notices = useNotices();
  const { mutate, isPending } = useCancelAppointment(appointmentId);
  const { control, handleSubmit } = useForm({ defaultValues: { reason: '' } });

  const cancel = handleSubmit(({ reason }) => {
    if (isPending) return;
    mutate(reason, {
      onSuccess: () => {
        notices.success(t.done);
        onClose();
      },
      // The window stays open: a network failure does not erase the reason.
      onError: notices.error,
    });
  });

  return (
    <AppDialog isOpen={isOpen} onClose={onClose} title={t.title} detail={t.detail}>
      {/* Without a form: the Enter key alone must not cancel an appointment. */}
      <FormTextField
        control={control}
        name="reason"
        label={t.reason}
        maxLength={200}
        enterKeyHint="done"
      />
      <div className="flex flex-col gap-2">
        <AppButton
          text={t.confirm}
          variant="danger-soft"
          loading={isPending}
          onPress={() => void cancel()}
        />
        <AppButton text={t.keep} variant="ghost" disabled={isPending} onPress={onClose} />
      </div>
    </AppDialog>
  );
}
