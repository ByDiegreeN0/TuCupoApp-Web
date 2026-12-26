import { Spinner } from '@heroui/react';
import type { UseInfiniteQueryResult } from '@tanstack/react-query';
import { useEffect, useRef, type ReactNode } from 'react';

import { texts } from '@/shared/texts/es';

import { AppButton } from './AppButton';
import { AppText } from './AppText';
import { FadeInView } from './FadeInView';
import { QueryState } from './QueryState';
import { CardsSkeleton } from './Skeletons';

interface Props<T> {
  query: UseInfiniteQueryResult<{ items: T[]; total: number }>;
  keyExtractor: (item: T) => string;
  draw: (item: T) => ReactNode;
  empty: ReactNode;
  /** Scrolls with the list and is always visible, even while loading, failing or empty. */
  header?: ReactNode;
  /** With room for it, two or three cards per row. */
  columns?: boolean;
}

/** Calls `onReach` when the end of the list is about to come into view. */
function useReachEnd(enabled: boolean, onReach: () => void) {
  const end = useRef<HTMLDivElement>(null);
  const latest = useRef(onReach);
  useEffect(() => {
    latest.current = onReach;
  });
  useEffect(() => {
    if (!enabled || !end.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => entry?.isIntersecting && latest.current(),
      { rootMargin: '400px' },
    );
    observer.observe(end.current);
    return () => observer.disconnect();
  }, [enabled]);
  return end;
}

/** List that asks for more at the end, with the four states. */
export function PaginatedList<T>({
  query,
  keyExtractor,
  draw,
  empty,
  header,
  columns = false,
}: Props<T>) {
  const { data, hasNextPage, isFetchingNextPage, isFetchNextPageError, isPlaceholderData } = query;
  const { fetchNextPage } = query;
  const canLoadMore = hasNextPage && !isFetchingNextPage && !isFetchNextPageError;
  const end = useReachEnd(canLoadMore, () => void fetchNextPage());

  return (
    <div className="page flex grow flex-col gap-3 pt-3 pb-5">
      {header}
      <QueryState
        query={query}
        skeleton={<CardsSkeleton columns={columns ? 'lg:grid-cols-2' : ''} />}
        isEmpty={({ items }) => items.length === 0}
        empty={empty}
      >
        {({ items }) => (
          <ul
            // Dimmed while the new filter's result arrives.
            className={`grid gap-3 transition-opacity duration-200 ${
              isPlaceholderData ? 'opacity-40' : ''
            } ${columns ? 'lg:grid-cols-2' : ''}`}
            aria-busy={isPlaceholderData}
          >
            {items.map((item, index) => (
              <li key={keyExtractor(item)} className="min-w-0">
                <FadeInView index={index}>{draw(item)}</FadeInView>
              </li>
            ))}
          </ul>
        )}
      </QueryState>
      <div ref={end} />
      {isFetchingNextPage && (
        <div className="flex justify-center py-4" role="status">
          <Spinner color="current" />
          <span className="sr-only">{texts.common.loading}</span>
        </div>
      )}
      {isFetchNextPageError && data && !isFetchingNextPage && (
        <div className="flex flex-col items-center gap-2 py-4" role="alert">
          <AppText className="text-muted">{texts.common.loadMoreError}</AppText>
          <AppButton
            text={texts.common.retry}
            variant="secondary"
            size="md"
            onPress={() => void fetchNextPage()}
          />
        </div>
      )}
    </div>
  );
}
