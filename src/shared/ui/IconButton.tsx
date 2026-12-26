import type { LucideIcon } from 'lucide-react';
import { Button } from 'react-aria-components';

import { Icon } from './Icon';

interface Props {
  icon: LucideIcon;
  label: string;
  onPress: () => void;
  disabled?: boolean;
}

export function IconButton({ icon, label, onPress, disabled = false }: Props) {
  return (
    <Button
      aria-label={label}
      isDisabled={disabled}
      onPress={onPress}
      className="flex size-12 shrink-0 cursor-pointer items-center justify-center rounded-full bg-surface transition-colors duration-200 outline-none hover:bg-surface-tertiary focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-default disabled:bg-surface disabled:opacity-40 pressed:bg-surface-tertiary"
    >
      <Icon icon={icon} size={22} />
    </Button>
  );
}
