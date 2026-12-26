import { cn } from '@heroui/react';
import type { ComponentProps, ElementType } from 'react';

const VARIANTS = {
  /** Screen title. */
  screen: 'font-figure text-4xl text-foreground',
  /** Section heading. */
  section: 'font-figure text-2xl text-foreground',
  /** Prominent times, dates and figures. The size is set with className. */
  figure: 'font-figure text-3xl text-foreground',
  title: 'text-base font-semibold text-foreground',
  body: 'text-base font-normal text-foreground',
  detail: 'text-sm font-normal text-muted',
} as const;

const TAGS: Partial<Record<keyof typeof VARIANTS, ElementType>> = { screen: 'h1', section: 'h2' };

interface Props extends ComponentProps<'p'> {
  variant?: keyof typeof VARIANTS;
  /** The HTML tag. Titles are headings and the rest are paragraphs unless told otherwise. */
  as?: 'p' | 'span' | 'div' | 'h1' | 'h2' | 'h3' | 'dt' | 'dd';
}

export function AppText({ variant = 'body', as, className, ...rest }: Props) {
  const Tag: ElementType = as ?? TAGS[variant] ?? 'p';
  return <Tag {...rest} className={cn('block wrap-break-word', VARIANTS[variant], className)} />;
}
