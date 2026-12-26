import { Avatar } from '@heroui/react';

import { initials } from '@/shared/utils/text';

import { Icon } from './Icon';
import { AccountIcon } from './icons';

interface Props {
  name: string;
  photo: string | null;
  size?: 'md' | 'lg';
}

/** Photo or initials. Decorative: the name is always written next to it. */
export function PersonAvatar({ name, photo, size = 'md' }: Props) {
  return (
    // Without the key, removing the photo leaves the avatar waiting for it, with nothing inside.
    <Avatar key={photo ? 'photo' : 'initials'} size={size} aria-hidden>
      {photo && <Avatar.Image src={photo} alt="" />}
      <Avatar.Fallback>{initials(name) || <Icon icon={AccountIcon} />}</Avatar.Fallback>
    </Avatar>
  );
}
