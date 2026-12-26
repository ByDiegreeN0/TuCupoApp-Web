import { z } from 'zod';

import { texts } from '@/shared/texts/es';
import { withThousands } from '@/shared/utils/currency';

const { validation } = texts;

/** Durations offered when creating a service, in minutes. */
export const DURATIONS = [15, 30, 45, 60, 75, 90, 120] as const;

const PRICE_DIGITS = 8;
const onlyDigits = (text: string) => text.replace(/\D/g, '');

/**
 * Splits pesos and cents, so "35000.50" is never read as 3500050. A dot counts as decimal
 * only when it cannot be a thousands dot: "35.00" is "35.000" with a digit deleted.
 */
function splitPrice(text: string): { pesos: string; cents: string | null } {
  const typed = text.replace(/[^\d.,]/g, '');
  const [, pesos, cents = ''] =
    typed.match(/^(.*\d)[.,]$/) ??
    typed.match(/^(.*\d),(\d{1,2})$/) ??
    typed.match(/^(\d{4,})\.(\d{1,2})$/) ??
    [];
  const hasCents = pesos !== undefined;
  return {
    pesos: onlyDigits(pesos ?? typed).slice(0, PRICE_DIGITS),
    cents: hasCents ? cents : null,
  };
}

/** Adds the thousands dots while typing: "35000" -> "35.000". The cents stay visible. */
export function maskPrice(text: string): string {
  const { pesos, cents } = splitPrice(text);
  if (pesos === '') return '';
  return withThousands(Number(pesos)) + (cents === null ? '' : `,${cents}`);
}

export const visiblePrice = (price: number) => withThousands(price);

export const serviceSchema = z.object({
  name: z.string().trim().min(2, validation.required).max(60),
  description: z.string().trim().max(200),
  price: z
    .string()
    .refine((text) => !Number(splitPrice(text).cents), validation.priceCents)
    .transform((text) => Number(splitPrice(text).pesos))
    .pipe(z.number().positive(validation.price)),
  duration: z.number().positive(validation.duration),
  image: z.string().nullable(),
  active: z.boolean(),
});
