import { Card } from '@heroui/react';
import type { ComponentProps } from 'react';

/** The app's rounded container. */
export function AppCard(props: ComponentProps<typeof Card>) {
  return <Card {...props} />;
}
