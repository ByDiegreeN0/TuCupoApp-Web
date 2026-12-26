import type { CSSProperties, PropsWithChildren } from 'react';

interface Props extends PropsWithChildren {
  index?: number;
  className?: string;
}

/** Soft entrance for list items and sections. "Reduce motion" turns it off (see global.css). */
export function FadeInView({ index = 0, className = '', children }: Props) {
  return (
    <div className={`animate-enter ${className}`} style={{ '--index': index } as CSSProperties}>
      {children}
    </div>
  );
}
