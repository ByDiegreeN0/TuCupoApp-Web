import { MutationCache, QueryCache, QueryClient } from '@tanstack/react-query';

import { errorCodeOf } from '@/shared/domain/errors';

let onSessionLost: () => void = () => {};

/** `auth` sets here what to do when the backend answers that the session is not valid. */
export function whenSessionIsLost(action: () => void): void {
  onSessionLost = action;
}

let onRefreshFailed: () => void = () => {};

/** What to do when old data stays on screen because it could not be refreshed. */
export function whenRefreshFails(action: () => void): void {
  onRefreshFailed = action;
}

function watchSession(error: unknown): void {
  if (errorCodeOf(error) === 'UNAUTHENTICATED') onSessionLost();
}

export const queryClient = new QueryClient({
  queryCache: new QueryCache({
    onError: (error, query) => {
      watchSession(error);
      const { data, fetchMeta } = query.state;
      // Without data the screen shows the error; a next page shows its own at the end of the list.
      const isRefresh = data !== undefined && !fetchMeta?.fetchMore;
      if (isRefresh && errorCodeOf(error) !== 'UNAUTHENTICATED') onRefreshFailed();
    },
  }),
  mutationCache: new MutationCache({ onError: watchSession }),
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      // Only a network failure is worth repeating; the others would give the same result.
      retry: (attempts, error) => attempts < 1 && errorCodeOf(error) === 'NETWORK',
      retryDelay: 600,
    },
    mutations: { retry: false },
  },
});

/** Fetches again whatever is on screen and failed. */
export function retryFailedQueries(): Promise<void> {
  return queryClient.refetchQueries({
    type: 'active',
    predicate: ({ state }) => state.status === 'error',
  });
}
