import type { Client } from '@/clients/domain/client';
import { combineDayAndTime, addDays, type DayKey } from '@/shared/utils/dates';

import type { MockRole } from '../roles';
import type { BusinessSeed } from './businesses';
import { createRandom } from './random';

export interface Account extends Client {
  role: MockRole;
  businessId: string;
  password: string;
}

export const TEST_ACCOUNTS = {
  admin: { email: 'admin@demo.co', password: 'Admin123' },
  client: { email: 'cliente@demo.co', password: 'Cliente123' },
  spaAdmin: { email: 'admin.spa@demo.co', password: 'Admin123' },
  spaClient: { email: 'cliente.spa@demo.co', password: 'Cliente123' },
};

const NOTES = [
  '',
  '',
  'Prefiere que lo atiendan temprano.',
  'Alergia a productos con fragancia.',
  'Suele llegar 10 minutos antes.',
  '',
];

/** Everyone in a business. */
export function createAccounts(
  { business, idPrefix, people, testAccounts }: BusinessSeed,
  today: DayKey,
): Account[] {
  const random = createRandom(11);
  const clients = people.clients.map((name, index): Account => {
    const isDemo = index === 0;
    const user = name
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(' ', '.');
    const month = String(random.integer(1, 12)).padStart(2, '0');
    const day = String(random.integer(1, 28)).padStart(2, '0');
    return {
      id: `${idPrefix}client-${index + 1}`,
      role: 'CLIENT',
      businessId: business.id,
      name,
      email: isDemo ? testAccounts.client.email : `${user}@correo.co`,
      password: testAccounts.client.password,
      phone: `30${random.integer(0, 9)}${random.integer(1000000, 9999999)}`,
      photo: null,
      birthDate: `${random.integer(1968, 2006)}-${month}-${day}`,
      notes: random.pick(NOTES),
      registeredAt: combineDayAndTime(addDays(today, -random.integer(370, 700)), '10:00'),
    };
  });
  const admin: Account = {
    id: `${idPrefix}admin-1`,
    role: 'ADMIN',
    businessId: business.id,
    name: people.admin,
    ...testAccounts.admin,
    phone: '3105550101',
    photo: null,
    birthDate: null,
    notes: '',
    registeredAt: combineDayAndTime(addDays(today, -720), '09:00'),
  };
  return [admin, ...clients];
}
