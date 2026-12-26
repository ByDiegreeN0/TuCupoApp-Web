import { vi } from 'vitest';
import { AppError } from '@/shared/domain/errors';

import { createHttpClient } from './httpClient';

function prepare(response: { status?: number; body?: unknown } | Error) {
  const request = vi.fn(async (_url: string, _options: RequestInit) => {
    if (response instanceof Error) throw response;
    const { status = 200, body } = response;
    const text = body === undefined ? '' : JSON.stringify(body);
    return { ok: status < 400, status, text: async () => text } as Response;
  });
  const http = createHttpClient({ base: 'https://api.co/v1/', token: () => 'abc', request });
  return { http, request };
}

async function codeOf(promise: Promise<unknown>) {
  return promise.then(
    () => 'NO_ERROR',
    (error: unknown) => (error instanceof AppError ? error.code : error),
  );
}

it('sends the token, defined params and a JSON body', async () => {
  const { http, request } = prepare({ body: { id: '1' } });
  await http.get('/appointments', { status: 'PENDING', from: undefined, page: 2 });
  await http.post('/appointments', { serviceId: 's1' });

  const [urlGet, getOptions] = request.mock.calls[0]!;
  expect(urlGet).toBe('https://api.co/v1/appointments?status=PENDING&page=2');
  expect(getOptions.headers).toMatchObject({ Authorization: 'Bearer abc' });
  const [, postOptions] = request.mock.calls[1]!;
  expect(postOptions).toMatchObject({ method: 'POST', body: '{"serviceId":"s1"}' });
});

it('returns undefined when the response has no body', async () => {
  const { http } = prepare({ status: 204 });
  await expect(http.delete('/x')).resolves.toBeUndefined();
});

it('uses the error code sent by the backend', async () => {
  const { http } = prepare({
    status: 409,
    body: { error: { code: 'SCHEDULE_CONFLICT', message: 'Ocupada' } },
  });
  expect(await codeOf(http.post('/appointments', {}))).toBe('SCHEDULE_CONFLICT');
});

it.each([
  [401, 'UNAUTHENTICATED'],
  [403, 'FORBIDDEN'],
  [404, 'NOT_FOUND'],
  [422, 'VALIDATION'],
  [500, 'UNKNOWN'],
])('translates a %i without a known code to %s', async (status, code) => {
  const { http } = prepare({ status, body: { error: { code: 'SOMETHING_ODD' } } });
  expect(await codeOf(http.get('/x'))).toBe(code);
});

it('translates a network failure to NETWORK', async () => {
  const { http } = prepare(new TypeError('Network request failed'));
  expect(await codeOf(http.get('/x'))).toBe('NETWORK');
});

it.each([{ error: { code: 'RATE_LIMITED' } }, undefined])(
  'a 429 asks to wait, with or without its code (%j)',
  async (body) => {
    const { http } = prepare({ status: 429, body });
    await expect(http.post('/auth/login', {})).rejects.toMatchObject({ code: 'RATE_LIMITED' });
  },
);
