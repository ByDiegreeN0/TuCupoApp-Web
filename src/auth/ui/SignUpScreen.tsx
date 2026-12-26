import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';

import { BusinessCodeForm, BusinessHeader, type Business } from '@/business';
import { errorCodeOf } from '@/shared/domain/errors';
import { texts } from '@/shared/texts/es';
import { AppButton } from '@/shared/ui/AppButton';
import { AppText } from '@/shared/ui/AppText';
import { Form } from '@/shared/ui/Form';
import { FormTextField } from '@/shared/ui/FormTextField';
import { Screen } from '@/shared/ui/Screen';
import { useNotices } from '@/shared/ui/useNotices';
import { useStepBack } from '@/shared/ui/useStepBack';

import { useSignUp } from '../application/access';
import { signUpSchema } from '../domain/schemas';

const t = texts.auth;

/** Two steps: which business, then the person's data. */
export function SignUpScreen() {
  const notices = useNotices();
  const [business, setBusiness] = useState<Business | null>(null);
  const { mutate, isPending } = useSignUp();
  // Here and not in the second step: going back to change the code keeps what was written.
  const { control, handleSubmit } = useForm({
    resolver: zodResolver(signUpSchema),
    defaultValues: { name: '', email: '', phone: '', password: '', repeatPassword: '' },
  });
  const previousStep = () => setBusiness(null);
  useStepBack(business && previousStep);

  if (!business) {
    return (
      <Screen title={texts.business.codeTitle} back width="narrow">
        <BusinessCodeForm onFound={setBusiness} />
      </Screen>
    );
  }

  const create = handleSubmit(({ repeatPassword: _, ...data }) => {
    if (isPending) return;
    mutate(
      { ...data, businessCode: business.code },
      {
        onError: (error) => {
          notices.error(error);
          // The business closed or changed its code in the meantime.
          if (errorCodeOf(error) === 'NOT_FOUND') setBusiness(null);
        },
      },
    );
  });

  return (
    <Screen title={t.signUpTitle} back={previousStep} width="narrow">
      <Form onSubmit={() => void create()}>
        <BusinessHeader business={business} />
        <AppText className="text-muted">{t.signUpDetail}</AppText>
        <FormTextField control={control} name="name" label={t.name} autoComplete="name" />
        <FormTextField
          control={control}
          name="email"
          label={t.email}
          type="email"
          autoCapitalize="none"
          autoComplete="email"
        />
        <FormTextField
          control={control}
          name="phone"
          label={t.phone}
          type="tel"
          autoComplete="tel-national"
        />
        <FormTextField
          control={control}
          name="password"
          label={t.password}
          hint={t.passwordHint}
          secret
          autoComplete="new-password"
        />
        <FormTextField
          control={control}
          name="repeatPassword"
          label={t.repeatPassword}
          secret
          autoComplete="new-password"
          enterKeyHint="done"
        />
        <AppButton text={t.createAccount} submit loading={isPending} />
      </Form>
    </Screen>
  );
}
