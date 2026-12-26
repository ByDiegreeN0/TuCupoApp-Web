import { useState } from 'react';

import { queryClient } from '@/shared/infrastructure/queryClient';

import { devTools } from '../infrastructure/devTools';
import { useSession } from './useSession';

/** Shortcuts for testing. Returns null outside development or with the real backend. */
export function useDevTools() {
  const [networkDown, setNetworkDown] = useState(devTools?.isNetworkFailing() ?? false);
  const [changing, setChanging] = useState(false);
  if (!devTools) return null;
  const { accounts, simulateFailure } = devTools;

  return {
    networkDown,
    changing,
    simulateFailure: (failing: boolean) => {
      simulateFailure(failing);
      setNetworkDown(failing);
      // Refetches whatever is on screen so the effect shows immediately.
      void queryClient.resetQueries();
    },
    signInAs: async (who: keyof typeof accounts) => {
      setChanging(true);
      try {
        const { status, signOut, signIn } = useSession.getState();
        if (status === 'active') await signOut();
        await signIn(accounts[who]);
      } finally {
        setChanging(false);
      }
    },
  };
}
