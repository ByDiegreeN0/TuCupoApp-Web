import { Switch } from '@heroui/react';

interface Props {
  label: string;
  value: boolean;
  onChange: (value: boolean) => void;
}

/** The text goes next to it, so the name is only for screen readers. */
export function AppSwitch({ label, value, onChange }: Props) {
  return (
    <Switch isSelected={value} onChange={onChange} aria-label={label}>
      <Switch.Content>
        <Switch.Control>
          <Switch.Thumb />
        </Switch.Control>
      </Switch.Content>
    </Switch>
  );
}
