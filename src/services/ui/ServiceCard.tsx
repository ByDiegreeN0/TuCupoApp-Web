import type { ReactNode } from 'react';

import { texts } from '@/shared/texts/es';
import { AppText } from '@/shared/ui/AppText';
import { Icon } from '@/shared/ui/Icon';
import { PendingIcon } from '@/shared/ui/icons';
import { formatCOP } from '@/shared/utils/currency';
import { formatDuration } from '@/shared/utils/dates';

import type { Service } from '../domain/service';
import { ServiceImage } from './ServiceImage';

interface Props {
  service: Service;
  /** The card's button: book or edit, depending on permissions. */
  action: ReactNode;
}

export function ServiceCard({ service, action }: Props) {
  const { name, description, image, duration, price, active } = service;
  return (
    <article className="flex h-full flex-col overflow-hidden rounded-3xl bg-surface">
      <ServiceImage uri={image} className={`aspect-[2/1] w-full ${active ? '' : 'opacity-40'}`} />
      <div className="flex grow flex-col justify-between gap-3 p-5">
        <div>
          <div className="flex flex-wrap items-start justify-between gap-x-3">
            <AppText variant="section" className="min-w-0 flex-1">
              {name}
            </AppText>
            <AppText variant="figure" className="text-2xl">
              {formatCOP(price)}
            </AppText>
          </div>
          {description !== '' && <AppText className="mt-1 text-muted">{description}</AppText>}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1.5">
            <Icon icon={PendingIcon} tone="muted" size={16} />
            <AppText variant="detail">{formatDuration(duration)}</AppText>
            {!active && (
              <AppText className="ml-2 text-sm font-medium text-warning">
                {texts.services.inactive}
              </AppText>
            )}
          </div>
          {action}
        </div>
      </div>
    </article>
  );
}
