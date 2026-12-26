import { ToggleButton } from 'react-aria-components';

import { AppText } from '@/shared/ui/AppText';
import { Icon } from '@/shared/ui/Icon';
import { CheckIcon } from '@/shared/ui/icons';
import { formatCOP } from '@/shared/utils/currency';
import { formatDuration } from '@/shared/utils/dates';

import type { Service } from '../domain/service';
import { ServiceImage } from './ServiceImage';

interface Props {
  service: Service;
  selected: boolean;
  onPress: () => void;
}

/** Service in a compact row, to choose it within a form. */
export function ServiceRow({ service, selected, onPress }: Props) {
  const { name, image, duration, price } = service;
  return (
    <ToggleButton
      isSelected={selected}
      onChange={onPress}
      className="flex w-full cursor-pointer items-center gap-4 rounded-3xl border border-transparent bg-surface p-3 text-left transition-colors duration-200 outline-none hover:bg-surface-tertiary focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-background selected:border-accent pressed:bg-surface-tertiary"
    >
      <ServiceImage uri={image} className="size-16 rounded-2xl" />
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <AppText as="span" variant="title">
          {name}
        </AppText>
        <AppText as="span" variant="detail">
          {formatDuration(duration)}
        </AppText>
      </span>
      <AppText as="span" variant="figure" className="text-2xl">
        {formatCOP(price)}
      </AppText>
      {selected && <Icon icon={CheckIcon} tone="danger" />}
    </ToggleButton>
  );
}
