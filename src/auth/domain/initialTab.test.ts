import { initialTab } from './initialTab';

it.each([
  ['administration goes to the dashboard', ['dashboard.read', 'account.read'], 'dashboard'],
  ['whoever books goes to the home screen', ['appointments.own.read', 'account.read'], 'home'],
  ['with few permissions it goes to what can be seen', ['services.read'], 'services'],
  ['without any permission it stays on the account', [], 'account'],
])('%s', (_case, permissions, expected) => {
  expect(initialTab(permissions)).toBe(expected);
});
