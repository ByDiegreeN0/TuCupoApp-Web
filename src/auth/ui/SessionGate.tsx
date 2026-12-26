import { useEffect, type PropsWithChildren } from 'react';

import { AppError } from '@/shared/domain/errors';
import { texts } from '@/shared/texts/es';
import { AppButton } from '@/shared/ui/AppButton';
import { ErrorState } from '@/shared/ui/ErrorState';
import { PageTitle } from '@/shared/ui/PageTitle';

import { useSession } from '../application/useSession';

/** Restores the saved session and hides the app until the permissions are known. */
export function SessionGate({ children }: PropsWithChildren) {
  const status = useSession((session) => session.status);
  const error = useSession((session) => session.error);
  const restore = useSession((session) => session.restore);
  const signOut = useSession((session) => session.signOut);

  useEffect(() => {
    if (useSession.getState().status === 'loading') void restore();
  }, [restore]);

  if (status === 'loading') {
    return (
      <div role="status" className="min-h-dvh bg-background">
        <span className="sr-only">{texts.common.loading}</span>
      </div>
    );
  }
  if (status === 'error') {
    return (
      <main className="flex min-h-dvh flex-col justify-center bg-background">
        <PageTitle title={texts.auth.sessionError} />
        <ErrorState
          title={texts.auth.sessionError}
          error={new AppError(error ?? 'UNKNOWN')}
          onRetry={() => void restore()}
        />
        {/* Retrying does not always help, for example with a blocked account. */}
        <div className="mx-auto flex w-full max-w-sm flex-col px-8">
          <AppButton text={texts.account.signOut} variant="ghost" onPress={() => void signOut()} />
        </div>
      </main>
    );
  }
  return <>{children}</>;
}
