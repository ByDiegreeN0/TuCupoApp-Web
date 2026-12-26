import { cn } from '@heroui/react';
import type { ComponentProps, ReactNode } from 'react';

import { AppText } from './AppText';

/** Groups the rows: screen readers announce each label with its value. */
export function DataList({ className, ...rest }: ComponentProps<'dl'>) {
  return <dl {...rest} className={cn('divide-y divide-separator', className)} />;
}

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
