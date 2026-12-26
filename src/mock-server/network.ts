import { AppError } from '@/shared/domain/errors';

export interface NetworkSettings {
  /** Milliseconds [minimum, maximum]. */
  latency: [number, number];
  /** If true, every request fails. Controlled from the development panel. */
  failing: boolean;
  /** Probability (0 to 1) that a request fails on its own. */
  errorRate: number;
}

/** Runs a server operation as if it traveled over the network. */
export async function respond<T>(network: NetworkSettings, operation: () => T): Promise<T> {
  const [min, max] = network.latency;
  const delay = min + Math.random() * (max - min);
  if (delay > 0) await new Promise((resolver) => setTimeout(resolver, delay));
  if (network.failing || Math.random() < network.errorRate) throw new AppError('NETWORK');

  const result = operation();
  // Like real JSON: the app gets a copy, never the stored data.
  return result === undefined ? result : (JSON.parse(JSON.stringify(result)) as T);
}
