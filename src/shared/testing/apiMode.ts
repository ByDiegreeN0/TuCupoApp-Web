/**
 * Makes the factories choose the HTTP implementations, with a fake `fetch`.
 * Import it before them: they choose as soon as they are loaded.
 */
import { vi } from 'vitest';

export const API_URL = 'https://api.test/v1';

export const request = vi.fn<(url: string, options: RequestInit) => Promise<Response>>();

vi.stubEnv('VITE_DATA_SOURCE', 'api');
vi.stubEnv('VITE_API_URL', API_URL);
globalThis.fetch = request as unknown as typeof fetch;

export function answer(status: number, body?: unknown): void {
  const text = body === undefined ? '' : JSON.stringify(body);
  request.mockResolvedValue({ ok: status < 400, status, text: async () => text } as Response);
}
