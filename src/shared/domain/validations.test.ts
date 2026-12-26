import { texts } from '@/shared/texts/es';

import {
  newPassword,
  email,
  maskDate,
  optionalDate,
  personName,
  visibleDate,
  phone,
} from './validations';

const valid = (schema: { safeParse: (value: unknown) => { success: boolean } }, value: string) =>
  schema.safeParse(value).success;

it('accepts emails with surrounding spaces and rejects incomplete ones', () => {
  expect(email.parse(' Ana@Correo.co ')).toBe('ana@correo.co');
  expect(valid(email, 'ana@correo')).toBe(false);
});

describe('person name', () => {
  const messageFor = (value: string) => personName.safeParse(value).error?.issues[0]?.message;

  it('accepts names with accents and strips surrounding spaces', () => {
    expect(personName.parse('  Ángela Ñáñez ')).toBe('Ángela Ñáñez');
    expect(personName.parse('😀 Ana')).toBe('😀 Ana');
  });

  it.each(['', 'Al', '😀😀😀', '12345'])('asks for the name when it is "%s"', (value) => {
    expect(messageFor(value)).toBe(texts.validation.name);
  });

  it('explains the limit when it is too long', () => {
    expect(messageFor('a'.repeat(80))).toBeUndefined();
    expect(messageFor('a'.repeat(81))).toBe(texts.validation.nameTooLong);
  });
});

it('asks for a 10-digit phone and strips spaces', () => {
  expect(phone.parse('300 123 4567')).toBe('3001234567');
  expect(valid(phone, '300123')).toBe(false);
});

it('asks for letters and numbers in the password', () => {
  expect(valid(newPassword, 'secreta1')).toBe(true);
  expect(valid(newPassword, 'secretas')).toBe(false);
  expect(valid(newPassword, 'corta1')).toBe(false);
});

describe('birth date', () => {
  it('converts DD/MM/YYYY to an ISO day and empty to null', () => {
    expect(optionalDate.parse('25/12/1990')).toBe('1990-12-25');
    expect(optionalDate.parse('')).toBeNull();
  });

  it.each(['31/02/1990', '25/13/1990', '1990-12-25', '25/12/2999'])('rejects %s', (value) => {
    expect(valid(optionalDate, value)).toBe(false);
  });

  it('adds the slashes while typing', () => {
    expect(maskDate('25')).toBe('25');
    expect(maskDate('2512')).toBe('25/12');
    expect(maskDate('25/12/19900')).toBe('25/12/1990');
  });

  it('shows an ISO day as DD/MM/YYYY', () => {
    expect(visibleDate('1990-12-05')).toBe('05/12/1990');
    expect(visibleDate(null)).toBe('');
  });
});
