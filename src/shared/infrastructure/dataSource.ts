interface Implementations<T> {
  mock: () => T;
  /** Added when connecting the backend. See README.md. */
  api?: () => T;
}

/**
 * Decides where data comes from according to VITE_DATA_SOURCE (mock | api).
 * Without the variable it uses mock data, but only in development: a published app
 * must never show made-up data by accident.
 */
export function chooseSource<T>(
  name: string,
  { mock, api }: Implementations<T>,
  source: string | undefined = import.meta.env.VITE_DATA_SOURCE,
  isDevelopment: boolean = import.meta.env.DEV,
): T {
  if (source === 'mock' || (!source && isDevelopment)) return mock();
  if (!source) {
    throw new Error('Set VITE_DATA_SOURCE to "mock" or "api" before building the app.');
  }
  if (source !== 'api') {
    throw new Error(`VITE_DATA_SOURCE must be "mock" or "api", not "${source}".`);
  }
  if (!api) {
    throw new Error(`Missing HTTP implementation of ${name}. See README.md.`);
  }
  return api();
}
