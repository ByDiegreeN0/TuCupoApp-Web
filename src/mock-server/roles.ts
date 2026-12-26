import type { Permission } from '@/auth/domain/permissions';

export type MockRole = 'ADMIN' | 'CLIENT';

/** What each role can do. In production this table lives in the backend. */
export const PERMISSIONS_BY_ROLE: Record<MockRole, Permission[]> = {
  ADMIN: [
    'dashboard.read',
    'clients.read',
    'services.read',
    'services.write',
    'appointments.read',
    'appointments.write',
    'account.read',
    'account.write',
  ],
  CLIENT: [
    'services.read',
    'appointments.own.read',
    'appointments.own.create',
    'appointments.own.cancel',
    'account.read',
    'account.write',
    'faq.read',
  ],
};
