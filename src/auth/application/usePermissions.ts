import { hasAnyPermission, hasPermission, type Permission } from '../domain/permissions';
import { useSession } from './useSession';

/** The only way to decide what is shown: by permission, never by role name. */
export function usePermissions() {
  const permissions = useSession((session) => session.permissions);
  return {
    loading: permissions === null,
    can: (permission: Permission) => hasPermission(permissions, permission),
    canAny: (...list: Permission[]) => hasAnyPermission(permissions, list),
  };
}
