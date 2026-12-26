import { chooseSource } from './dataSource';

const options = { mock: () => 'mock', api: () => 'api' };

// The other tests run with the variable set to "mock" (see vite.config.ts).
beforeEach(() => vi.stubEnv('VITE_DATA_SOURCE', undefined));
afterEach(() => vi.unstubAllEnvs());

it('uses mock when the variable is not set', () => {
  expect(chooseSource('X', options, undefined)).toBe('mock');
});

describe('in a published app', () => {
  it('does not fall back to mock data when the variable is missing', () => {
    expect(() => chooseSource('X', options, undefined, false)).toThrow(/VITE_DATA_SOURCE/);
    expect(() => chooseSource('X', options, '', false)).toThrow(/VITE_DATA_SOURCE/);
  });

  it('allows a demo that asks for mock data explicitly', () => {
    expect(chooseSource('X', options, 'mock', false)).toBe('mock');
  });
});

it('switches to api with the variable', () => {
  expect(chooseSource('X', options, 'api')).toBe('api');
});

it('says what is missing when api is requested without an implementation', () => {
  expect(() => chooseSource('AppointmentRepository', { mock: () => 'mock' }, 'api')).toThrow(
    /AppointmentRepository.*README/,
  );
});

it('does not guess when the value is misspelled', () => {
  expect(() => chooseSource('X', options, 'apii')).toThrow(/mock.*api/);
});
