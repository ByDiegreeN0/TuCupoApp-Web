import { vi } from 'vitest';
import { AppError } from '@/shared/domain/errors';
import { credentials } from '@/shared/infrastructure/credentials';

import type { PermissionsResponse } from '../domain/session';
import { createSession } from './session';

const access: PermissionsResponse = {
  user: { id: 'u1', name: 'Ana', email: 'ana@correo.co', phone: '300', photo: null },
  roles: ['CLIENT'],
  permissions: ['faq.read', 'root.all'],
  business: {
    id: 'b1',
    code: 'SPA-ROSA',
    name: 'Spa Rosa',
    tagline: '',
    logo: null,
    theme: { mode: 'LIGHT', primary: '#db2777', onPrimary: '#ffffff' },
  },
};

function prepare({ saved = null as string | null, permissions = async () => access } = {}) {
  let token = saved;
  const clearData = vi.fn();
  const business = { restore: vi.fn(async () => {}), remember: vi.fn() };
  const tokens = {
    read: async () => token,
    save: async (value: string) => void (token = value),
    clear: async () => void (token = null),
  };
  const session = createSession({
    auth: {
      signIn: async () => ({ ...access, token: 'nuevo' }),
      signUp: async () => ({ ...access, token: 'nuevo' }),
      signOut: async () => {
        throw new AppError('NETWORK');
      },
    },
    permissions: { get: permissions },
    tokens,
    business,
    clearData,
  });
  return { session, clearData, business, tokens, savedToken: () => token };
}

beforeEach(() => credentials.set(null));

it('starts loading and without permissions', () => {
  const { session } = prepare();
  expect(session.getState()).toMatchObject({ status: 'loading', permissions: null });
});

it('without a saved token it is anonymous', async () => {
  const { session } = prepare();
  await session.getState().restore();
  expect(session.getState()).toMatchObject({ status: 'anonymous', user: null, permissions: null });
});

it('with a saved token it requests permissions and discards unknown ones', async () => {
  const { session } = prepare({ saved: 'viejo' });
  await session.getState().restore();
  expect(session.getState()).toMatchObject({ status: 'active', permissions: ['faq.read'] });
  expect(credentials.token()).toBe('viejo');
});

it('if the token is no longer valid, it is cleared and the session is anonymous', async () => {
  const { session, savedToken } = prepare({
    saved: 'viejo',
    permissions: async () => {
      throw new AppError('UNAUTHENTICATED');
    },
  });
  await session.getState().restore();
  expect(session.getState().status).toBe('anonymous');
  expect(savedToken()).toBeNull();
});

it('if the network fails it keeps the token to retry', async () => {
  const { session, savedToken } = prepare({
    saved: 'viejo',
    permissions: async () => {
      throw new AppError('NETWORK');
    },
  });
  await session.getState().restore();
  expect(session.getState()).toMatchObject({
    status: 'error',
    error: 'NETWORK',
    permissions: null,
  });
  expect(savedToken()).toBe('viejo');
});

it('signing in saves the token; signing out clears everything even if the network fails', async () => {
  const { session, savedToken, clearData } = prepare();
  await session.getState().signIn({ email: 'a', password: 'b' });
  expect(session.getState().status).toBe('active');
  expect(savedToken()).toBe('nuevo');
  clearData.mockClear();

  await session.getState().signOut();
  expect(session.getState()).toMatchObject({ status: 'anonymous', user: null, permissions: null });
  expect(savedToken()).toBeNull();
  expect(credentials.token()).toBeNull();
  expect(clearData).toHaveBeenCalledTimes(1);
});

it('an account that cannot open its session can still sign out', async () => {
  const { session, savedToken } = prepare({
    saved: 'viejo',
    permissions: async () => {
      throw new AppError('FORBIDDEN');
    },
  });
  await session.getState().restore();
  expect(session.getState()).toMatchObject({ status: 'error', error: 'FORBIDDEN' });
  await session.getState().signOut();
  expect(session.getState()).toMatchObject({ status: 'anonymous', error: null });
  expect(savedToken()).toBeNull();
});

describe('the business of the account', () => {
  it('is known before the session is active, so the screens open with its colors', async () => {
    const { session, business } = prepare({ saved: 'viejo' });
    business.remember.mockImplementation(() => {
      expect(session.getState().status).not.toBe('active');
    });
    await session.getState().restore();
    await session.getState().signOut();
    await session.getState().signIn({ email: 'a', password: 'b' });
    expect(business.remember.mock.calls).toEqual([[access.business], [access.business]]);
  });

  it('shows the last one while the backend answers', async () => {
    const { session, business } = prepare({
      saved: 'viejo',
      permissions: async () => {
        expect(business.restore).toHaveBeenCalledTimes(1);
        throw new AppError('NETWORK');
      },
    });
    await session.getState().restore();
    expect(session.getState().status).toBe('error');
    expect(business.remember).not.toHaveBeenCalled();
  });

  it('signing in clears what the previous person may have left in memory', async () => {
    const { session, clearData } = prepare();
    clearData.mockImplementation(() => expect(session.getState().status).not.toBe('active'));
    await session.getState().signIn({ email: 'a', password: 'b' });
    expect(clearData).toHaveBeenCalledTimes(1);
  });
});

describe('when another tab changes the session', () => {
  it('forgets the previous person before opening the session of the next one', async () => {
    const next: PermissionsResponse = {
      ...access,
      user: { ...access.user, id: 'u2', name: 'Luz' },
    };
    let answer = access;
    const { session, clearData } = prepare({ saved: 'viejo', permissions: async () => answer });
    await session.getState().restore();
    clearData.mockClear();
    clearData.mockImplementation(() => expect(session.getState().user).toBeNull());

    answer = next;
    await session.getState().restore();
    expect(clearData).toHaveBeenCalled();
    expect(session.getState().user?.name).toBe('Luz');
  });

  it('signed out there, nothing of the person stays here', async () => {
    let saved: string | null = 'viejo';
    const { session, clearData, tokens } = prepare({ saved });
    tokens.read = async () => saved;
    await session.getState().restore();
    clearData.mockClear();

    saved = null;
    await session.getState().restore();
    expect(session.getState()).toMatchObject({ status: 'anonymous', user: null });
    expect(credentials.token()).toBeNull();
    expect(clearData).toHaveBeenCalled();
  });

  it('ignores the answer for the previous person if it arrives after the next one', async () => {
    const next: PermissionsResponse = {
      ...access,
      user: { ...access.user, id: 'u2', name: 'Luz' },
    };
    let respond: (response: PermissionsResponse) => void = () => {};
    const answers = [
      () => new Promise<PermissionsResponse>((resolve) => (respond = resolve)),
      async () => next,
    ];
    const { session } = prepare({ saved: 'viejo', permissions: () => answers.shift()!() });
    const first = session.getState().restore();
    await vi.waitFor(() => expect(answers).toHaveLength(1));
    await session.getState().restore();

    respond(access);
    await first;
    expect(session.getState().user?.name).toBe('Luz');
  });

  it('a late refusal of the previous session does not close the next one', async () => {
    let refuse: (error: Error) => void = () => {};
    const answers = [
      () => new Promise<PermissionsResponse>((_, reject) => (refuse = reject)),
      async () => access,
    ];
    const { session, savedToken } = prepare({
      saved: 'viejo',
      permissions: () => answers.shift()!(),
    });
    const first = session.getState().restore();
    await vi.waitFor(() => expect(answers).toHaveLength(1));
    await session.getState().restore();

    refuse(new AppError('UNAUTHENTICATED'));
    await first;
    expect(session.getState().status).toBe('active');
    expect(savedToken()).toBe('viejo');
  });
});

describe('refresh', () => {
  async function active(next: () => Promise<PermissionsResponse>) {
    let answer = async () => access;
    const prepared = prepare({ saved: 'viejo', permissions: () => answer() });
    await prepared.session.getState().restore();
    answer = next;
    return prepared;
  }

  it('applies the permissions that changed, without going through loading', async () => {
    const renamed = { ...access.business, name: 'Spa Rosa Norte' };
    const { session, business } = await active(async () => ({
      ...access,
      permissions: ['account.read'],
      business: renamed,
    }));
    const states: string[] = [];
    session.subscribe(({ status }) => states.push(status));
    await session.getState().refresh();
    expect(session.getState().permissions).toEqual(['account.read']);
    expect(states).toEqual(['active']);
    expect(business.remember).toHaveBeenLastCalledWith(renamed);
  });

  it('keeps the session as it was if the network fails', async () => {
    const { session } = await active(async () => {
      throw new AppError('NETWORK');
    });
    await session.getState().refresh();
    expect(session.getState()).toMatchObject({ status: 'active', permissions: ['faq.read'] });
  });

  it('closes the session if it is no longer valid', async () => {
    const { session, savedToken } = await active(async () => {
      throw new AppError('UNAUTHENTICATED');
    });
    await session.getState().refresh();
    expect(session.getState().status).toBe('anonymous');
    expect(savedToken()).toBeNull();
  });

  it('ignores an answer that arrives after signing out', async () => {
    let respond: (response: PermissionsResponse) => void = () => {};
    const { session, business } = await active(() => new Promise((resolve) => (respond = resolve)));
    business.remember.mockClear();
    const refreshing = session.getState().refresh();
    await session.getState().signOut();
    respond(access);
    await refreshing;
    expect(business.remember).not.toHaveBeenCalled();
    expect(session.getState()).toMatchObject({ status: 'anonymous', permissions: null });
  });

  it('does nothing without a session', async () => {
    const permissions = vi.fn(async () => access);
    const { session } = prepare({ permissions });
    await session.getState().restore();
    await session.getState().refresh();
    expect(permissions).not.toHaveBeenCalled();
  });
});
