import { fireEvent, render, screen } from '@testing-library/react';
import { useForm } from 'react-hook-form';

import { texts } from '@/shared/texts/es';

import { FormTextField } from './FormTextField';

function Fields({ error }: { error?: string }) {
  const { control } = useForm({
    defaultValues: { password: '' },
    errors: error ? { password: { type: 'custom', message: error } } : undefined,
  });
  return (
    <FormTextField control={control} name="password" label="Contraseña" hint="Mínimo 8" secret />
  );
}

it('shows and hides what was typed', () => {
  render(<Fields />);
  const field = screen.getByLabelText('Contraseña');
  expect(field).toHaveAttribute('type', 'password');
  fireEvent.click(screen.getByRole('button', { name: texts.auth.showPassword }));
  expect(field).toHaveAttribute('type', 'text');
  fireEvent.click(screen.getByRole('button', { name: texts.auth.hidePassword }));
  expect(field).toHaveAttribute('type', 'password');
});

it('a screen reader reads the hint, and the error instead of it', () => {
  const { rerender } = render(<Fields />);
  expect(screen.getByLabelText('Contraseña')).toHaveAccessibleDescription('Mínimo 8');

  rerender(<Fields error="Muy corta" />);
  expect(screen.getByLabelText('Contraseña')).toBeInvalid();
  expect(screen.getByLabelText('Contraseña')).toHaveAccessibleDescription('Muy corta');
});
