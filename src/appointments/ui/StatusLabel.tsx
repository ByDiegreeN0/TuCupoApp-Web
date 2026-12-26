import type { LucideIcon } from 'lucide-react';

import { texts } from '@/shared/texts/es';
import { AppText } from '@/shared/ui/AppText';
import { Icon, TONES } from '@/shared/ui/Icon';
import { CanceledIcon, CompletedIcon, PendingIcon } from '@/shared/ui/icons';

import type { AppointmentStatus } from '../domain/appointment';

/** Each status is told apart by icon and text, besides color. */
export const STATUS_LOOK: Record<
  AppointmentStatus,
  { icon: LucideIcon; tone: 'warning' | 'success' | 'muted' }
> = {
  PENDING: { icon: PendingIcon, tone: 'warning' },
  COMPLETED: { icon: CompletedIcon, tone: 'success' },
  CANCELED: { icon: CanceledIcon, tone: 'muted' },
};

export function StatusLabel({ status }: { status: AppointmentStatus }) {
  const { icon, tone } = STATUS_LOOK[status];
  return (
    // The key makes the status change enter with a smooth transition.
    <span key={status} className="flex animate-fade items-center gap-1.5">
      <Icon icon={icon} tone={tone} size={16} />
      <AppText as="span" className={`text-sm font-medium ${TONES[tone]}`}>
        {texts.appointments.statuses[status]}
      </AppText>
    </span>
  );
}
