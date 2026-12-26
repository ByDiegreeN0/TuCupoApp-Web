import { z } from 'zod';

import { optionalDate, personName, phone } from '@/shared/domain/validations';

export const profileSchema = z.object({
  name: personName,
  phone,
  birthDate: optionalDate,
  photo: z.string().nullable(),
});
