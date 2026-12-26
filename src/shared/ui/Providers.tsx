import { Toast } from '@heroui/react';
import { QueryClientProvider } from '@tanstack/react-query';
import type { PropsWithChildren } from 'react';
import { I18nProvider } from 'react-aria-components';

import { queryClient } from '@/shared/infrastructure/queryClient';
import { texts } from '@/shared/texts/es';

import { RefreshNotice } from './RefreshNotice';

export function Providers({ children }: PropsWithChildren) {
  return (
    // Spanish, whatever the browser's language: it names days and reads the library's own labels.
    <I18nProvider locale="es-CO">
      <QueryClientProvider client={queryClient}>
        <Toast.Provider placement="top" aria-label={texts.web.notices} />
        <RefreshNotice />
        {children}
      </QueryClientProvider>
    </I18nProvider>
  );
}
