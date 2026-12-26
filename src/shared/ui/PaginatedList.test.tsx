import { QueryClient, QueryClientProvider, useInfiniteQuery } from '@tanstack/react-query';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { vi } from 'vitest';

import { AppError } from '@/shared/domain/errors';
import { joinPages, paginatedOptions } from '@/shared/infrastructure/paginatedList';
import { texts } from '@/shared/texts/es';

import { PaginatedList } from './PaginatedList';

const loadPage = vi.fn(async (page: number) => ({
  items: [`item ${page}`],
  page,
  pageSize: 1,
  total: 2,
}));

/** The ones that are watching right now: jsdom does not draw, so the test scrolls for them. */
const watching = new Set<() => void>();
beforeEach(() => {
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      private reach: () => void;
      constructor(callback: (entries: { isIntersecting: boolean }[]) => void) {
        this.reach = () => callback([{ isIntersecting: true }]);
      }
      observe() {
        watching.add(this.reach);
      }
      disconnect() {
        watching.delete(this.reach);
      }
    },
  );
});
afterEach(() => vi.unstubAllGlobals());

const reachEnd = () => act(async () => watching.forEach((reach) => reach()));

function List() {
  const query = useInfiniteQuery({
    ...paginatedOptions,
    queryKey: ['items'],
    queryFn: ({ pageParam }) => loadPage(pageParam),
    select: joinPages,
    retry: false,
  });
  return (
    <PaginatedList
      query={query}
      keyExtractor={(item) => item}
      draw={(item) => <p>{item}</p>}
      empty={null}
    />
  );
}

it('if the next page fails it says so, does not insist on its own and offers a retry', async () => {
  const client = new QueryClient();
  render(
    <QueryClientProvider client={client}>
      <List />
    </QueryClientProvider>,
  );
  await screen.findByText('item 1');

  loadPage.mockRejectedValueOnce(new AppError('NETWORK'));
  await reachEnd();
  expect(await screen.findByText(texts.common.loadMoreError)).toBeInTheDocument();
  const calls = loadPage.mock.calls.length;
  await reachEnd();
  expect(loadPage).toHaveBeenCalledTimes(calls);

  fireEvent.click(screen.getByRole('button', { name: texts.common.retry }));
  expect(await screen.findByText('item 2')).toBeInTheDocument();
  expect(screen.queryByText(texts.common.loadMoreError)).not.toBeInTheDocument();
  client.clear();
});
