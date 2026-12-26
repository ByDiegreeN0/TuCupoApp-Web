import { routes } from '@/shared/navigation/routes';
import { texts } from '@/shared/texts/es';

import { AppButton } from './AppButton';
import { EmptyState } from './EmptyState';
import { AlertIcon } from './icons';
import { PageTitle } from './PageTitle';

const t = texts.notFound;

export function NotFoundScreen() {
  return (
    <main className="flex min-h-dvh flex-col justify-center bg-background">
      <PageTitle title={t.title} />
      <EmptyState
        icons={[AlertIcon]}
        title={t.title}
        detail={t.detail}
        action={<AppButton text={t.go} to={routes.start} />}
      />
    </main>
  );
}
