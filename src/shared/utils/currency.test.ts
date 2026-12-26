import { formatCOP } from './currency';

it.each([
  [0, '$ 0'],
  [900, '$ 900'],
  [45000, '$ 45.000'],
  [1250000, '$ 1.250.000'],
])('shows %i as %s', (value, expected) => {
  expect(formatCOP(value)).toBe(expected);
});
