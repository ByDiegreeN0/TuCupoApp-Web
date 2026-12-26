import { createContext, useContext } from 'react';

import { texts } from '@/shared/texts/es';

/** Name shown in the browser tab after each screen's title: the business's, once it is known. */
export const AppName = createContext(texts.auth.appName);

export function PageTitle({ title }: { title: string }) {
  return <title>{`${title} · ${useContext(AppName)}`}</title>;
}
