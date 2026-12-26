import { vi } from 'vitest';
import { QueryObserver } from '@tanstack/react-query';

import { AppError } from '@/shared/domain/errors';

import { queryClient, whenRefreshFails } from './queryClient';

const show = (state: DocumentVisibilityState) => {
  vi.spyOn(document, 'visibilityState', 'get').mockReturnValue(state);
  document.dispatchEvent(new Event('visibilitychange', { bubbles: true }));
};
const settle = () => new Promise((resolve) => setTimeout(resolve, 0));

beforeEach(() => queryClient.mount());
afterEach(() => {
  vi.restoreAllMocks();
  queryClient.unmount();
  queryClient.clear();
});

function observe(queryFn: () => Promise<string>) {
  const observer = new QueryObserver(queryClient, {
    queryKey: ['example'],
    queryFn,
    staleTime: 0,
    retry: false,
  });
  return observer.subscribe(() => {});
}

it('refreshes what is on screen when the person comes back to the tab', async () => {
  const queryFn = vi.fn(async () => 'data');
  const stop = observe(queryFn);
  await settle();
  show('hidden');
  show('visible');
  await settle();
  expect(queryFn).toHaveBeenCalledTimes(2);
  stop();
});

it('does not refresh when only the window loses the focus, for example to open the picture picker', async () => {
  const queryFn = vi.fn(async () => 'data');
  const stop = observe(queryFn);
  await settle();
  window.dispatchEvent(new Event('blur'));
  window.dispatchEvent(new Event('focus'));
  await settle();
  expect(queryFn).toHaveBeenCalledTimes(1);
  stop();
});

describe('whenRefreshFails', () => {
  const fail = async (code: 'NETWORK' | 'UNAUTHENTICATED') => {
    throw new AppError(code);
  };

  it('warns only when there was already data on screen', async () => {
    const warn = vi.fn();
    whenRefreshFails(warn);
    const queryFn = vi.fn(() => fail('NETWORK'));
    const stop = observe(queryFn as () => Promise<string>);
    await settle();
    expect(warn).not.toHaveBeenCalled();

    queryClient.setQueryData(['example'], 'data');
    await queryClient.refetchQueries();
    expect(warn).toHaveBeenCalledTimes(1);
    stop();
  });

  it('does not warn when the session ended: that already leads to sign-in', async () => {
    const warn = vi.fn();
    whenRefreshFails(warn);
    queryClient.setQueryData(['example'], 'data');
    const stop = observe((() => fail('UNAUTHENTICATED')) as () => Promise<string>);
    await settle();
    expect(warn).not.toHaveBeenCalled();
    stop();
  });
});
