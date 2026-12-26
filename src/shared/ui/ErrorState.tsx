import { errorCodeOf } from '@/shared/domain/errors';
import { errorMessage, texts } from '@/shared/texts/es';

import { AppButton } from './AppButton';
import { AppText } from './AppText';
import { Icon } from './Icon';
import { AlertIcon, OfflineIcon } from './icons';

interface Props {
  error: unknown;
  title?: string;
  onRetry: () => void;
  /** When retrying does not help and the way out is another, for example going back. */
  actionText?: string;
  retrying?: boolean;
}

export function ErrorState({
  error,
  title = texts.common.errorTitle,
  onRetry,
  retrying,
  actionText = texts.common.retry,
}: Props) {
  const code = errorCodeOf(error);
  return (
    <div className="flex flex-col items-center gap-2 px-8 py-10" role="alert">
      <div className="mb-3 flex size-16 items-center justify-center rounded-full bg-danger/15">
        <Icon icon={code === 'NETWORK' ? OfflineIcon : AlertIcon} tone="danger" size={28} />
      </div>
      <AppText variant="title" className="text-center text-lg">
        {title}
      </AppText>
      <AppText className="mb-3 text-center text-muted">{errorMessage(code)}</AppText>
      <AppButton
        text={actionText}
        variant="secondary"
        size="md"
        loading={retrying}
        onPress={onRetry}
      />
    </div>
  );
}
