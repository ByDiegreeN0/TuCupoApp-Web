import { render, screen } from '@testing-library/react';

import { useSession } from '../application/useSession';
import { Can } from './Can';

const withPermissions = (permissions: ReturnType<typeof useSession.getState>['permissions']) =>
  useSession.setState({ status: 'active', permissions });

const Secret = <p>secret</p>;

it('shows the content with the permission', () => {
  withPermissions(['services.write']);
  render(<Can permission="services.write">{Secret}</Can>);
  expect(screen.getByText('secret')).toBeInTheDocument();
});

it('hides it without the permission and shows the fallback', () => {
  withPermissions(['services.read']);
  render(
    <Can permission="services.write" fallback={<p>something else</p>}>
      {Secret}
    </Can>,
  );
  expect(screen.queryByText('secret')).not.toBeInTheDocument();
  expect(screen.getByText('something else')).toBeInTheDocument();
});

it('hides it while permissions have not loaded', () => {
  withPermissions(null);
  render(<Can permission="services.write">{Secret}</Can>);
  expect(screen.queryByText('secret')).not.toBeInTheDocument();
});

it('with several permissions, one is enough', () => {
  withPermissions(['appointments.own.cancel']);
  render(<Can permission={['appointments.write', 'appointments.own.cancel']}>{Secret}</Can>);
  expect(screen.getByText('secret')).toBeInTheDocument();
});
