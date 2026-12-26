import type { InfiniteData } from '@tanstack/react-query';

import type { Page } from '@/shared/domain/page';

/** Shared useInfiniteQuery options for any `Page<T>` response. */
export const paginatedOptions = {
  initialPageParam: 1,
  getNextPageParam: ({ page, pageSize, total }: Page<unknown>) =>
    page * pageSize < total ? page + 1 : undefined,
};

export function joinPages<T>({ pages }: InfiniteData<Page<T>, unknown>) {
  return { items: pages.flatMap(({ items }) => items), total: pages[0]?.total ?? 0 };
}
