import { useState } from 'react';

import { AppText } from '@/shared/ui/AppText';
import { initials } from '@/shared/utils/text';

import type { Business } from '../domain/business';

interface Props {
  business: Business;
  /** Next to the menu there is less room than on the sign-in screen. */
  small?: boolean;
}

/** The logo or, if there is none or it does not load, the initials on the primary color. */
export function BusinessLogo({ business: { name, logo }, small = false }: Props) {
  const [failed, setFailed] = useState<string | null>(null);
  const size = small ? 'size-12' : 'size-18';
  if (logo && logo !== failed) {
    return (
      <img
        src={logo}
        alt=""
        className={`${size} shrink-0 object-contain`}
        onError={() => setFailed(logo)}
      />
    );
  }
  return (
    <div
      className={`${size} flex shrink-0 items-center justify-center rounded-2xl bg-accent`}
      aria-hidden
    >
      <AppText
        as="span"
        variant="section"
        className={`text-accent-foreground ${small ? 'text-lg' : ''}`}
      >
        {initials(name)}
      </AppText>
    </div>
  );
}
