import { toast } from '@heroui/react';

import { errorCodeOf } from '@/shared/domain/errors';
import { errorMessage } from '@/shared/texts/es';

const DURATION = 4000;

const notices = {
  success: (message: string) =>
    void toast(message, { variant: 'success', indicator: null, timeout: DURATION }),
  error: (error: unknown) =>
    void toast(errorMessage(errorCodeOf(error)), {
      variant: 'danger',
      indicator: null,
      timeout: DURATION,
    }),
};

/** Brief messages that confirm an action or explain why it was not possible. */
export function useNotices() {
  return notices;
}
