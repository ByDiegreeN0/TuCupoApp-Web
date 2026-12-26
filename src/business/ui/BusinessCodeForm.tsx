import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';

import { errorCodeOf } from '@/shared/domain/errors';
import { texts } from '@/shared/texts/es';
import { AppButton } from '@/shared/ui/AppButton';
import { AppText } from '@/shared/ui/AppText';
import { Form } from '@/shared/ui/Form';
import { FormTextField } from '@/shared/ui/FormTextField';
import { useNotices } from '@/shared/ui/useNotices';

import { useBusiness } from '../application/useBusiness';
import { useFindBusiness } from '../application/useFindBusiness';
import type { Business } from '../domain/business';
import { businessCodeSchema } from '../domain/schemas';

const t = texts.business;

/** Asks for the code of a business and dresses the app in its colors. */
export function BusinessCodeForm({ onFound }: { onFound: (business: Business) => void }) {
  const notices = useNotices();
  const remember = useBusiness((state) => state.remember);
  const { mutate, isPending } = useFindBusiness();
  const { control, handleSubmit, setError } = useForm({
    resolver: zodResolver(businessCodeSchema),
    defaultValues: { code: '' },
  });
  const find = handleSubmit(({ code }) => {
    if (isPending) return;
    mutate(code, {
      onSuccess: (business) => {
        remember(business);
        onFound(business);
      },
      onError: (error) => {
        if (errorCodeOf(error) === 'NOT_FOUND') setError('code', { message: t.codeNotFound });
        else notices.error(error);
      },
    });
  });

  return (
    <Form onSubmit={() => void find()}>
      <AppText className="text-muted">{t.codeDetail}</AppText>
      <FormTextField
        control={control}
        name="code"
        label={t.code}
        hint={t.codeHint}
        autoCapitalize="characters"
        autoCorrect="off"
        autoComplete="off"
        spellCheck={false}
        enterKeyHint="go"
      />
      <AppButton text={t.continue} submit loading={isPending} />
    </Form>
  );
}
