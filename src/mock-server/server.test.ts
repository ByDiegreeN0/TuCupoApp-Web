import { intervalsOverlap } from '@/appointments/domain/overlaps';
import { isWithinBusinessHours } from '@/appointments/domain/businessHours';
import { AppError } from '@/shared/domain/errors';
import { combineDayAndTime } from '@/shared/utils/dates';

import { createMockServer, TEST_ACCOUNTS } from './server';

// Monday, December 28, 2026, 9:10 a.m. in Bogota.
const now = new Date(combineDayAndTime('2026-12-28', '09:10'));
const newServer = () => createMockServer({ now: () => now, latency: [0, 0] });

async function codeOf(promise: Promise<unknown>) {
  try {
    await promise;
    return 'NO_ERROR';
  } catch (error) {
    if (error instanceof AppError) return error.code;
    throw error;
  }
}

async function prepare() {
  const mockServer = newServer();
  const admin = (await mockServer.auth.signIn(TEST_ACCOUNTS.admin)).token;
  const client = (await mockServer.auth.signIn(TEST_ACCOUNTS.client)).token;
  const [service] = await mockServer.services.list(client, {});
  if (!service) throw new Error('The seed has no services');
  /** Working day without seed appointments. */
  const freeDay = '2027-03-01';
  return { mockServer, admin, client, service, freeDay };
}

describe('authentication', () => {
  it('returns user, roles and permissions', async () => {
    const response = await newServer().auth.signIn(TEST_ACCOUNTS.admin);
    expect(response.roles).toEqual(['ADMIN']);
    expect(response.permissions).toContain('dashboard.read');
    expect(response.token).toBeTruthy();
    expect(response.user).not.toHaveProperty('password');
  });

  it('ignores case in the email and rejects a wrong password', async () => {
    const { auth } = newServer();
    const { email, password } = TEST_ACCOUNTS.client;
    expect(await codeOf(auth.signIn({ email: email.toUpperCase(), password }))).toBe('NO_ERROR');
    expect(await codeOf(auth.signIn({ email, password: 'other' }))).toBe('INVALID_CREDENTIALS');
  });

  it('signs up as CLIENT and does not repeat emails', async () => {
    const { auth } = newServer();
    const data = {
      name: 'Ana Ríos',
      email: 'ana@correo.co',
      phone: '3001234567',
      password: 'secreta1',
      businessCode: 'BARBERIA-CENTRAL',
    };
    expect((await auth.signUp(data)).roles).toEqual(['CLIENT']);
    expect(await codeOf(auth.signUp(data))).toBe('EMAIL_IN_USE');
  });

  it('a made-up or closed token is not valid', async () => {
    const { mockServer, client } = await prepare();
    expect(await codeOf(mockServer.auth.permissions('made-up'))).toBe('UNAUTHENTICATED');
    await mockServer.auth.signOut(client);
    expect(await codeOf(mockServer.auth.permissions(client))).toBe('UNAUTHENTICATED');
  });
});

describe('permissions on the server', () => {
  it('a client cannot use what belongs to administration', async () => {
    const { mockServer, client, service } = await prepare();
    const range = {
      from: now.toISOString(),
      to: now.toISOString(),
      grouping: 'DAY' as const,
    };
    expect(await codeOf(mockServer.clients.list(client, {}))).toBe('FORBIDDEN');
    expect(await codeOf(mockServer.dashboard.get(client, range))).toBe('FORBIDDEN');
    expect(await codeOf(mockServer.services.remove(client, service.id))).toBe('FORBIDDEN');
  });

  it('a client only sees and cancels own appointments', async () => {
    const { mockServer, admin, client } = await prepare();
    const { user } = await mockServer.auth.permissions(client);
    const own = await mockServer.appointments.list(client, {});
    expect(own.items.length).toBeGreaterThan(0);
    expect(own.items.every((appointment) => appointment.clientId === user.id)).toBe(true);

    const all = await mockServer.appointments.list(admin, { status: 'PENDING' });
    const foreign = all.items.find((appointment) => appointment.clientId !== user.id)!;
    expect(await codeOf(mockServer.appointments.get(client, foreign.id))).toBe('NOT_FOUND');
    expect(await codeOf(mockServer.appointments.cancel(client, foreign.id, ''))).toBe('NOT_FOUND');
  });

  it('a client cannot complete or edit, not even an own appointment', async () => {
    const { mockServer, client } = await prepare();
    const [own] = (await mockServer.appointments.list(client, { view: 'UPCOMING' })).items;
    expect(await codeOf(mockServer.appointments.complete(client, own!.id))).toBe('FORBIDDEN');
    expect(await codeOf(mockServer.appointments.edit(client, own!.id, {}))).toBe('FORBIDDEN');
  });
});

describe('appointments', () => {
  it('books with the current duration and price, and the time is no longer free', async () => {
    const { mockServer, client, service, freeDay } = await prepare();
    const query = { day: freeDay, serviceId: service.id };
    const start = combineDayAndTime(freeDay, '10:00');
    expect(await mockServer.appointments.availability(client, query)).toContain(start);

    const appointment = await mockServer.appointments.create(client, {
      serviceId: service.id,
      start,
      description: 'Hola',
    });
    expect(appointment).toMatchObject({
      status: 'PENDING',
      price: service.price,
      duration: service.duration,
    });
    expect(appointment.history[0]?.action).toBe('CREATED');
    expect(await mockServer.appointments.availability(client, query)).not.toContain(start);
  });

  it('rejects a time another client already booked', async () => {
    const { mockServer, client, service, freeDay } = await prepare();
    const other = await mockServer.auth.signUp({
      name: 'Ana Ríos',
      email: 'ana@correo.co',
      phone: '3001234567',
      password: 'secreta1',
      businessCode: 'BARBERIA-CENTRAL',
    });
    const data = {
      serviceId: service.id,
      start: combineDayAndTime(freeDay, '10:00'),
      description: '',
    };
    await mockServer.appointments.create(client, data);
    expect(await codeOf(mockServer.appointments.create(other.token, data))).toBe(
      'SCHEDULE_CONFLICT',
    );
  });

  it('repeating a booking returns the same appointment instead of a conflict', async () => {
    const { mockServer, client, service, freeDay } = await prepare();
    const data = {
      serviceId: service.id,
      start: combineDayAndTime(freeDay, '10:00'),
      description: '',
    };
    const { total } = await mockServer.appointments.list(client, {});
    const first = await mockServer.appointments.create(client, data);
    const repeated = await mockServer.appointments.create(client, data);
    expect(repeated.id).toBe(first.id);
    expect((await mockServer.appointments.list(client, {})).total).toBe(total + 1);
  });

  it.each([30, 120])(
    'when editing, every time offered can be saved even if the service now lasts %i min',
    async (duration) => {
      const { mockServer, admin, client, service, freeDay } = await prepare();
      const { id: serviceId, ...data } = service;
      const appointment = await mockServer.appointments.create(client, {
        serviceId,
        start: combineDayAndTime(freeDay, '10:00'),
        description: '',
      });
      await mockServer.services.update(admin, serviceId, { ...data, duration });

      const offered = await mockServer.appointments.availability(admin, {
        day: freeDay,
        serviceId,
        excludeAppointmentId: appointment.id,
      });
      // It keeps its 45 minutes: the last one that fits before 18:00 starts at 17:00.
      expect(offered.at(-1)).toBe(combineDayAndTime(freeDay, '17:00'));
      for (const start of offered) {
        expect(await codeOf(mockServer.appointments.edit(admin, appointment.id, { start }))).toBe(
          'NO_ERROR',
        );
      }
    },
  );

  it('keeps the booked price even if the service price goes up', async () => {
    const { mockServer, admin, client, service, freeDay } = await prepare();
    const start = combineDayAndTime(freeDay, '10:00');
    const appointment = await mockServer.appointments.create(client, {
      serviceId: service.id,
      start,
      description: '',
    });
    const { id, ...data } = service;
    await mockServer.services.update(admin, id, { ...data, price: service.price + 10_000 });
    expect((await mockServer.appointments.get(client, appointment.id)).price).toBe(service.price);
  });

  it('editing only the description does not validate the time again', async () => {
    const { mockServer, admin } = await prepare();
    const pending = await mockServer.appointments.list(admin, { status: 'PENDING', order: 'asc' });
    const past = pending.items.find((appointment) => new Date(appointment.start) < now)!;
    const edited = await mockServer.appointments.edit(admin, past.id, {
      description: 'Llegó tarde',
    });
    expect(edited.description).toBe('Llegó tarde');
  });

  it('moving an appointment checks overlaps with the others', async () => {
    const { mockServer, admin, client, service, freeDay } = await prepare();
    const create = (time: string) =>
      mockServer.appointments.create(client, {
        serviceId: service.id,
        start: combineDayAndTime(freeDay, time),
        description: '',
      });
    await create('10:00');
    const second = await create('14:00');
    const move = (time: string) =>
      mockServer.appointments.edit(admin, second.id, { start: combineDayAndTime(freeDay, time) });
    expect(await codeOf(move('10:00'))).toBe('SCHEDULE_CONFLICT');
    expect(await codeOf(move('15:00'))).toBe('NO_ERROR');
  });

  it('separates upcoming and history without losing any', async () => {
    const { mockServer, client } = await prepare();
    const upcoming = await mockServer.appointments.list(client, { view: 'UPCOMING' });
    const history = await mockServer.appointments.list(client, { view: 'HISTORY' });
    const all = await mockServer.appointments.list(client, {});
    expect(upcoming.items.every((appointment) => appointment.status === 'PENDING')).toBe(true);
    expect(upcoming.total + history.total).toBe(all.total);
  });
});

describe('services', () => {
  it('deactivates a service with appointments and deletes one without', async () => {
    const { mockServer, admin, client, service } = await prepare();
    expect(await mockServer.services.remove(admin, service.id)).toEqual({
      result: 'DEACTIVATED',
    });
    expect((await mockServer.services.get(admin, service.id)).active).toBe(false);
    const visible = await mockServer.services.list(client, { includeInactive: true });
    expect(visible.some(({ id }) => id === service.id)).toBe(false);

    const { id: _id, ...data } = service;
    const next = await mockServer.services.create(admin, { ...data, name: 'Nuevo' });
    expect(await mockServer.services.remove(admin, next.id)).toEqual({ result: 'DELETED' });
    expect(await codeOf(mockServer.services.get(admin, next.id))).toBe('NOT_FOUND');
  });

  it('does not allow booking an inactive service', async () => {
    const { mockServer, admin, client, service, freeDay } = await prepare();
    await mockServer.services.remove(admin, service.id);
    const start = combineDayAndTime(freeDay, '10:00');
    const booking = mockServer.appointments.create(client, {
      serviceId: service.id,
      start,
      description: '',
    });
    expect(await codeOf(booking)).toBe('SERVICE_INACTIVE');
  });

  it('offers times of an inactive service only to move an appointment that already has it', async () => {
    const { mockServer, admin, client, service, freeDay } = await prepare();
    const start = combineDayAndTime(freeDay, '10:00');
    const booked = { serviceId: service.id, start, description: '' };
    const { id } = await mockServer.appointments.create(client, booked);
    await mockServer.services.remove(admin, service.id);

    const { availability } = mockServer.appointments;
    const query = { day: freeDay, serviceId: service.id };
    expect(await codeOf(availability(client, query))).toBe('SERVICE_INACTIVE');
    // A closed day does not hide it.
    expect(await codeOf(availability(client, { ...query, day: '2027-02-28' }))).toBe(
      'SERVICE_INACTIVE',
    );
    expect(await availability(admin, { ...query, excludeAppointmentId: id })).toContain(start);
  });
});

describe('clients and dashboard', () => {
  it('searches ignoring accents and paginates', async () => {
    const { mockServer, admin } = await prepare();
    const page = await mockServer.clients.list(admin, {});
    expect(page.total).toBeGreaterThan(page.items.length - 1);
    const [isFirst] = page.items;
    const found = await mockServer.clients.list(admin, {
      search: isFirst!.name.toUpperCase(),
    });
    expect(found.items.map(({ id }) => id)).toContain(isFirst!.id);
  });

  it('counts only completed appointments as visits', async () => {
    const { mockServer, admin, client } = await prepare();
    const { user } = await mockServer.auth.permissions(client);
    const detail = await mockServer.clients.get(admin, user.id);
    const completed = await mockServer.appointments.list(admin, {
      clientId: user.id,
      status: 'COMPLETED',
    });
    expect(detail.totalVisits).toBe(completed.total);
    expect(detail.lastVisit).toBe(completed.items[0]?.start);
  });

  it('does not count a visit completed ahead of time until its hour comes', async () => {
    let moment = now;
    const mockServer = createMockServer({ now: () => moment, latency: [0, 0] });
    const admin = (await mockServer.auth.signIn(TEST_ACCOUNTS.admin)).token;
    const { token: client, user } = await mockServer.auth.signIn(TEST_ACCOUNTS.client);
    const [service] = await mockServer.services.list(client, {});
    const before = await mockServer.clients.get(admin, user.id);
    const start = combineDayAndTime('2027-03-01', '10:00');
    const booked = { serviceId: service!.id, start, description: '' };
    const { id } = await mockServer.appointments.create(client, booked);
    await mockServer.appointments.complete(admin, id);
    expect(await mockServer.clients.get(admin, user.id)).toMatchObject({
      totalVisits: before.totalVisits,
      lastVisit: before.lastVisit,
    });

    moment = new Date(start);
    expect(await mockServer.clients.get(admin, user.id)).toMatchObject({
      totalVisits: before.totalVisits + 1,
      lastVisit: start,
    });
  });

  it('totals match each other, the series and the list', async () => {
    const { mockServer, admin } = await prepare();
    const range = {
      from: combineDayAndTime('2026-12-01', '00:00'),
      to: combineDayAndTime('2027-01-01', '00:00'),
    };
    const { totals, series } = await mockServer.dashboard.get(admin, {
      ...range,
      grouping: 'DAY',
    });
    const list = await mockServer.appointments.list(admin, range);
    const inSeries = series.reduce((sum, p) => sum + p.completed + p.pending + p.canceled, 0);
    expect(totals.booked).toBe(totals.completed + totals.pending + totals.canceled);
    expect(totals.booked).toBe(list.total);
    expect(totals.booked).toBe(inSeries);
  });
});

describe('several businesses', () => {
  const signUp = {
    name: 'Ana Ríos',
    email: 'ana@correo.co',
    phone: '3001234567',
    password: 'secreta1',
  };

  async function prepareBoth() {
    const { mockServer, admin, client, service } = await prepare();
    const spaAdmin = (await mockServer.auth.signIn(TEST_ACCOUNTS.spaAdmin)).token;
    const spaClient = (await mockServer.auth.signIn(TEST_ACCOUNTS.spaClient)).token;
    const [spaService] = await mockServer.services.list(spaClient, {});
    const [appointment] = (await mockServer.appointments.list(admin, { status: 'PENDING' })).items;
    return {
      mockServer,
      admin,
      client,
      service,
      spaAdmin,
      spaClient,
      spaService: spaService!,
      appointment: appointment!,
    };
  }

  it('finds a business by its code, ignoring case and spaces around it', async () => {
    const { businesses } = newServer();
    expect(await businesses.findByCode(' spa-rosa ')).toMatchObject({
      code: 'SPA-ROSA',
      name: 'Spa Rosa',
      theme: { mode: 'LIGHT', primary: '#db2777', onPrimary: '#ffffff' },
    });
    expect(await codeOf(businesses.findByCode('NO-EXISTE'))).toBe('NOT_FOUND');
  });

  it('says which business the account belongs to', async () => {
    const { mockServer, admin, spaClient } = await prepareBoth();
    expect((await mockServer.auth.permissions(admin)).business.code).toBe('BARBERIA-CENTRAL');
    expect((await mockServer.auth.permissions(spaClient)).business.code).toBe('SPA-ROSA');
  });

  it('signs up in the business of the code, which is checked before the email', async () => {
    const { mockServer, admin, spaAdmin } = await prepareBoth();
    const { auth, clients } = mockServer;
    const taken = { ...signUp, email: TEST_ACCOUNTS.client.email };
    expect(await codeOf(auth.signUp({ ...taken, businessCode: ' ' }))).toBe('VALIDATION');
    expect(await codeOf(auth.signUp({ ...taken, businessCode: 'NO-EXISTE' }))).toBe('NOT_FOUND');
    // The email is unique among all of them, not per business.
    expect(await codeOf(auth.signUp({ ...taken, businessCode: 'SPA-ROSA' }))).toBe('EMAIL_IN_USE');

    const { business } = await auth.signUp({ ...signUp, businessCode: 'spa-rosa' });
    expect(business.code).toBe('SPA-ROSA');
    expect((await clients.list(spaAdmin, { search: signUp.email })).total).toBe(1);
    expect((await clients.list(admin, { search: signUp.email })).total).toBe(0);
  });

  it('the lists of one have nothing of the other', async () => {
    const { mockServer, admin, spaAdmin, client, spaClient } = await prepareBoth();
    const range = { from: '2026-01-01T05:00:00.000Z', to: '2027-12-31T05:00:00.000Z' };
    const seenBy = async (administrator: string, someClient: string) => {
      const appointments = await mockServer.appointments.list(administrator, range);
      const summary = await mockServer.dashboard.get(administrator, {
        ...range,
        grouping: 'MONTH',
      });
      expect(summary.totals.booked).toBe(appointments.total);
      return [
        ...appointments.items,
        ...(await mockServer.clients.list(administrator, {})).items,
        ...(await mockServer.services.list(administrator, { includeInactive: true })),
        ...(await mockServer.faq.list(someClient)),
      ].map(({ id }) => id);
    };
    const barbershop = await seenBy(admin, client);
    const spa = await seenBy(spaAdmin, spaClient);
    expect(barbershop.length).toBeGreaterThan(20);
    expect(spa.length).toBeGreaterThan(20);
    expect(spa.filter((id) => barbershop.includes(id))).toEqual([]);
  });

  it('what belongs to the other does not exist, not even for administration', async () => {
    const { mockServer, spaAdmin, spaClient, spaService, service, appointment } =
      await prepareBoth();
    const { appointments, clients, services } = mockServer;
    const { id: _id, ...data } = service;
    const start = combineDayAndTime('2027-02-02', '10:00');
    const query = { day: '2027-02-02', serviceId: spaService.id };
    const { id } = appointment;

    const attempts = {
      service: services.get(spaAdmin, service.id),
      updateService: services.update(spaAdmin, service.id, data),
      removeService: services.remove(spaAdmin, service.id),
      client: clients.get(spaAdmin, appointment.clientId),
      appointment: appointments.get(spaAdmin, id),
      edit: appointments.edit(spaAdmin, id, { description: '' }),
      complete: appointments.complete(spaAdmin, id),
      cancel: appointments.cancel(spaAdmin, id, ''),
      book: appointments.create(spaClient, { serviceId: service.id, start, description: '' }),
      availability: appointments.availability(spaClient, { ...query, serviceId: service.id }),
      exclude: appointments.availability(spaAdmin, { ...query, excludeAppointmentId: id }),
    };
    for (const [name, attempt] of Object.entries(attempts)) {
      expect([name, await codeOf(attempt)]).toEqual([name, 'NOT_FOUND']);
    }
    const { total } = await appointments.list(spaAdmin, { clientId: appointment.clientId });
    expect(total).toBe(0);
  });

  it('each one has its own agenda: the same hour can be booked in both', async () => {
    const { mockServer, client, spaClient, service, spaService } = await prepareBoth();
    const start = combineDayAndTime('2027-02-02', '10:00');
    const { create } = mockServer.appointments;
    await create(client, { serviceId: service.id, start, description: '' });
    const booking = create(spaClient, { serviceId: spaService.id, start, description: '' });
    expect(await codeOf(booking)).toBe('NO_ERROR');
  });
});

describe('mock network', () => {
  it('fails with NETWORK on request and recovers afterwards', async () => {
    const { mockServer, client } = await prepare();
    mockServer.network.failing = true;
    expect(await codeOf(mockServer.faq.list(client))).toBe('NETWORK');
    mockServer.network.failing = false;
    expect(await codeOf(mockServer.faq.list(client))).toBe('NO_ERROR');
  });

  it('returns copies: changing a response does not alter the data', async () => {
    const { mockServer, client } = await prepare();
    const [service] = await mockServer.services.list(client, {});
    service!.name = 'Alterado';
    expect((await mockServer.services.get(client, service!.id)).name).not.toBe('Alterado');
  });
});

it.each(['admin', 'spaAdmin'] as const)(
  'the seed of %s fits its hours and has no overlaps',
  async (who) => {
    const mockServer = newServer();
    const admin = (await mockServer.auth.signIn(TEST_ACCOUNTS[who])).token;
    const businessHours = await mockServer.appointments.businessHours(admin);
    const appointments = [];
    for (let page = 1; ; page += 1) {
      const response = await mockServer.appointments.list(admin, { page, order: 'asc' });
      appointments.push(...response.items);
      if (appointments.length >= response.total) break;
    }
    const active = appointments.filter(({ status }) => status !== 'CANCELED');
    expect(active.length).toBeGreaterThan(100);
    expect(
      appointments.every((c) => isWithinBusinessHours(c.start, c.duration, businessHours)),
    ).toBe(true);
    const overlaps = active.filter(
      (appointment, i) => active[i + 1] && intervalsOverlap(appointment, active[i + 1]!),
    );
    expect(overlaps).toEqual([]);
  },
);
