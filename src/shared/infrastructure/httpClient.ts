import { AppError, type ErrorCode } from '@/shared/domain/errors';

import { credentials } from './credentials';

type Params = Record<string, string | number | boolean | undefined>;

interface Options {
  base: string;
  token: () => string | null;
  request?: (url: string, options: RequestInit) => Promise<Response>;
  timeoutMs?: number;
}

const CODES: ReadonlySet<string> = new Set<ErrorCode>([
  'UNAUTHENTICATED',
  'INVALID_CREDENTIALS',
  'EMAIL_IN_USE',
  'FORBIDDEN',
  'NOT_FOUND',
  'VALIDATION',
  'PAST_DATE',
  'TOO_FAR_AHEAD',
  'OUTSIDE_BUSINESS_HOURS',
  'SCHEDULE_CONFLICT',
  'APPOINTMENT_NOT_PENDING',
  'SERVICE_INACTIVE',
  'RATE_LIMITED',
]);

const BY_STATUS: Record<number, ErrorCode> = {
  400: 'VALIDATION',
  401: 'UNAUTHENTICATED',
  403: 'FORBIDDEN',
  404: 'NOT_FOUND',
  422: 'VALIDATION',
  429: 'RATE_LIMITED',
};

function toAppError(status: number, body: unknown): AppError {
  const { code, message } =
    (body as { error?: { code?: string; message?: string } } | undefined)?.error ?? {};
  if (code && CODES.has(code)) return new AppError(code as ErrorCode, message);
  return new AppError(BY_STATUS[status] ?? 'UNKNOWN', message);
}

function parse(text: string): unknown {
  if (!text) return undefined;
  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
}

/** Client for the HTTP implementations: adds the token and translates errors to AppError. */
export function createHttpClient({ base, token, request = fetch, timeoutMs = 15_000 }: Options) {
  const root = base.replace(/\/+$/, '');

  async function send<T>(method: string, url: string, body?: unknown): Promise<T> {
    const control = new AbortController();
    const timer = setTimeout(() => control.abort(), timeoutMs);
    const isForm = body instanceof FormData;
    const authorization = token();
    try {
      const response = await request(root + url, {
        method,
        signal: control.signal,
        headers: {
          Accept: 'application/json',
          ...(body !== undefined && !isForm && { 'Content-Type': 'application/json' }),
          ...(authorization && { Authorization: `Bearer ${authorization}` }),
        },
        body: body === undefined ? undefined : isForm ? body : JSON.stringify(body),
      });
      const data = parse(await response.text());
      if (!response.ok) throw toAppError(response.status, data);
      return data as T;
    } catch (error) {
      throw error instanceof AppError ? error : new AppError('NETWORK');
    } finally {
      clearTimeout(timer);
    }
  }

  function withParams(path: string, params: Params): string {
    const pairs = Object.entries(params)
      .filter(([, value]) => value !== undefined && value !== '')
      .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(String(value))}`);
    return pairs.length > 0 ? `${path}?${pairs.join('&')}` : path;
  }

  return {
    get: <T>(path: string, params: Params = {}) => send<T>('GET', withParams(path, params)),
    post: <T>(path: string, body?: unknown) => send<T>('POST', path, body),
    put: <T>(path: string, body: unknown) => send<T>('PUT', path, body),
    patch: <T>(path: string, body: unknown) => send<T>('PATCH', path, body),
    delete: <T>(path: string) => send<T>('DELETE', path),
  };
}

export type HttpClient = ReturnType<typeof createHttpClient>;

export const httpClient = createHttpClient({
  base: import.meta.env.VITE_API_URL ?? '',
  token: credentials.token,
});
