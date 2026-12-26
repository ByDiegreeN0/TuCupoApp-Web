import { zodResolver } from '@hookform/resolvers/zod';
import { useRef } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useNavigate } from 'react-router';

import { routes } from '@/shared/navigation/routes';
import { texts } from '@/shared/texts/es';
import { ActionBar } from '@/shared/ui/ActionBar';
import { AppButton } from '@/shared/ui/AppButton';
import { AppCard } from '@/shared/ui/AppCard';
import { AppSwitch } from '@/shared/ui/AppSwitch';
import { AppText } from '@/shared/ui/AppText';
import { Form } from '@/shared/ui/Form';
import { FormTextField } from '@/shared/ui/FormTextField';
import { ImageField } from '@/shared/ui/ImageField';
import { OptionRow } from '@/shared/ui/OptionRow';
import { useNotices } from '@/shared/ui/useNotices';
import { formatDuration } from '@/shared/utils/dates';

import { useSaveService } from '../application/services';
import { DURATIONS, maskPrice, serviceSchema, visiblePrice } from '../domain/schema';
import type { Service } from '../domain/service';
import { RemoveService } from './RemoveService';

const t = texts.services;

/** Without a service, creates a new one; with one, edits it and allows removing it. */
export function ServiceForm({ service }: { service?: Service }) {
  const navigate = useNavigate();
  const notices = useNotices();
  const { mutateAsync, isPending } = useSaveService(service?.id);
  const isSaving = useRef(false);
  const { control, handleSubmit } = useForm({
    resolver: zodResolver(serviceSchema),
    defaultValues: {
      name: service?.name ?? '',
      description: service?.description ?? '',
      price: service ? visiblePrice(service.price) : '',
      duration: service?.duration ?? 30,
      image: service?.image ?? null,
      active: service?.active ?? true,
    },
  });
  // A service may come from the server with a duration outside the list: it is kept as an option.
  const durations = [...new Set([...DURATIONS, service?.duration ?? 30])].sort((a, b) => a - b);

  // Validating takes an instant in which the button still answers: a second click would save twice.
  async function save() {
    if (isSaving.current) return;
    isSaving.current = true;
    let saved = false;
    await handleSubmit(async (data) => {
      try {
        await mutateAsync(data);
        saved = true;
      } catch (error) {
        notices.error(error);
      }
    })();
    // Once saved it stays locked: the screen is closing.
    isSaving.current = saved;
    if (!saved) return;
    notices.success(service ? t.saved : t.created);
    void navigate(routes.services, { replace: true });
  }

  return (
    <Form
      onSubmit={() => void save()}
      bar={
        <ActionBar atEdge>
          <AppButton text={service ? texts.common.save : t.create} submit loading={isPending} />
        </ActionBar>
      }
    >
      <Controller
        control={control}
        name="image"
        render={({ field }) => (
          <ImageField
            value={field.value}
            onChange={field.onChange}
            aspectRatio={[2, 1]}
            label={t.image}
          />
        )}
      />
      <FormTextField control={control} name="name" label={t.name} maxLength={60} />
      <FormTextField
        control={control}
        name="price"
        label={t.price}
        inputMode="numeric"
        transform={maskPrice}
      />
      <FormTextField
        control={control}
        name="description"
        label={t.description}
        multiline
        maxLength={200}
      />
      <Controller
        control={control}
        name="duration"
        render={({ field }) => (
          <div className="flex min-w-0 flex-col gap-2">
            <AppText className="font-medium" aria-hidden>
              {t.duration}
            </AppText>
            <OptionRow
              options={durations.map((minutes) => ({
                value: String(minutes),
                text: formatDuration(minutes),
              }))}
              value={String(field.value)}
              onChange={(value) => field.onChange(Number(value))}
              label={t.duration}
              atEdge
            />
          </div>
        )}
      />
      <Controller
        control={control}
        name="active"
        render={({ field }) => (
          <AppCard className="flex-row items-center gap-4">
            <div className="min-w-0 flex-1">
              <AppText variant="title">{t.active}</AppText>
              <AppText variant="detail">{t.activeDetail}</AppText>
            </div>
            <AppSwitch label={t.active} value={field.value} onChange={field.onChange} />
          </AppCard>
        )}
      />
      {service && <RemoveService serviceId={service.id} />}
    </Form>
  );
}
