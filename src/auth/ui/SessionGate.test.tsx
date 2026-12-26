import { focusManager } from '@tanstack/react-query';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';

import { TEST_ACCOUNTS, mockServer } from '@/mock-server';
import { texts } from '@/shared/texts/es';

import { useSession } from '../application/useSession';
import { SessionGate } from './SessionGate';

beforeEach(() => {
  mockServer.network.latency = [0, 0];
});

afterEach(async () => {
  focusManager.setFocused(undefined);
  await act(async () => useSession.getState().signOut());
});

it('explains the real reason and lets the person sign out instead of getting stuck', async () => {
  useSession.setState({ status: 'error', error: 'FORBIDDEN' });
  render(
    <SessionGate>
      <p>the app</p>
    </SessionGate>,
  );
  expect(screen.getByText(texts.errors.FORBIDDEN)).toBeInTheDocument();
  expect(screen.queryByText(texts.errors.NETWORK)).not.toBeInTheDocument();
  expect(screen.queryByText('the app')).not.toBeInTheDocument();

  fireEvent.click(screen.getByRole('button', { name: texts.account.signOut }));
  await waitFor(() => expect(useSession.getState().status).toBe('anonymous'));
});

it('asks for the permissions again when the person comes back to the tab', async () => {
  await useSession.getState().signIn(TEST_ACCOUNTS.client);
  useSession.setState({ permissions: [] });
  focusManager.setFocused(false);
  focusManager.setFocused(true);
  await waitFor(() => expect(useSession.getState().permissions).toContain('faq.read'));
});
