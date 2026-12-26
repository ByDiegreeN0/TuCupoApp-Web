import { createMockServer } from './server';

export { TEST_ACCOUNTS } from './server';

/** Single instance: shares data across all the mock repositories. */
export const mockServer = createMockServer({
  errorRate: Number(import.meta.env.VITE_MOCK_ERROR_RATE ?? 0) || 0,
});
