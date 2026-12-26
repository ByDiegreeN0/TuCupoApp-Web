import { useParams } from 'react-router';

import { texts } from '@/shared/texts/es';
import { QueryState } from '@/shared/ui/QueryState';
import { Screen } from '@/shared/ui/Screen';
import { DetailSkeleton } from '@/shared/ui/Skeletons';

import { useService } from '../application/services';
import { ServiceForm } from './ServiceForm';

export function EditServiceScreen() {
  const { id = '' } = useParams();
  return (
    <Screen title={texts.services.edit} back>
      <QueryState query={useService(id)} skeleton={<DetailSkeleton />}>
        {(service) => <ServiceForm key={service.id} service={service} />}
      </QueryState>
    </Screen>
  );
}
