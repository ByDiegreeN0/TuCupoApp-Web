import { Outlet, ScrollRestoration } from 'react-router';

import { SessionGate, useEnterAfterSignIn } from '@/auth';
import { useBusiness } from '@/business';
import { AppError } from '@/shared/domain/errors';
import { texts } from '@/shared/texts/es';
import { ErrorState } from '@/shared/ui/ErrorState';
import { AppName, PageTitle } from '@/shared/ui/PageTitle';
import { Providers } from '@/shared/ui/Providers';

export function Root() {
  const business = useBusiness((state) => state.business);
  return (
    <Providers>
      <AppName value={business?.name ?? texts.auth.appName}>
        <SessionGate>
          <Navigation />
        </SessionGate>
      </AppName>
    </Providers>
  );
}

function Navigation() {
  useEnterAfterSignIn();
  return (
    <>
      <Outlet />
      <ScrollRestoration />
    </>
  );
}

/** Last resort: a mistake of ours never leaves a blank page. */
export function Crash() {
  return (
    <main className="flex min-h-dvh flex-col justify-center bg-background">
      <PageTitle title={texts.common.errorTitle} />
      <ErrorState error={new AppError('UNKNOWN')} onRetry={() => window.location.reload()} />
    </main>
  );
}
