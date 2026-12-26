import { z } from 'zod';

import { newPassword, email, personName, phone } from '@/shared/domain/validations';
import { texts } from '@/shared/texts/es';

const { validation } = texts;

export const signInSchema = z.object({
  email,
  password: z.string().min(1, validation.required),
});

export const signUpSchema = z
  .object({ name: personName, email, phone, password: newPassword, repeatPassword: z.string() })
  .refine(({ password, repeatPassword }) => password === repeatPassword, {
    path: ['repeatPassword'],
    message: validation.passwordMismatch,
  });
