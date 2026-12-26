import type { PropsWithChildren, ReactNode } from 'react';

import { usePermissions } from '../application/usePermissions';
import type { Permission } from '../domain/permissions';

interface Props extends PropsWithChildren {
  /** One, or several when any of them is enough. */
  permission: Permission | Permission[];
  /** What to show without the permission. Nothing by default. */
  fallback?: ReactNode;
}

export function Can({ permission, fallback = null, children }: Props) {
  const { canAny } = usePermissions();
  const permissions = Array.isArray(permission) ? permission : [permission];
  return <>{canAny(...permissions) ? children : fallback}</>;
}
