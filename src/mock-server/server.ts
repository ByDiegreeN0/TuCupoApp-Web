/**
 * Fake backend.
 *
 * Receives the token on every call, validates permissions and applies the business
 * rules, just as the real backend will. Data lives in memory: it is kept while
 * the app is open and goes back to the seed on restart.
 * With VITE_DATA_SOURCE=api it does not run (see README.md).
 */
import { hasAnyPermission, hasPermission, type Permission } from '@/auth/domain/permissions';
import type {
  Credentials,
  SignUpData,
  AuthResponse,
  PermissionsResponse,
} from '@/auth/domain/session';
import type { Appointment, AppointmentWithDetails } from '@/appointments/domain/appointment';
import { availableTimes, type BusinessHours } from '@/appointments/domain/businessHours';
import {
  cancelAppointment,
  completeAppointment,
  editAppointment,
  validateSchedule,
} from '@/appointments/domain/rules';
import type {
  AvailabilityQuery,
  AppointmentFilters,
  NewAppointment,
} from '@/appointments/domain/AppointmentRepository';
import type { Business } from '@/business/domain/business';
import type { Client, ClientDetails } from '@/clients/domain/client';
import type { ClientFilters } from '@/clients/domain/ClientRepository';
import { AppError } from '@/shared/domain/errors';
import { PAGE_SIZE, type Page } from '@/shared/domain/page';
import { toDayKey, minutesOfDay, addMinutes } from '@/shared/utils/dates';
import { matches } from '@/shared/utils/text';
import type { ProfileData, Profile } from '@/account/domain/profile';
import type {
  Grouping,
  SummaryQuery,
  StatusCounts,
  SeriesPoint,
  AppointmentsSummary,
} from '@/dashboard/domain/summary';
import type { FaqItem } from '@/faq/domain/faqItem';
import type { ServiceFilters } from '@/services/domain/ServiceRepository';
import type { ServiceData, RemovalResult, Service } from '@/services/domain/service';

import { respond, type NetworkSettings } from './network';
import { PERMISSIONS_BY_ROLE } from './roles';
import { createAppointments } from './seeds/appointments';
import { createAccounts, type Account } from './seeds/accounts';
import { BUSINESS_SEEDS } from './seeds/businesses';

export { TEST_ACCOUNTS } from './seeds/accounts';

interface Options {
  now?: () => Date;
  latency?: [number, number];
  errorRate?: number;
}

export type Token = string | null;

/** Everything a business owns. */
interface BusinessData {
  business: Business;
  businessHours: BusinessHours;
  services: Service[];
  appointments: Appointment[];
  faq: FaqItem[];
}

/** Who is asking and the data of their business: the only data an operation can reach. */
interface Member {
  account: Account;
  own: BusinessData;
}

const COUNTER = {
  COMPLETED: 'completed',
  PENDING: 'pending',
  CANCELED: 'canceled',
} as const;

export function createMockServer(options: Options = {}) {
  const now = options.now ?? (() => new Date());
  const network: NetworkSettings = {
    latency: options.latency ?? [250, 700],
    errorRate: options.errorRate ?? 0,
    failing: false,
  };

  // ----------------------------------------------------------------- Data
  /** From every business: an email belongs to a single account. */
  const accounts: Account[] = [];
  const businesses: BusinessData[] = BUSINESS_SEEDS.map((seed) => {
    const people = createAccounts(seed, toDayKey(now()));
    const services = seed.createServices();
    const { business, businessHours, faq } = seed;
    accounts.push(...people);
    return {
      business,
      businessHours,
      faq,
      services,
      appointments: createAppointments({ ...seed, now: now(), accounts: people, services }),
    };
  });
  let sequence = 0;
  const newId = (type: string) => `${type}-n${(sequence += 1)}`;

  // ------------------------------------------------------------- Security
  /** The token carries the account id so the session survives an app restart. */
  const closedTokens = new Set<string>();

  const businessOf = ({ businessId }: Account): BusinessData =>
    businesses.find(({ business }) => business.id === businessId)!;

  function authenticate(token: Token): Member {
    const id = token && !closedTokens.has(token) ? /^mock\.(.+)\.\d+$/.exec(token)?.[1] : null;
    const account = accounts.find((candidate) => candidate.id === id);
    if (!account) throw new AppError('UNAUTHENTICATED');
    return { account, own: businessOf(account) };
  }

  /** Requires a session and at least one of the permissions. */
  function authorize(token: Token, ...permissions: Permission[]): Member {
    const member = authenticate(token);
    if (!hasAnyPermission(PERMISSIONS_BY_ROLE[member.account.role], permissions))
      throw new AppError('FORBIDDEN');
    return member;
  }

  const can = ({ account }: Member, permission: Permission) =>
    hasPermission(PERMISSIONS_BY_ROLE[account.role], permission);

  // -------------------------------------------------------------- Queries
  function findById<T extends { id: string }>(list: T[], id: string): T {
    const found = list.find((item) => item.id === id);
    if (!found) throw new AppError('NOT_FOUND');
    return found;
  }

  function paginate<T>(list: T[], page = 1): Page<T> {
    const from = (page - 1) * PAGE_SIZE;
    const items = list.slice(from, from + PAGE_SIZE);
    return { items, page, pageSize: PAGE_SIZE, total: list.length };
  }

  /** Clients type the code by hand: case and spaces around it do not matter. */
  function businessByCode(code: string): Business {
    const wanted = code.trim().toUpperCase();
    const found = businesses.find(({ business }) => business.code === wanted);
    if (!found) throw new AppError('NOT_FOUND');
    return found.business;
  }

  const clientsOf = ({ business }: BusinessData) =>
    accounts.filter(({ role, businessId }) => role === 'CLIENT' && businessId === business.id);

  const describeAccess = ({ account, own }: Member): PermissionsResponse => {
    const { id, name, email, phone, photo, role } = account;
    return {
      user: { id, name, email, phone, photo },
      roles: [role],
      permissions: PERMISSIONS_BY_ROLE[role],
      business: own.business,
    };
  };

  const openSession = (account: Account): AuthResponse => ({
    token: `mock.${account.id}.${(sequence += 1)}${now().getTime()}`,
    ...describeAccess({ account, own: businessOf(account) }),
  });

  const asClient = ({
    role: _role,
    password: _password,
    businessId: _businessId,
    ...client
  }: Account): Client => client;

  const toProfile = ({ id, name, email, phone, photo, birthDate }: Account): Profile => ({
    id,
    name,
    email,
    phone,
    photo,
    birthDate,
  });

  function withDetails(own: BusinessData, appointment: Appointment): AppointmentWithDetails {
    const client = findById(accounts, appointment.clientId);
    const service = findById(own.services, appointment.serviceId);
    return {
      ...appointment,
      client: {
        id: client.id,
        name: client.name,
        phone: client.phone,
        photo: client.photo,
      },
      service: { id: service.id, name: service.name, image: service.image },
    };
  }

  /** Whoever cannot see every appointment gets NOT_FOUND: its existence is not revealed. */
  function visibleAppointment(member: Member, id: string): Appointment {
    const appointment = findById(member.own.appointments, id);
    if (!can(member, 'appointments.read') && appointment.clientId !== member.account.id) {
      throw new AppError('NOT_FOUND');
    }
    return appointment;
  }

  function saveAppointment(own: BusinessData, appointment: Appointment): AppointmentWithDetails {
    own.appointments = own.appointments.map((current) =>
      current.id === appointment.id ? appointment : current,
    );
    return withDetails(own, appointment);
  }

  function bookableService(own: BusinessData, id: string): Service {
    const service = findById(own.services, id);
    if (!service.active) throw new AppError('SERVICE_INACTIVE');
    return service;
  }

  function filterAppointments(member: Member, filters: AppointmentFilters): Appointment[] {
    const { status, from, to, view, order = 'desc' } = filters;
    const clientId = can(member, 'appointments.read') ? filters.clientId : member.account.id;
    const instant = now().toISOString();
    const isUpcoming = (appointment: Appointment) =>
      appointment.status === 'PENDING' &&
      addMinutes(appointment.start, appointment.duration) > instant;
    const sign = order === 'asc' ? 1 : -1;
    return member.own.appointments
      .filter(
        (appointment) =>
          (!clientId || appointment.clientId === clientId) &&
          (!status || appointment.status === status) &&
          (!from || appointment.start >= from) &&
          (!to || appointment.start < to) &&
          (!view || isUpcoming(appointment) === (view === 'UPCOMING')),
      )
      .sort((a, b) => sign * a.start.localeCompare(b.start));
  }

  function positionInSeries(start: string, grouping: Grouping): number {
    if (grouping === 'HOUR') return Math.floor(minutesOfDay(start) / 60);
    const [, month, day] = toDayKey(start).split('-').map(Number);
    return (grouping === 'DAY' ? day : month) ?? 0;
  }

  // ------------------------------------------------------------- Endpoints
  const send = <T>(operation: () => T) => respond(network, operation);

  return {
    network,

    auth: {
      signIn: ({ email, password }: Credentials) =>
        send(() => {
          const wanted = email.trim().toLowerCase();
          const account = accounts.find((c) => c.email === wanted && c.password === password);
          if (!account) throw new AppError('INVALID_CREDENTIALS');
          return openSession(account);
        }),

      signUp: (data: SignUpData) =>
        send(() => {
          if (!data.businessCode?.trim()) throw new AppError('VALIDATION');
          const business = businessByCode(data.businessCode);
          const email = data.email.trim().toLowerCase();
          if (accounts.some((account) => account.email === email))
            throw new AppError('EMAIL_IN_USE');
          const account: Account = {
            id: newId('client'),
            role: 'CLIENT',
            businessId: business.id,
            name: data.name.trim(),
            email,
            password: data.password,
            phone: data.phone.trim(),
            photo: null,
            birthDate: null,
            notes: '',
            registeredAt: now().toISOString(),
          };
          accounts.push(account);
          return openSession(account);
        }),

      permissions: (token: Token) => send(() => describeAccess(authenticate(token))),

      signOut: (token: Token) =>
        send(() => {
          if (token) closedTokens.add(token);
        }),
    },

    businesses: {
      /** Public: it is what tells people where they are about to sign up. */
      findByCode: (code: string) => send(() => businessByCode(code)),
    },

    services: {
      list: (token: Token, { includeInactive = false }: ServiceFilters) =>
        send(() => {
          const member = authorize(token, 'services.read');
          const viewAll = includeInactive && can(member, 'services.write');
          return member.own.services.filter(({ active }) => active || viewAll);
        }),

      get: (token: Token, id: string) =>
        send(() => {
          const member = authorize(token, 'services.read');
          const service = findById(member.own.services, id);
          if (!service.active && !can(member, 'services.write')) throw new AppError('NOT_FOUND');
          return service;
        }),

      create: (token: Token, data: ServiceData) =>
        send(() => {
          const { own } = authorize(token, 'services.write');
          const service: Service = { ...data, id: newId('service') };
          own.services = [service, ...own.services];
          return service;
        }),

      update: (token: Token, id: string, data: ServiceData) =>
        send(() => {
          const { own } = authorize(token, 'services.write');
          const service: Service = { ...findById(own.services, id), ...data, id };
          own.services = own.services.map((current) => (current.id === id ? service : current));
          return service;
        }),

      remove: (token: Token, id: string) =>
        send((): { result: RemovalResult } => {
          const { own } = authorize(token, 'services.write');
          findById(own.services, id);
          if (own.appointments.some(({ serviceId }) => serviceId === id)) {
            own.services = own.services.map((s) => (s.id === id ? { ...s, active: false } : s));
            return { result: 'DEACTIVATED' };
          }
          own.services = own.services.filter((service) => service.id !== id);
          return { result: 'DELETED' };
        }),
    },

    appointments: {
      list: (token: Token, filters: AppointmentFilters) =>
        send(() => {
          const member = authorize(token, 'appointments.read', 'appointments.own.read');
          const page = paginate(filterAppointments(member, filters), filters.page);
          return { ...page, items: page.items.map((item) => withDetails(member.own, item)) };
        }),

      get: (token: Token, id: string) =>
        send(() => {
          const member = authorize(token, 'appointments.read', 'appointments.own.read');
          return withDetails(member.own, visibleAppointment(member, id));
        }),

      create: (token: Token, { serviceId, start, description }: NewAppointment) =>
        send(() => {
          const { account, own } = authorize(token, 'appointments.own.create');
          const { appointments, businessHours } = own;
          // The first answer may have been lost on the way: asking again is not a conflict.
          const repeated = appointments.find(
            (appointment) =>
              appointment.clientId === account.id &&
              appointment.serviceId === serviceId &&
              appointment.start === start &&
              appointment.status === 'PENDING',
          );
          if (repeated) return withDetails(own, repeated);
          const { duration, price } = bookableService(own, serviceId);
          validateSchedule({ start, duration }, { appointments, businessHours, now: now() });
          const date = now().toISOString();
          const appointment: Appointment = {
            id: newId('appointment'),
            clientId: account.id,
            serviceId,
            start,
            duration,
            price,
            status: 'PENDING',
            description: description.trim(),
            cancellationReason: null,
            createdAt: date,
            updatedAt: date,
            history: [{ date, action: 'CREATED', author: account.name, detail: null }],
          };
          own.appointments = [...appointments, appointment];
          return withDetails(own, appointment);
        }),

      edit: (token: Token, id: string, changes: Partial<NewAppointment>) =>
        send(() => {
          const { account, own } = authorize(token, 'appointments.write');
          const { appointments, businessHours } = own;
          const appointment = findById(appointments, id);
          const changesService =
            changes.serviceId !== undefined && changes.serviceId !== appointment.serviceId;
          const service = changesService ? bookableService(own, changes.serviceId!) : null;
          const complete = service
            ? { ...changes, duration: service.duration, price: service.price }
            : changes;
          const edited = editAppointment(appointment, complete, {
            author: account.name,
            now: now(),
          });
          const changesSchedule =
            edited.start !== appointment.start || edited.duration !== appointment.duration;
          if (changesSchedule)
            validateSchedule(edited, { appointments, businessHours, now: now() });
          return saveAppointment(own, edited);
        }),

      complete: (token: Token, id: string) =>
        send(() => {
          const { account, own } = authorize(token, 'appointments.write');
          const context = { author: account.name, now: now() };
          return saveAppointment(own, completeAppointment(findById(own.appointments, id), context));
        }),

      cancel: (token: Token, id: string, reason: string) =>
        send(() => {
          const member = authorize(token, 'appointments.write', 'appointments.own.cancel');
          const context = { author: member.account.name, now: now(), reason };
          return saveAppointment(
            member.own,
            cancelAppointment(visibleAppointment(member, id), context),
          );
        }),

      businessHours: (token: Token) => send(() => authenticate(token).own.businessHours),

      availability: (token: Token, { day, serviceId, excludeAppointmentId }: AvailabilityQuery) =>
        send(() => {
          const member = authorize(token, 'appointments.own.create', 'appointments.write');
          const { services, appointments, businessHours } = member.own;
          const service = findById(services, serviceId);
          const edited = excludeAppointmentId && visibleAppointment(member, excludeAppointmentId);
          // An appointment keeps its own duration until it changes service.
          const keepsService = edited && edited.serviceId === serviceId;
          if (!keepsService && !service.active) throw new AppError('SERVICE_INACTIVE');
          const { duration } = keepsService ? edited : service;
          return availableTimes({
            day,
            duration,
            businessHours,
            appointments,
            now: now(),
            excludeId: excludeAppointmentId,
          });
        }),
    },

    clients: {
      list: (token: Token, { search = '', page }: ClientFilters) =>
        send(() => {
          const { own } = authorize(token, 'clients.read');
          const found = clientsOf(own)
            .filter((c) => matches(`${c.name} ${c.email} ${c.phone}`, search))
            .sort((a, b) => a.name.localeCompare(b.name, 'es'))
            .map(asClient);
          return paginate(found, page);
        }),

      get: (token: Token, id: string) =>
        send((): ClientDetails => {
          const { own } = authorize(token, 'clients.read');
          const account = findById(clientsOf(own), id);
          // One can be completed ahead of time: it becomes a visit when its hour comes.
          const instant = now().toISOString();
          const visits = own.appointments
            .filter(
              ({ clientId, status, start }) =>
                clientId === id && status === 'COMPLETED' && start <= instant,
            )
            .map(({ start }) => start)
            .sort();
          return {
            ...asClient(account),
            totalVisits: visits.length,
            lastVisit: visits.at(-1) ?? null,
          };
        }),
    },

    dashboard: {
      get: (token: Token, { from, to, grouping }: SummaryQuery) =>
        send((): AppointmentsSummary => {
          const member = authorize(token, 'dashboard.read');
          const inPeriod = filterAppointments(member, { from, to });
          const totals: StatusCounts = { completed: 0, pending: 0, canceled: 0 };
          const points = new Map<number, SeriesPoint>();
          for (const appointment of inPeriod) {
            const position = positionInSeries(appointment.start, grouping);
            const point = points.get(position) ?? {
              position,
              completed: 0,
              pending: 0,
              canceled: 0,
            };
            point[COUNTER[appointment.status]] += 1;
            totals[COUNTER[appointment.status]] += 1;
            points.set(position, point);
          }
          const series = [...points.values()].sort((a, b) => a.position - b.position);
          return { totals: { booked: inPeriod.length, ...totals }, series };
        }),
    },

    account: {
      get: (token: Token) => send(() => toProfile(authorize(token, 'account.read').account)),

      update: (token: Token, data: ProfileData) =>
        send(() => {
          const { account } = authorize(token, 'account.write');
          const { name, phone, photo, birthDate } = data;
          Object.assign(account, { name, phone, photo, birthDate });
          return toProfile(account);
        }),
    },

    faq: {
      list: (token: Token) => send(() => authorize(token, 'faq.read').own.faq),
    },

    images: {
      /** No real storage: the "address" is the local file's own. */
      upload: (token: Token, localUri: string) =>
        send(() => {
          authorize(token, 'services.write', 'account.write');
          return localUri;
        }),
    },
  };
}

export type MockServer = ReturnType<typeof createMockServer>;
