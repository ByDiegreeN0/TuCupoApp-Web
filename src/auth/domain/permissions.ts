/** Catalog of permissions the app understands. Any other value is ignored. */
export const PERMISSIONS = [
  'dashboard.read',
  'clients.read',
  'services.read',
  'services.write',
  'appointments.read',
  'appointments.write',
  'appointments.own.read',
  'appointments.own.create',
  'appointments.own.cancel',
  'account.read',
  'account.write',
  'faq.read',
] as const;

export type Permission = (typeof PERMISSIONS)[number];

/** null or undefined means "not loaded yet" and equals having no permission. */
export type GrantedPermissions = readonly string[] | null | undefined;

function isKnown(value: unknown): value is Permission {
  return (PERMISSIONS as readonly unknown[]).includes(value);
}

export function hasPermission(granted: GrantedPermissions, permission: string): boolean {
  return isKnown(permission) && (granted?.includes(permission) ?? false);
}

export function hasAnyPermission(
  granted: GrantedPermissions,
  permissions: readonly string[],
): boolean {
  return permissions.some((permission) => hasPermission(granted, permission));
}

/** Cleans up what the backend sends before storing it in the session. */
export function normalizePermissions(response: unknown): Permission[] {
  if (!Array.isArray(response)) return [];
  return [...new Set(response.filter(isKnown))];
}
