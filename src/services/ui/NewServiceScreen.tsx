import { texts } from '@/shared/texts/es';
import { Screen } from '@/shared/ui/Screen';

import { ServiceForm } from './ServiceForm';

export function NewServiceScreen() {
  return (
    <Screen title={texts.services.newService} back>
      <ServiceForm />
    </Screen>
  );
}
