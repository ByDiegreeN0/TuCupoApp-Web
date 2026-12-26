import { Can, usePermissions } from '@/auth';
import { routes } from '@/shared/navigation/routes';
import { texts } from '@/shared/texts/es';
import { ActionBar } from '@/shared/ui/ActionBar';
import { AppButton } from '@/shared/ui/AppButton';
import { EmptyState } from '@/shared/ui/EmptyState';
import { FadeInView } from '@/shared/ui/FadeInView';
import { EditIcon, PlusIcon, ServicesIcon } from '@/shared/ui/icons';
import { QueryState } from '@/shared/ui/QueryState';
import { Screen } from '@/shared/ui/Screen';
import { CardsSkeleton } from '@/shared/ui/Skeletons';

import { useServices } from '../application/services';
import type { Service } from '../domain/service';
import { ServiceCard } from './ServiceCard';

const t = texts.services;

/** Catalog. Whoever manages it also sees inactive services and can edit them; the client books. */
export function ServicesScreen() {
  const { can } = usePermissions();
  const canManage = can('services.write');
  const query = useServices({ includeInactive: canManage });

  return (
    <Screen title={t.title} width="wide">
      <div className="page grow pt-3 pb-5">
        <QueryState
          query={query}
          skeleton={<CardsSkeleton height="h-80" columns="lg:grid-cols-2 2xl:grid-cols-3" />}
          isEmpty={(services) => services.length === 0}
          empty={
            <EmptyState
              icons={[ServicesIcon]}
              title={t.emptyTitle}
              detail={canManage ? t.emptyAdmin : t.emptyClient}
            />
          }
        >
          {(services) => (
            <ul className="grid gap-4 lg:grid-cols-2 2xl:grid-cols-3">
              {services.map((service, index) => (
                <li key={service.id} className="min-w-0">
                  <FadeInView index={index} className="h-full">
                    <ServiceCard service={service} action={<Action service={service} />} />
                  </FadeInView>
                </li>
              ))}
            </ul>
          )}
        </QueryState>
      </div>
      <Can permission="services.write">
        <ActionBar>
          <AppButton text={t.newService} icon={PlusIcon} to={routes.newService} />
        </ActionBar>
      </Can>
    </Screen>
  );
}

function Action({ service: { id, name } }: { service: Service }) {
  return (
    <>
      <Can permission="services.write">
        <AppButton
          text={texts.common.edit}
          label={`${texts.common.edit} ${name}`}
          icon={EditIcon}
          variant="secondary"
          size="md"
          to={routes.service(id)}
        />
      </Can>
      <Can permission="appointments.own.create">
        <AppButton text={t.book} label={`${t.book} ${name}`} size="md" to={routes.book(id)} />
      </Can>
    </>
  );
}
