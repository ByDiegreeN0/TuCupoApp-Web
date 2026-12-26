import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';

import logo from '@/assets/logo.svg';
import { BusinessHeader, useBusiness } from '@/business';
import { routes } from '@/shared/navigation/routes';
import { texts } from '@/shared/texts/es';
import { AppButton } from '@/shared/ui/AppButton';
import { AppText } from '@/shared/ui/AppText';
import { Form } from '@/shared/ui/Form';
import { FormTextField } from '@/shared/ui/FormTextField';
import { PageTitle } from '@/shared/ui/PageTitle';
import { useNotices } from '@/shared/ui/useNotices';

import { useSignIn } from '../application/access';
import { signInSchema } from '../domain/schemas';
import { DevPanel } from './DevPanel';

const t = texts.auth;

export function SignInScreen() {
  const notices = useNotices();
  const business = useBusiness((state) => state.business);
  const { mutate, isPending } = useSignIn();
  const { control, handleSubmit } = useForm({
    resolver: zodResolver(signInSchema),
    defaultValues: { email: '', password: '' },
  });
  const signIn = handleSubmit((data) => {
    if (!isPending) mutate(data, { onError: notices.error });
  });

  return (
    <div className="flex min-h-dvh flex-col bg-background pt-[env(safe-area-inset-top)] [--page:var(--page-narrow)]">
      <PageTitle title={t.signIn} />
      <Form onSubmit={() => void signIn()}>
        <div className="pt-10 pb-4">
          {business ? <BusinessHeader business={business} as="h1" /> : <AppHeader />}
        </div>
        <FormTextField
          control={control}
          name="email"
          label={t.email}
          type="email"
          autoCapitalize="none"
          autoComplete="username"
        />
        <FormTextField
          control={control}
          name="password"
          label={t.password}
          secret
          autoComplete="current-password"
          enterKeyHint="go"
        />
        <AppButton text={t.signIn} submit loading={isPending} />
        <div className="flex flex-col items-center">
          <AppText variant="detail">{t.noAccount}</AppText>
          <AppButton text={t.createAccount} variant="ghost" size="md" to={routes.signUp} />
        </div>
        <DevPanel />
      </Form>
    </div>
  );
}

/** In a browser where no business has been seen yet. */
function AppHeader() {
  return (
    <div className="flex items-center gap-4">
      <img src={logo} alt="" className="size-18 shrink-0" />
      <div className="min-w-0 flex-1">
        <AppText variant="screen">{t.appName}</AppText>
        <AppText className="text-muted">{t.appTagline}</AppText>
      </div>
    </div>
  );
}
