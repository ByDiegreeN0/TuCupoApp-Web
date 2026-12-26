/**
 * Takes the place of the mock server in an app built for the real backend (see vite.config.ts):
 * the made-up people and their passwords are not published.
 */
import type { mockServer as server, TEST_ACCOUNTS as accounts } from './index';

export const TEST_ACCOUNTS = {} as typeof accounts;
export const mockServer = {} as typeof server;
