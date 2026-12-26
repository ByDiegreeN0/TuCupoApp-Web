import { Description, FieldError, Input, Label, TextArea, TextField } from '@heroui/react';
import { useState, type ComponentProps } from 'react';
import { Controller, type Control, type FieldPath, type FieldValues } from 'react-hook-form';
import { Button } from 'react-aria-components';

import { texts } from '@/shared/texts/es';

import { Icon } from './Icon';
import { HideIcon, ShowIcon } from './icons';

type InputOptions = Pick<
  ComponentProps<'input'>,
  | 'type'
  | 'inputMode'
  | 'autoComplete'
  | 'autoCapitalize'
  | 'autoCorrect'
  | 'spellCheck'
  | 'maxLength'
  | 'placeholder'
  | 'enterKeyHint'
>;

interface Props<T extends FieldValues, Validated> extends InputOptions {
  control: Control<T, unknown, Validated>;
  name: FieldPath<T>;
  label: string;
  hint?: string;
  /** Adds the button to show or hide what was typed. */
  secret?: boolean;
  multiline?: boolean;
  /** Adjusts the input before storing it, for example to format a date. */
  transform?: (text: string) => string;
}

/** Form field connected to React Hook Form, with label, hint and error. */
export function FormTextField<T extends FieldValues, Validated>({
  control,
  name,
  label,
  hint,
  secret = false,
  multiline = false,
  transform = (text) => text,
  type = 'text',
  ...input
}: Props<T, Validated>) {
  const [hidden, setHidden] = useState(secret);
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <TextField
          fullWidth
          value={field.value ?? ''}
          onChange={(text) => field.onChange(transform(text))}
          onBlur={field.onBlur}
          isInvalid={fieldState.invalid}
          // Zod decides what is valid, with its own message in Spanish.
          validationBehavior="aria"
        >
          <Label>{label}</Label>
          {multiline ? (
            <TextArea {...(input as ComponentProps<typeof TextArea>)} ref={field.ref} />
          ) : (
            <div className="relative">
              <Input
                {...input}
                ref={field.ref}
                name={name}
                type={secret ? (hidden ? 'password' : 'text') : type}
                className={secret ? 'w-full pr-14' : 'w-full'}
              />
              {secret && (
                <Button
                  onPress={() => setHidden(!hidden)}
                  aria-label={hidden ? texts.auth.showPassword : texts.auth.hidePassword}
                  className="absolute top-0 right-0 flex size-12 cursor-pointer items-center justify-center rounded-full text-muted outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-inset"
                >
                  <Icon icon={hidden ? ShowIcon : HideIcon} tone="inherit" />
                </Button>
              )}
            </div>
          )}
          {hint && !fieldState.invalid && <Description>{hint}</Description>}
          <FieldError>{fieldState.error?.message}</FieldError>
        </TextField>
      )}
    />
  );
}
