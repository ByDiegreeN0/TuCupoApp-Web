import { z } from 'zod';

import { texts } from '@/shared/texts/es';

import type { Business } from './business';

export const businessCodeSchema = z.object({
  code: z.string().trim().min(1, texts.validation.required),
});

const color = z.string().regex(/^#[0-9a-f]{6}$/);

/** What the browser saved: an older version of the app may have written something else. */
export const savedBusinessSchema: z.ZodType<Business> = z.object({
  id: z.string(),
  code: z.string(),
  name: z.string(),
  tagline: z.string(),
  logo: z.string().nullable(),
  theme: z.object({ mode: z.enum(['LIGHT', 'DARK']), primary: color, onPrimary: color }),
});
