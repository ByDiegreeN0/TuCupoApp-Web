import { TEST_ACCOUNTS, mockServer } from '@/mock-server';

/** What the development panel uses. It does not exist when data comes from the real backend. */
export const devTools =
  import.meta.env.DEV && import.meta.env.VITE_DATA_SOURCE !== 'api'
    ? {
        accounts: TEST_ACCOUNTS,
        isNetworkFailing: () => mockServer.network.failing,
        simulateFailure: (failing: boolean) => {
          mockServer.network.failing = failing;
        },
      }
    : null;
