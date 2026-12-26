import { routes } from '@/shared/navigation/routes';
import { AppLink } from '@/shared/ui/AppLink';
import { AppText } from '@/shared/ui/AppText';
import { CARD_LINK } from '@/shared/ui/cardLink';
import { Icon } from '@/shared/ui/Icon';
import { ForwardIcon } from '@/shared/ui/icons';
import { PersonAvatar } from '@/shared/ui/PersonAvatar';

import type { Client } from '../domain/client';

export function ClientCard({ client }: { client: Client }) {
  const { id, name, phone, email, photo } = client;
  return (
    <AppLink
      to={routes.client(id)}
      aria-label={`${name}, ${phone}, ${email}`}
      className={CARD_LINK}
    >
      <PersonAvatar name={name} photo={photo} />
      <div className="min-w-0 flex-1">
        <AppText variant="title" className="truncate">
          {name}
        </AppText>
        <AppText variant="detail">{phone}</AppText>
        <AppText variant="detail" className="truncate">
          {email}
        </AppText>
      </div>
      <Icon icon={ForwardIcon} tone="muted" />
    </AppLink>
  );
}
