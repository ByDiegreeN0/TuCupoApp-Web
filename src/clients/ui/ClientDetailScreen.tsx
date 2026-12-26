import { useState, type ReactNode } from 'react';
import { useParams } from 'react-router';

import {
  APPOINTMENT_STATUSES,
  AppointmentCard,
  useAppointments,
  type AppointmentStatus,
} from '@/appointments';
import { texts } from '@/shared/texts/es';
import { AppCard } from '@/shared/ui/AppCard';
import { AppText } from '@/shared/ui/AppText';
import { DataList, DataRow } from '@/shared/ui/DataRow';
import { FadeInView } from '@/shared/ui/FadeInView';
import { OptionRow } from '@/shared/ui/OptionRow';
import { PaginatedList } from '@/shared/ui/PaginatedList';
import { PersonAvatar } from '@/shared/ui/PersonAvatar';
import { QueryState } from '@/shared/ui/QueryState';
import { Screen } from '@/shared/ui/Screen';
import { DetailSkeleton } from '@/shared/ui/Skeletons';
import { formatDate, formatRelativeDay, toDayKey } from '@/shared/utils/dates';

import { useClient } from '../application/queries';
import type { ClientDetails } from '../domain/client';

const t = texts.clients;
type Filter = AppointmentStatus | 'ALL';
const FILTERS: { value: Filter; text: string }[] = [
  { value: 'ALL', text: texts.appointments.filters.all },
  ...APPOINTMENT_STATUSES.map((value) => ({ value, text: texts.appointments.filters[value] })),
];

/** Client data (read only) and their appointment history. */
export function ClientDetailScreen() {
  const { id = '' } = useParams();
  const query = useClient(id);
  return (
    <Screen title={query.data?.name ?? t.title} back>
      <QueryState query={query} skeleton={<DetailSkeleton />}>
        {(client) => <History clientId={id} header={<ClientInfo client={client} />} />}
      </QueryState>
    </Screen>
  );
}

function History({ clientId, header }: { clientId: string; header: ReactNode }) {
  const [filter, setFilter] = useState<Filter>('ALL');
  const appointments = useAppointments({
    clientId,
    status: filter === 'ALL' ? undefined : filter,
    order: 'desc',
  });
  return (
    <PaginatedList
      query={appointments}
      keyExtractor={(appointment) => appointment.id}
      draw={(appointment) => <AppointmentCard appointment={appointment} />}
      empty={<AppText className="py-4 text-muted">{texts.appointments.noAppointments}</AppText>}
      header={
        <>
          {header}
          <AppText variant="section" className="mt-4">
            {t.history}
          </AppText>
          <OptionRow
            options={FILTERS}
            value={filter}
            onChange={setFilter}
            label={t.filter}
            atEdge
          />
        </>
      }
    />
  );
}

function ClientInfo({ client }: { client: ClientDetails }) {
  const { name, photo, email, phone, birthDate, registeredAt, notes } = client;
  const { totalVisits, lastVisit } = client;
  return (
    <FadeInView className="flex flex-col gap-3">
      <div className="flex items-center gap-5 pb-2">
        <PersonAvatar name={name} photo={photo} size="lg" />
        <div>
          <AppText variant="figure" className="text-5xl">
            {totalVisits}
          </AppText>
          <AppText variant="detail">{t.visits}</AppText>
        </div>
        <div className="min-w-0 flex-1">
          <AppText variant="figure" className="line-clamp-2 text-2xl">
            {lastVisit ? formatRelativeDay(toDayKey(lastVisit), new Date()) : t.noVisits}
          </AppText>
          <AppText variant="detail">{t.lastVisit}</AppText>
        </div>
      </div>
      <AppCard className="py-2">
        <DataList>
          <DataRow label={t.email} value={email} />
          <DataRow label={t.phone} value={phone} />
          <DataRow label={t.birthDate} value={birthDate ? formatDate(birthDate) : t.noData} />
          <DataRow label={t.clientSince} value={formatDate(toDayKey(registeredAt))} />
          <DataRow label={t.notes} value={notes || t.noNotes} />
        </DataList>
      </AppCard>
    </FadeInView>
  );
}
