import type { BusinessHours } from '@/appointments/domain/businessHours';
import type { Business } from '@/business/domain/business';
import type { FaqItem } from '@/faq/domain/faqItem';
import type { Service } from '@/services/domain/service';

import { TEST_ACCOUNTS } from './accounts';
import { BARBERSHOP_FAQ, SPA_FAQ } from './faq';
import { createBarbershopServices, createSpaServices } from './services';

export interface BusinessSeed {
  business: Business;
  businessHours: BusinessHours;
  /** Goes before the ids of its data. */
  idPrefix: string;
  /** The first client is the one with the test account. */
  people: { admin: string; clients: string[] };
  /** The ones used to sign in while developing. */
  testAccounts: Record<'admin' | 'client', { email: string; password: string }>;
  createServices: () => Service[];
  /** What clients write when booking. The empty ones are the most common. */
  comments: string[];
  faq: FaqItem[];
}

const BARBERSHOP: BusinessSeed = {
  business: {
    id: 'business-1',
    code: 'BARBERIA-CENTRAL',
    name: 'Barbería Central',
    tagline: 'Tu corte, a la hora que elijas',
    logo: null,
    theme: { mode: 'DARK', primary: '#d9202b', onPrimary: '#ffffff' },
  },
  businessHours: {
    days: [1, 2, 3, 4, 5, 6],
    opensAt: '08:00',
    closesAt: '18:00',
    slotMinutes: 30,
    maxBookingDays: 90,
  },
  idPrefix: '',
  people: {
    admin: 'Carolina Duarte',
    clients: [
      'Andrés Molina',
      'Laura Gómez',
      'Santiago Peña',
      'Camila Restrepo',
      'Julián Cárdenas',
      'Mateo Suárez',
      'Valentina Ortiz',
      'Felipe Navarro',
      'Óscar Benavides',
      'Daniela Quintero',
      'Sebastián Mejía',
      'Nicolás Arango',
      'Paula Cifuentes',
      'Ricardo Salcedo',
      'Tomás Echeverri',
      'Manuela Zapata',
      'Hernán Bautista',
      'Iván Castellanos',
      'Gabriel Londoño',
      'Mariana Duque',
      'Esteban Rojas',
      'Cristian Vargas',
      'Sara Montoya',
      'Álvaro Pineda',
    ],
  },
  testAccounts: { admin: TEST_ACCOUNTS.admin, client: TEST_ACCOUNTS.client },
  createServices: createBarbershopServices,
  comments: ['', '', '', 'Degradado bajo.', 'Es para un evento.', 'Vengo con mi hijo.'],
  faq: BARBERSHOP_FAQ,
};

const SPA: BusinessSeed = {
  business: {
    id: 'business-2',
    code: 'SPA-ROSA',
    name: 'Spa Rosa',
    tagline: 'Un rato para ti',
    logo: null,
    theme: { mode: 'LIGHT', primary: '#db2777', onPrimary: '#ffffff' },
  },
  businessHours: {
    days: [2, 3, 4, 5, 6],
    opensAt: '09:00',
    closesAt: '19:00',
    slotMinutes: 30,
    maxBookingDays: 60,
  },
  idPrefix: 'spa-',
  people: {
    admin: 'Rosa Villamizar',
    clients: [
      'Natalia Herrera',
      'Verónica Salas',
      'Diana Pardo',
      'Lucía Ferreira',
      'Marcela Ospina',
      'Jorge Acevedo',
      'Adriana Lozano',
      'Beatriz Cuéllar',
      'Samuel Correa',
      'Ximena Rincón',
    ],
  },
  testAccounts: { admin: TEST_ACCOUNTS.spaAdmin, client: TEST_ACCOUNTS.spaClient },
  createServices: createSpaServices,
  comments: ['', '', '', 'Tengo la piel sensible.', 'Es un regalo.', 'Prefiero presión suave.'],
  faq: SPA_FAQ,
};

export const BUSINESS_SEEDS = [BARBERSHOP, SPA];
