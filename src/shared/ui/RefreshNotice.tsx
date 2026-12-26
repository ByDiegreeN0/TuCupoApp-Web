import { toast } from '@heroui/react';
import { useEffect } from 'react';

import { retryFailedQueries, whenRefreshFails } from '@/shared/infrastructure/queryClient';
import { texts } from '@/shared/texts/es';

/** Longer than a plain notice: this one has to be read and answered. */
const DURATION = 8000;

/** Warns, on any screen, that what is shown could not be refreshed, and offers a retry. */
export function RefreshNotice() {
  useEffect(() => {
    // Several queries failing at once show a single notice.
    let shown: string | null = null;
    whenRefreshFails(() => {
      if (shown) return;
      const id = toast(texts.common.refreshError, {
        variant: 'danger',
        indicator: null,
        timeout: DURATION,
        onClose: () => (shown = null),
        actionProps: {
          children: texts.common.retry,
          variant: 'secondary',
          onPress: () => {
            toast.close(id);
            void retryFailedQueries();
          },
        },
      });
      shown = id;
    });
    return () => whenRefreshFails(() => {});
  }, []);
  return null;
}
