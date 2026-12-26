import { Navigate, Outlet } from 'react-router';

import { useInitialRoute, usePermissions, useSession, type Permission } from '@/auth';

/** "/" and any blocked link lead to the first screen the person can see. */
export function GoToStart() {
  return <Navigate to={useInitialRoute()} replace />;
}

export function WithSession() {
  const active = useSession(({ status }) => status === 'active');
  return active ? <Outlet /> : <GoToStart />;
}

export function WithoutSession() {
  const active = useSession(({ status }) => status === 'active');
  if (active) return <GoToStart />;
  return (
    <main>
      <Outlet />
    </main>
  );
}

/** One of the permissions is enough. It also protects what is opened with a direct link. */
export function WithPermission({ anyOf }: { anyOf: Permission[] }) {
  const { canAny } = usePermissions();
  return canAny(...anyOf) ? <Outlet /> : <GoToStart />;
}
