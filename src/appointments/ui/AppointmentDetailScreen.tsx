import { useState } from 'react';
import { useParams } from 'react-router';

import { Can } from '@/auth';
import { routes } from '@/shared/navigation/routes';
import { texts } from '@/shared/texts/es';
import { ActionBar } from '@/shared/ui/ActionBar';
import { AppButton } from '@/shared/ui/AppButton';
import { AppCard } from '@/shared/ui/AppCard';
import { AppLink } from '@/shared/ui/AppLink';
import { AppText } from '@/shared/ui/AppText';
import { CARD_LINK } from '@/shared/ui/cardLink';
import { DataList, DataRow } from '@/shared/ui/DataRow';
import { FadeInView } from '@/shared/ui/FadeInView';
import { Icon } from '@/shared/ui/Icon';
import { EditIcon, ForwardIcon } from '@/shared/ui/icons';
import { PersonAvatar } from '@/shared/ui/PersonAvatar';
import { QueryState } from '@/shared/ui/QueryState';
import { Screen } from '@/shared/ui/Screen';
import { DetailSkeleton } from '@/shared/ui/Skeletons';
import { formatCOP } from '@/shared/utils/currency';
import { formatDuration, formatRelativeDay, toDayKey } from '@/shared/utils/dates';

import { useAppointment } from '../application/queries';
import type { AppointmentWithDetails } from '../domain/appointment';
import { canBeModified } from '../domain/rules';
import { AppointmentHistory } from './AppointmentHistory';
import { BigTime } from './BigTime';
import { CancelDialog } from './CancelDialog';
import { StatusDialog } from './StatusDialog';
import { StatusLabel } from './StatusLabel';

const { detail: t } = texts.appointments;

/** The same screen serves administration and the client: each block is shown by permission. */
export function AppointmentDetailScreen() {
  const { id = '' } = useParams();
  return (
    <Screen title={t.title} back>
      <QueryState query={useAppointment(id)} skeleton={<DetailSkeleton />}>
        {(appointment) => (
          <>
            <ContentBlock appointment={appointment} />
            {canBeModified(appointment) && <Actions appointmentId={appointment.id} />}
          </>
        )}
      </QueryState>
    </Screen>
  );
}

function ContentBlock({ appointment }: { appointment: AppointmentWithDetails }) {
  const { start, status, service, duration, price, description, cancellationReason } = appointment;
  return (
    <div className="page flex flex-col gap-3 pt-5 pb-10">
      <FadeInView>
        <StatusLabel status={status} />
        <AppText variant="figure" className="mt-2">
          {formatRelativeDay(toDayKey(start), new Date())}
        </AppText>
        <BigTime start={start} size="detail" />
      </FadeInView>
      <Can permission="appointments.read">
        <FadeInView index={1}>
          <ClientLink {...appointment.client} />
        </FadeInView>
      </Can>
      <FadeInView index={2}>
        <AppCard className="py-2">
          <DataList>
            <DataRow label={t.service} value={service.name} />
            <DataRow label={t.duration} value={formatDuration(duration)} />
            <DataRow label={t.price} value={formatCOP(price)} />
            <DataRow label={t.description} value={description || t.noDescription} />
            {status === 'CANCELED' && (
              <DataRow label={t.reason} value={cancellationReason ?? t.noReason} />
            )}
          </DataList>
        </AppCard>
      </FadeInView>
      <FadeInView index={3}>
        <AppText variant="section" className="pt-4 pb-4">
          {t.history}
        </AppText>
        <AppointmentHistory changes={appointment.history} />
      </FadeInView>
    </div>
  );
}

function ClientLink({ id, name, phone, photo }: AppointmentWithDetails['client']) {
  return (
    <AppLink
      to={routes.client(id)}
      aria-label={`${t.client}: ${name}, ${phone}`}
      className={CARD_LINK}
    >
      <PersonAvatar name={name} photo={photo} />
      <div className="min-w-0 flex-1">
        <AppText variant="title">{name}</AppText>
        <AppText variant="detail">{phone}</AppText>
      </div>
      <Icon icon={ForwardIcon} tone="muted" />
    </AppLink>
  );
}

function Actions({ appointmentId }: { appointmentId: string }) {
  const [openDialog, setOpenDialog] = useState<'status' | 'cancel' | null>(null);
  const close = () => setOpenDialog(null);

  return (
    <Can permission={['appointments.write', 'appointments.own.cancel']}>
      <ActionBar atEdge>
        <Can permission="appointments.write">
          <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,9rem),1fr))] gap-2">
            <AppButton
              text={t.edit}
              icon={EditIcon}
              variant="secondary"
              to={routes.editAppointment(appointmentId)}
            />
            <AppButton text={t.changeStatus} onPress={() => setOpenDialog('status')} />
          </div>
          <StatusDialog
            appointmentId={appointmentId}
            isOpen={openDialog === 'status'}
            onClose={close}
            onCancelAppointment={() => setOpenDialog('cancel')}
          />
        </Can>
        <AppButton text={t.cancel} variant="danger-soft" onPress={() => setOpenDialog('cancel')} />
        <CancelDialog
          appointmentId={appointmentId}
          isOpen={openDialog === 'cancel'}
          onClose={close}
        />
      </ActionBar>
    </Can>
  );
}
