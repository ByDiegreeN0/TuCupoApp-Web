import type { ReactNode } from 'react';

import { texts } from '@/shared/texts/es';

import { ErrorState } from './ErrorState';

/** The minimum of a TanStack Query result needed to render it. */
interface QueryLike<T> {
  data: T | undefined;
  error: unknown;
  isError: boolean;
  isFetching: boolean;
  refetch: () => unknown;
}

interface Props<T> {
  query: QueryLike<T>;
  skeleton: ReactNode;
  empty?: ReactNode;
  isEmpty?: (data: T) => boolean;
  children: (data: T) => ReactNode;
}

/** The four states of every screen: loading, error with retry, empty and with data. */
export function QueryState<T>({ query, skeleton, empty, isEmpty, children }: Props<T>) {
  const { data, error, isError, isFetching, refetch } = query;
  if (data !== undefined) return <>{isEmpty?.(data) ? empty : children(data)}</>;
  if (isError) {
    return <ErrorState error={error} retrying={isFetching} onRetry={() => void refetch()} />;
  }
  return (
    <div role="status">
      <span className="sr-only">{texts.common.loading}</span>
      {skeleton}
    </div>
  );
}
