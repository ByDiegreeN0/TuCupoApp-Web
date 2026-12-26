import { texts } from '@/shared/texts/es';
import { AppButton } from '@/shared/ui/AppButton';
import { AppDialog } from '@/shared/ui/AppDialog';
import { CanceledIcon, CompletedIcon } from '@/shared/ui/icons';
import { useNotices } from '@/shared/ui/useNotices';

import { useCompleteAppointment } from '../application/mutations';

const { statusDialog: t } = texts.appointments;

interface Props {
  appointmentId: string;
  isOpen: boolean;
  onClose: () => void;
  /** Canceling has its own confirmation. */
  onCancelAppointment: () => void;
}

/** Statuses a pending appointment can move to. */
export function StatusDialog({ appointmentId, isOpen, onClose, onCancelAppointment }: Props) {
  const notices = useNotices();
  const { mutate, isPending } = useCompleteAppointment(appointmentId);

  const complete = () =>
    mutate(undefined, {
      onSuccess: () => notices.success(t.done),
      onError: notices.error,
      onSettled: onClose,
    });

  return (
    <AppDialog isOpen={isOpen} onClose={onClose} title={t.title} detail={t.detail}>
      <div className="flex flex-col gap-2">
        <AppButton text={t.complete} icon={CompletedIcon} loading={isPending} onPress={complete} />
        <AppButton
          text={t.cancel}
          icon={CanceledIcon}
          variant="danger-soft"
          disabled={isPending}
          onPress={onCancelAppointment}
        />
        <AppButton
          text={texts.common.goBack}
          variant="ghost"
          disabled={isPending}
          onPress={onClose}
        />
      </div>
    </AppDialog>
  );
}
