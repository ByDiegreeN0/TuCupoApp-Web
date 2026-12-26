import { Button, buttonVariants, Spinner } from '@heroui/react';
import type { LucideIcon } from 'lucide-react';

import { AppLink } from './AppLink';
import { Icon } from './Icon';

interface Look {
  text: string;
  icon?: LucideIcon;
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger-soft';
  size?: 'md' | 'lg';
  /** When the text is not enough out of context, for example "Agendar" on each card. */
  label?: string;
  className?: string;
}

/** It opens another screen: a real link, so it can also be opened in another tab. */
interface AsLink extends Look {
  to: string;
  /** The current screen must not remain in the history. */
  replace?: boolean;
}

interface AsAction extends Look {
  to?: undefined;
  /** Not needed in the button that submits a form. */
  onPress?: () => void;
  submit?: boolean;
  /** It keeps its place and the keyboard focus, but it does not answer again. */
  loading?: boolean;
  disabled?: boolean;
}

/** The app's button: always 48 px or more, with a loading state included. */
export function AppButton(props: AsLink | AsAction) {
  const { text, icon, variant = 'primary', size = 'lg', label, className } = props;

  if (props.to !== undefined) {
    return (
      <AppLink
        to={props.to}
        replace={props.replace}
        aria-label={label}
        className={buttonVariants({ variant, size, className })}
      >
        {icon && <Icon icon={icon} tone="inherit" />}
        {text}
      </AppLink>
    );
  }

  const { onPress, submit = false, loading = false, disabled = false } = props;
  return (
    <Button
      variant={variant}
      size={size}
      type={submit ? 'submit' : 'button'}
      onPress={onPress}
      isPending={loading}
      isDisabled={disabled}
      aria-label={label}
      className={className}
    >
      {loading ? (
        <Spinner size="sm" color="current" />
      ) : (
        icon && <Icon icon={icon} tone="inherit" />
      )}
      {text}
    </Button>
  );
}
