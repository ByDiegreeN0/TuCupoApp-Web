/** One app, several businesses: signing up with a code, and switching accounts in the same browser. */
import { act, screen, waitFor } from '@testing-library/react';

import { vi } from 'vitest';

import { useSession } from '@/auth';
import { authService } from '@/auth/infrastructure/services';
import { useBusiness } from '@/business';
import { TEST_ACCOUNTS, mockServer } from '@/mock-server';
import { queryClient } from '@/shared/infrastructure/queryClient';
import { findControl, openRoute, press, queryControls, write } from '@/shared/testing/app';
import { texts } from '@/shared/texts/es';

const { account, auth, business } = texts;

beforeEach(() => {
  mockServer.network.latency = [0, 0];
  useBusiness.setState({ business: null });
});

afterEach(async () => {
  mockServer.network.failing = false;
  await act(async () => useSession.getState().signOut());
  queryClient.clear();
});

async function sendCode(code: string) {
  await write(business.code, code);
  await press(business.continue);
}

describe('sign-up', () => {
  it('asks for the code, shows the business and creates the account in it', async () => {
    const { path } = await openRoute('/sign-in');
    expect(await screen.findByText(auth.appName)).toBeInTheDocument();
    await press(auth.createAccount);

    await sendCode('spa-rosa');
    expect((await screen.findAllByText('Spa Rosa')).length).toBeGreaterThan(0);
    expect(document.documentElement.dataset.theme).toBe('light');

    await write(auth.name, 'Ana Ríos');
    await write(auth.email, 'ana.rios@correo.co');
    await write(auth.phone, '3001234567');
    await write(auth.password, 'secreta1');
    await write(auth.repeatPassword, 'secreta1');
    await press(auth.createAccount);

    await waitFor(() => expect(path()).toBe('/home'));
    expect(useSession.getState().user?.name).toBe('Ana Ríos');
    expect(useBusiness.getState().business?.code).toBe('SPA-ROSA');
  });

  it('explains that the code does not exist and lets try again', async () => {
    await openRoute('/sign-up');
    await press(business.continue);
    expect(await screen.findByText(texts.validation.required)).toBeInTheDocument();

    await sendCode('NO-EXISTE');
    expect(await screen.findByText(business.codeNotFound)).toBeInTheDocument();
    expect(queryControls(auth.name)).toHaveLength(0);

    await sendCode('BARBERIA-CENTRAL');
    expect(await screen.findByLabelText(auth.name)).toBeInTheDocument();
  });

  it('without connection it does not blame the code', async () => {
    await openRoute('/sign-up');
    mockServer.network.failing = true;
    await sendCode('SPA-ROSA');
    expect((await screen.findAllByText(texts.errors.NETWORK)).length).toBeGreaterThan(0);
    expect(screen.queryByText(business.codeNotFound)).not.toBeInTheDocument();
  });

  it('going back to change the code keeps what was written', async () => {
    const { path } = await openRoute('/sign-up');
    await sendCode('SPA-ROSA');
    await write(auth.name, 'Ana Ríos');
    await press(texts.common.goBack);
    expect(path()).toBe('/sign-up');
    await sendCode('BARBERIA-CENTRAL');
    expect(await screen.findByLabelText(auth.name)).toHaveValue('Ana Ríos');
    expect((await screen.findAllByText('Barbería Central')).length).toBeGreaterThan(0);
  });
});

describe('two accounts in the same browser', () => {
  it('the second one sees its own business, with nothing left of the first', async () => {
    await useSession.getState().signIn(TEST_ACCOUNTS.client);
    await openRoute('/services');
    expect(await screen.findByText('Corte clásico')).toBeInTheDocument();
    expect(document.documentElement.dataset.theme).toBe('dark');

    await act(async () => useSession.getState().signOut());
    expect(queryClient.getQueryCache().getAll()).toHaveLength(0);
    // The sign-in screen keeps the look of the last business.
    expect((await screen.findAllByText('Barbería Central')).length).toBeGreaterThan(0);

    await act(async () => useSession.getState().signIn(TEST_ACCOUNTS.spaClient));
    expect(document.documentElement.dataset.theme).toBe('light');
    await press(texts.tabs.services);
    expect(await screen.findByText('Masaje relajante')).toBeInTheDocument();
    expect(screen.queryByText('Corte clásico')).not.toBeInTheDocument();
  });

  it('an answer that arrives late does not reach the next person', async () => {
    await useSession.getState().signIn(TEST_ACCOUNTS.client);
    await useSession.getState().signOut();
    queryClient.setQueryData(['account'], { name: 'Andrés Molina' });
    await useSession.getState().signIn(TEST_ACCOUNTS.spaClient);
    expect(queryClient.getQueryData(['account'])).toBeUndefined();
  });
});

describe('another person signs in from another tab', () => {
  /** What this tab notices when another one signs in. */
  async function signInElsewhere(who: (typeof TEST_ACCOUNTS)['client']) {
    const { token } = await authService.signIn(who);
    await act(async () => {
      localStorage.setItem('session.token', token);
      window.dispatchEvent(new StorageEvent('storage', { key: 'session.token' }));
    });
  }

  it('this tab shows and edits the account of the new person', async () => {
    await useSession.getState().signIn(TEST_ACCOUNTS.client);
    await openRoute('/account');
    expect(await screen.findByText(TEST_ACCOUNTS.client.email)).toBeInTheDocument();

    await signInElsewhere(TEST_ACCOUNTS.spaClient);
    expect(await screen.findByText(TEST_ACCOUNTS.spaClient.email)).toBeInTheDocument();
    expect(screen.queryByText(TEST_ACCOUNTS.client.email)).not.toBeInTheDocument();

    await press(account.edit);
    expect(await screen.findByLabelText(account.name)).toHaveValue(
      useSession.getState().user?.name,
    );
  });
});

describe('the code in the account', () => {
  const browserHas = (abilities: { share?: unknown; clipboard?: unknown }) => {
    for (const name of ['share', 'clipboard'] as const) {
      const value = abilities[name];
      Object.defineProperty(navigator, name, { value, configurable: true });
    }
  };

  it('administration sees it and can share it', async () => {
    const share = vi.fn(async () => {});
    browserHas({ share });
    await useSession.getState().signIn(TEST_ACCOUNTS.spaAdmin);
    await openRoute('/account');
    expect(await screen.findByText('SPA-ROSA')).toBeInTheDocument();
    await press(business.share);
    expect(share).toHaveBeenCalledWith({ text: business.shareMessage('Spa Rosa', 'SPA-ROSA') });
  });

  it('without a share menu, the message is copied and it says so', async () => {
    const writeText = vi.fn(async () => {});
    browserHas({ clipboard: { writeText } });
    await useSession.getState().signIn(TEST_ACCOUNTS.spaAdmin);
    await openRoute('/account');
    await press(business.share);
    expect(writeText).toHaveBeenCalledWith(business.shareMessage('Spa Rosa', 'SPA-ROSA'));
    expect(await screen.findByText(texts.web.codeCopied)).toBeInTheDocument();
  });

  it('a client does not see it', async () => {
    await useSession.getState().signIn(TEST_ACCOUNTS.spaClient);
    await openRoute('/account');
    expect(await findControl(account.edit)).toBeInTheDocument();
    expect(screen.queryByText(business.shareTitle)).not.toBeInTheDocument();
  });
});
