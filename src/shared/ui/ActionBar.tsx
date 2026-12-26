import type { PropsWithChildren } from 'react';

interface Props extends PropsWithChildren {
  /** true when there are no tabs below and the phone's edge must be respected. */
  atEdge?: boolean;
}

/** Actions always at hand: fixed at the bottom of the window while the content scrolls behind. */
export function ActionBar({ atEdge = false, children }: Props) {
  return (
    <div
      className={`sticky z-20 mt-auto border-t short:static border-separator bg-background ${
        atEdge ? 'bottom-0 pb-edge' : 'bottom-(--tab-bar) pb-3'
      }`}
    >
      <div className="page flex flex-col gap-2 pt-3">{children}</div>
    </div>
  );
}
