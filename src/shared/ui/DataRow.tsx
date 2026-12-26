import type { ReactNode } from 'react';

import { AppText } from './AppText';

/** Label and value, inside a `dl`: screen readers announce them together. */
export function DataRow({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-6 py-3">
      <AppText as="dt" className="shrink-0 text-muted max-[20rem]:shrink">
        {label}
      </AppText>
      <AppText as="dd" className="min-w-0 flex-1 text-right font-medium">
        {value}
      </AppText>
    </div>
  );
}
