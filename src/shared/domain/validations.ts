import { z } from 'zod';

import { texts } from '@/shared/texts/es';
import { toDayKey } from '@/shared/utils/dates';

const { validation } = texts;

export const personName = z
  .string()
  .trim()
  .min(3, validation.name)
  .max(80, validation.nameTooLong)
  // Emojis or numbers alone are not a name.
  .regex(/\p{L}/u, validation.name);

export const email = z.string().trim().toLowerCase().pipe(z.email(validation.email));

export const phone = z
  .string()
  .transform((value) => value.replace(/\s/g, ''))
  .pipe(z.string().regex(/^\d{10}$/, validation.phone));

export const newPassword = z
  .string()
  .min(8, validation.password)
  .regex(/[a-z]/i, validation.password)
  .regex(/\d/, validation.password);

/** What is typed (DD/MM/YYYY) becomes an ISO day; empty becomes null. */
export const optionalDate = z.string().transform((value, context) => {
  if (value.trim() === '') return null;
  const [, day, month, year] = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(value.trim()) ?? [];
  const iso = `${year}-${month}-${day}`;
  const date = new Date(`${iso}T00:00:00.000Z`);
  // Date accepts February 31 by moving it to March: it is compared to discard it.
  const exists = !Number.isNaN(date.getTime()) && date.toISOString().startsWith(iso);
  if (!exists || iso > toDayKey(new Date()) || iso < '1900-01-01') {
    context.addIssue({ code: 'custom', message: validation.date });
    return z.NEVER;
  }
  return iso;
});

/** Adds the slashes while typing: "2512" -> "25/12". */
export function maskDate(text: string): string {
  const digits = text.replace(/\D/g, '').slice(0, 8);
  return [digits.slice(0, 2), digits.slice(2, 4), digits.slice(4)].filter(Boolean).join('/');
}

export function visibleDate(day: string | null): string {
  return day ? day.split('-').reverse().join('/') : '';
}
