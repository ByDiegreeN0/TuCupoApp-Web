import { Radio, RadioGroup, ToggleButton } from 'react-aria-components';

import { AppText } from './AppText';

const PILL =
  'flex min-h-12 shrink-0 cursor-pointer items-center justify-center rounded-full bg-surface-secondary px-5 text-foreground transition-colors duration-200 ease-out outline-none hover:bg-surface-tertiary focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-background selected:bg-accent selected:text-accent-foreground';

const PillText = ({ children }: { children: string }) => (
  <AppText as="span" variant="title" className="text-current">
    {children}
  </AppText>
);

interface OptionPillProps {
  text: string;
  selected: boolean;
  onPress: () => void;
}

/**
 * Selectable 48 px pill that acts when pressed. It is a button and not a radio because choosing may
 * move on to the next step, and with radios the arrow keys would choose while only looking around.
 */
export function OptionPill({ text, selected, onPress }: OptionPillProps) {
  return (
    <ToggleButton isSelected={selected} onChange={onPress} className={PILL}>
      <PillText>{text}</PillText>
    </ToggleButton>
  );
}

interface OptionRowProps<T extends string> {
  options: readonly { value: T; text: string }[];
  value: T;
  onChange: (value: T) => void;
  label: string;
  /** On a phone it scrolls to the edge of the screen, beyond the content's margin. */
  atEdge?: boolean;
}

/** A single row of filters that scrolls sideways on a phone; with more room, it wraps instead. */
export function OptionRow<T extends string>({
  options,
  value,
  onChange,
  label,
  atEdge = false,
}: OptionRowProps<T>) {
  return (
    <RadioGroup
      aria-label={label}
      orientation="horizontal"
      value={value}
      onChange={(selected) => onChange(selected as T)}
      className={`scroll-row flex min-w-0 gap-2 md:flex-wrap ${
        atEdge ? 'max-md:-mx-5 max-md:px-5' : '-mx-1.5 px-1.5'
      }`}
    >
      {options.map((option) => (
        <Radio key={option.value} value={option.value} className={PILL}>
          <PillText>{option.text}</PillText>
        </Radio>
      ))}
    </RadioGroup>
  );
}
