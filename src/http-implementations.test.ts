/** With VITE_DATA_SOURCE=api, every factory calls the routes of docs/API_CONTRACT.md. */
import { API_URL, answer, request } from '@/shared/testing/apiMode';

import { accountRepository } from '@/account/infrastructure/repository';
import { appointmentRepository } from '@/appointments/infrastructure/repository';
import { authService, permissionsService } from '@/auth/infrastructure/services';
import { businessRepository } from '@/business/infrastructure/repository';
import { clientRepository } from '@/clients/infrastructure/repository';
import { dashboardRepository } from '@/dashboard/infrastructure/repository';
import { faqRepository } from '@/faq/infrastructure/repository';
import { serviceRepository } from '@/services/infrastructure/repository';
import { credentials } from '@/shared/infrastructure/credentials';
import { imageService } from '@/shared/infrastructure/imageService';

beforeEach(() => {
  request.mockReset();
  credentials.set('abc');
});

const signIn = { email: 'ana@correo.co', password: 'Clave123' };
const signUp = { ...signIn, name: 'Ana Ruiz', phone: '3001234567', businessCode: 'SPA-ROSA' };
const service = {
  name: 'Corte',
  description: '',
  image: null,
  duration: 45,
  price: 35000,
  active: true,
};
const booking = { serviceId: 's1', start: '2026-12-28T21:00:00.000Z', description: '' };
const profile = { name: 'Ana Ruiz', phone: '3001234567', photo: null, birthDate: null };
const from = '2026-12-01T05:00:00.000Z';
const to = '2027-01-01T05:00:00.000Z';
const range = 'from=2026-12-01T05%3A00%3A00.000Z&to=2027-01-01T05%3A00%3A00.000Z';

/** Route → what calls it and, if it sends one, the expected body. */
const routes: Record<string, [call: () => Promise<unknown>, body?: unknown]> = {
  'POST /auth/sign-in': [() => authService.signIn(signIn), signIn],
  'POST /auth/sign-up': [() => authService.signUp(signUp), signUp],
  'POST /auth/sign-out': [() => authService.signOut()],
  'GET /auth/permissions': [() => permissionsService.get()],

  'GET /businesses/SPA-ROSA': [() => businessRepository.findByCode('SPA-ROSA')],
  'GET /businesses/a%2Fb%20c': [() => businessRepository.findByCode('a/b c')],

  'GET /services': [() => serviceRepository.list({})],
  'GET /services?includeInactive=true': [() => serviceRepository.list({ includeInactive: true })],
  'GET /services/s1': [() => serviceRepository.get('s1')],
  'POST /services': [() => serviceRepository.create(service), service],
  'PUT /services/s1': [() => serviceRepository.update('s1', service), service],
  'DELETE /services/s1': [() => serviceRepository.remove('s1')],

  [`GET /appointments?clientId=c1&status=PENDING&${range}&view=UPCOMING&order=asc&page=2`]: [
    () =>
      appointmentRepository.list({
        clientId: 'c1',
        status: 'PENDING',
        from,
        to,
        view: 'UPCOMING',
        order: 'asc',
        page: 2,
      }),
  ],
  'GET /appointments/a1': [() => appointmentRepository.get('a1')],
  'POST /appointments': [() => appointmentRepository.create(booking), booking],
  'PATCH /appointments/a1': [
    () => appointmentRepository.edit('a1', { description: 'Corto' }),
    { description: 'Corto' },
  ],
  'POST /appointments/a1/complete': [() => appointmentRepository.complete('a1')],
  'POST /appointments/a1/cancel': [
    () => appointmentRepository.cancel('a1', 'Viaje'),
    { reason: 'Viaje' },
  ],
  'GET /business-hours': [() => appointmentRepository.businessHours()],
  'GET /availability?day=2026-12-28&serviceId=s1': [
    () => appointmentRepository.availability({ day: '2026-12-28', serviceId: 's1' }),
  ],
  'GET /availability?day=2026-12-28&serviceId=s1&excludeAppointmentId=a1': [
    () =>
      appointmentRepository.availability({
        day: '2026-12-28',
        serviceId: 's1',
        excludeAppointmentId: 'a1',
      }),
  ],

  'GET /clients?page=1': [() => clientRepository.list({ search: '', page: 1 })],
  'GET /clients?search=andr%C3%A9s%20molina&page=1': [
    () => clientRepository.list({ search: 'andrés molina', page: 1 }),
  ],
  'GET /clients/c1': [() => clientRepository.get('c1')],
  [`GET /dashboard?${range}&grouping=DAY`]: [
    () => dashboardRepository.get({ from, to, grouping: 'DAY' }),
  ],
  'GET /account': [() => accountRepository.get()],
  'PUT /account': [() => accountRepository.update(profile), profile],
  'GET /faq': [() => faqRepository.list()],
};

it.each(Object.entries(routes))('%s', async (route, [call, body]) => {
  const response = { anything: 'the backend answers' };
  answer(200, response);

  await expect(call()).resolves.toEqual(response);

  expect(request).toHaveBeenCalledTimes(1);
  const [url, options] = request.mock.calls[0]!;
  expect(`${options.method} ${url.replace(API_URL, '')}`).toBe(route);
  expect(options.body === undefined ? undefined : JSON.parse(String(options.body))).toEqual(body);
  expect(options.headers).toMatchObject({ Authorization: 'Bearer abc' });
});

it('signs out even though the answer has no body', async () => {
  answer(204);
  await expect(authService.signOut()).resolves.toBeUndefined();
});

it('uploads the image as a form and returns its address', async () => {
  answer(201, { url: 'https://api.test/media/images/1.jpg' });
  // The browser first reads the cropped picture from its own memory.
  const picture = new Blob(['the picture'], { type: 'image/jpeg' });
  request.mockResolvedValueOnce({ blob: async () => picture } as Response);

  await expect(imageService.upload('blob:http://localhost/1')).resolves.toBe(
    'https://api.test/media/images/1.jpg',
  );

  expect(request.mock.calls[0]![0]).toBe('blob:http://localhost/1');
  const [url, options] = request.mock.calls[1]!;
  expect(`${options.method} ${url}`).toBe(`POST ${API_URL}/images`);
  const file = (options.body as FormData).get('file') as File;
  expect(file).toMatchObject({ name: 'image.jpeg', type: 'image/jpeg', size: picture.size });
  // Without it, fetch adds the header itself together with the form's boundary.
  expect(options.headers).not.toHaveProperty('Content-Type');
});
