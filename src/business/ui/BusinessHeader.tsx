import { AppText } from '@/shared/ui/AppText';

import type { Business } from '../domain/business';
import { BusinessLogo } from './BusinessLogo';

interface Props {
  business: Business;
  /** "h1" where nothing else gives the page its title. */
  as?: 'h1' | 'p';
}

/** Logo, name and tagline: tells people which business they are about to enter. */
export function BusinessHeader({ business, as = 'p' }: Props) {
  const { name, tagline } = business;
  return (
    <div className="flex items-center gap-4">
      <BusinessLogo business={business} />
      <div className="min-w-0 flex-1">
        <AppText as={as} variant="screen">
          {name}
        </AppText>
        {tagline !== '' && <AppText className="text-muted">{tagline}</AppText>}
      </div>
    </div>
  );
}
