/** Opens the REAL routes of src/app by direct link, with each kind of user's session. */
import { act, screen, waitFor } from '@testing-library/react';

import { useSession } from '@/auth';
import { TEST_ACCOUNTS, mockServer } from '@/mock-server';
import { queryClient } from '@/shared/infrastructure/queryClient';
import { openRoute, press, queryControls } from '@/shared/testing/app';
import { texts } from '@/shared/texts/es';

type Who = keyof typeof TEST_ACCOUNTS | null;

let app: Awaited<ReturnType<typeof openRoute>>;
const currentPath = () => app.path();

async function open(url: string, who: Who) {
  mockServer.network.latency = [0, 0];
  const { signOut, signIn } = useSession.getState();
  await signOut();
  if (who) await signIn(TEST_ACCOUNTS[who]);
  app = await openRoute(url);
}

afterEach(async () => {
  await act(async () => useSession.getState().signOut());
  queryClient.clear();
});

describe('without a session', () => {
  it.each(['/', '/dashboard', '/home', '/clients/client-1', '/appointments/appointment-1'])(
    '%s leads to sign-in',
    async (url) => {
      await open(url, null);
      await waitFor(() => expect(currentPath()).toBe('/sign-in'));
    },
  );
});

describe('as client', () => {
  it('starts on the home screen and sees only the allowed tabs', async () => {
    await open('/', 'client');
    await waitFor(() => expect(currentPath()).toBe('/home'));
    const { tabs } = texts;
    for (const name of [tabs.home, tabs.services, tabs.faq, tabs.account]) {
      expect(screen.getByRole('link', { name })).toBeInTheDocument();
    }
    expect(queryControls(tabs.dashboard)).toHaveLength(0);
    expect(queryControls(tabs.clients)).toHaveLength(0);
  });

  it.each([
    '/dashboard',
    '/clients',
    '/clients/client-2',
    '/services/new',
    '/services/service-1',
    '/appointments/appointment-1/edit',
  ])('cannot open %s by link', async (url) => {
    await open(url, 'client');
    await waitFor(() => expect(currentPath()).toBe('/home'));
  });

  it.each([
    '/book',
    '/services',
    '/questions',
    '/account',
    '/account/edit',
    '/appointments/appointment-1',
  ])('can open %s', async (url) => {
    await open(url, 'client');
    expect(currentPath()).toBe(url);
  });
});

describe('as administrator', () => {
  it('starts on the dashboard and sees only the allowed tabs', async () => {
    await open('/', 'admin');
    await waitFor(() => expect(currentPath()).toBe('/dashboard'));
    const { tabs } = texts;
    for (const name of [tabs.dashboard, tabs.clients, tabs.services, tabs.account]) {
      expect(screen.getByRole('link', { name })).toBeInTheDocument();
    }
    expect(queryControls(tabs.home)).toHaveLength(0);
    expect(queryControls(tabs.faq)).toHaveLength(0);
  });

  it.each(['/home', '/book', '/questions'])('cannot open %s by link', async (url) => {
    await open(url, 'admin');
    await waitFor(() => expect(currentPath()).toBe('/dashboard'));
  });

  it.each(['/clients/client-2', '/services/new', '/appointments/appointment-1/edit'])(
    'can open %s',
    async (url) => {
      await open(url, 'admin');
      expect(currentPath()).toBe(url);
    },
  );
});

it('signing out leaves the protected screen', async () => {
  await open('/clients', 'admin');
  expect(currentPath()).toBe('/clients');
  await act(async () => useSession.getState().signOut());
  await waitFor(() => expect(currentPath()).toBe('/sign-in'));
});

it.each([
  ['client', '/home'],
  ['admin', '/dashboard'],
] as const)('signing in as %s opens %s', async (who, destination) => {
  await open('/sign-up', null);
  expect(currentPath()).toBe('/sign-up');
  await act(async () => useSession.getState().signIn(TEST_ACCOUNTS[who]));
  await waitFor(() => expect(currentPath()).toBe(destination));
});

it.each([
  ['client', '/home'],
  ['admin', '/dashboard'],
] as const)('the arrow of a direct link takes %s to %s', async (who, destination) => {
  await open('/appointments/appointment-1', who);
  expect(currentPath()).toBe('/appointments/appointment-1');
  await press(texts.common.goBack);
  await waitFor(() => expect(currentPath()).toBe(destination));
});

it('an address that does not exist says so, in the page and in the tab', async () => {
  await open('/no-existe', 'client');
  expect(await screen.findByText(texts.notFound.title)).toBeInTheDocument();
  expect(document.title).toBe(`${texts.notFound.title} · Barbería Central`);
  await press(texts.notFound.go);
  await waitFor(() => expect(currentPath()).toBe('/home'));
});

it('each screen has its own title and the focus moves to it', async () => {
  await open('/home', 'client');
  await press(texts.tabs.services);
  const title = await screen.findByRole('heading', { level: 1, name: texts.services.title });
  expect(title).toHaveFocus();
  expect(document.title).toBe(`${texts.services.title} · Barbería Central`);
  expect(screen.getByRole('link', { current: 'page' })).toHaveTextContent(texts.tabs.services);
});
