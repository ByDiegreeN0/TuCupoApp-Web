import { SearchField } from '@heroui/react';

import { texts } from '@/shared/texts/es';

interface Props {
  value: string;
  onChange: (value: string) => void;
  /** Explains what can be searched. It is also the accessible label. */
  hint: string;
}

export function SearchInput({ value, onChange, hint }: Props) {
  return (
    <SearchField value={value} onChange={onChange} aria-label={hint} fullWidth>
      <SearchField.Group>
        <SearchField.SearchIcon />
        <SearchField.Input placeholder={hint} autoCorrect="off" autoCapitalize="none" />
        <SearchField.ClearButton aria-label={texts.common.clearSearch} />
      </SearchField.Group>
    </SearchField>
  );
}
