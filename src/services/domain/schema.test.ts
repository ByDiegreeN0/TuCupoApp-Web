import { texts } from '@/shared/texts/es';

import { maskPrice, serviceSchema, visiblePrice } from './schema';

const valid = {
  name: 'Corte clásico',
  description: 'A tijera o máquina.',
  price: '35.000',
  duration: 45,
  image: null,
  active: true,
};

it('converts a price typed with dots into a number', () => {
  expect(serviceSchema.parse(valid).price).toBe(35000);
});

it.each([
  ['name too short', { name: ' a ' }],
  ['empty price', { price: '' }],
  ['zero price', { price: '0' }],
  ['zero duration', { duration: 0 }],
])('rejects %s', (_case, change) => {
  expect(serviceSchema.safeParse({ ...valid, ...change }).success).toBe(false);
});

it('adds the thousands dots while typing', () => {
  expect(maskPrice('35000')).toBe('35.000');
  expect(maskPrice('$ 1.2500a00')).toBe('1.250.000');
  expect(maskPrice('')).toBe('');
  expect(visiblePrice(95000)).toBe('95.000');
});

it.each([
  ['a comma', '35.000,50', '35.000,50'],
  ['a dot after an ungrouped amount', '35000.50', '35.000,50'],
  ['a dot just typed', '35.000.', '35.000,'],
])('keeps the cents visible when they come with %s', (_case, typed, shown) => {
  expect(maskPrice(typed)).toBe(shown);
});

it.each([
  ['a thousands separator typed by hand', '35,000', '35.000'],
  ['a digit deleted', '35.00', '3.500'],
  ['a digit added', '35.0001', '350.001'],
])('does not take for cents %s', (_case, typed, shown) => {
  expect(maskPrice(typed)).toBe(shown);
});

it.each(['35000.50', '35.000,50', '35.000,5'])('rejects a price with cents: %s', (price) => {
  const result = serviceSchema.safeParse({ ...valid, price });
  expect(result.error?.issues[0]?.message).toBe(texts.validation.priceCents);
});

it.each(['35.000,00', '35.000,'])('accepts a price whose cents are zero: %s', (price) => {
  expect(serviceSchema.parse({ ...valid, price }).price).toBe(35000);
});
