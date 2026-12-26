import { Icon } from '@/shared/ui/Icon';
import { ServicesIcon } from '@/shared/ui/icons';

/** The service's image, or a neutral icon if it has none. The size is set with className. */
export function ServiceImage({ uri, className }: { uri: string | null; className: string }) {
  return (
    <span
      className={`flex shrink-0 items-center justify-center overflow-hidden bg-surface-tertiary ${className}`}
    >
      {uri ? (
        <img src={uri} alt="" loading="lazy" className="size-full object-cover" />
      ) : (
        <Icon icon={ServicesIcon} tone="muted" size={28} />
      )}
    </span>
  );
}
