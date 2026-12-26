import { hasPermission, type Permission, type GrantedPermissions } from './permissions';

/** First tab according to what the person can see, in order of importance. */
const DESTINATIONS = [
  ['dashboard.read', 'dashboard'],
  ['appointments.own.read', 'home'],
  ['services.read', 'services'],
] as const satisfies readonly (readonly [Permission, string])[];

export function initialTab(permissions: GrantedPermissions) {
  return (
    DESTINATIONS.find(([permission]) => hasPermission(permissions, permission))?.[1] ?? 'account'
  );
}
