import type { CSSProperties, PropsWithChildren, ReactNode } from 'react';

import { texts } from '@/shared/texts/es';

import { AppText } from './AppText';
import { IconButton } from './IconButton';
import { BackIcon } from './icons';
import { PageTitle } from './PageTitle';
import { useFocusOnOpen } from './useFocusOnOpen';
import { useGoBack } from './useGoBack';

interface Props extends PropsWithChildren {
  title: string;
  detail?: string;
  /** Shows the arrow. Accepts its own action, for example the previous step. */
  back?: boolean | (() => void);
  /** Lists of cards that become a grid need more than a reading width. */
  wide?: boolean;
  action?: ReactNode;
}

export function Screen({ title, detail, back = false, wide = false, action, children }: Props) {
  const goBack = useGoBack();
  const heading = useFocusOnOpen(title);
  return (
    <div
      className="flex min-h-[calc(100dvh-var(--tab-bar))] flex-col bg-background"
      style={wide ? ({ '--page': 'var(--page-wide)' } as CSSProperties) : undefined}
    >
      <PageTitle title={title} />
      <header className="sticky top-0 z-20 bg-background short:static pt-[env(safe-area-inset-top)]">
        <div className="page flex min-h-16 items-center gap-3 py-2">
          {back && (
            <IconButton
              icon={BackIcon}
              label={texts.common.goBack}
              onPress={typeof back === 'function' ? back : goBack}
            />
          )}
          <div className="min-w-0 flex-1">
            <AppText
              ref={heading}
              tabIndex={-1}
              as="h1"
              variant={back ? 'section' : 'screen'}
              className="line-clamp-2"
            >
              {title}
            </AppText>
            {detail && <AppText variant="detail">{detail}</AppText>}
          </div>
          {action}
        </div>
      </header>
      {children}
    </div>
  );
}
