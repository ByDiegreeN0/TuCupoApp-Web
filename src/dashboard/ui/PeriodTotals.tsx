import { STATUS_LOOK } from '@/appointments';
import { texts } from '@/shared/texts/es';
import { AppText } from '@/shared/ui/AppText';
import { Icon } from '@/shared/ui/Icon';
import { withThousands } from '@/shared/utils/currency';

import type { Totals } from '../domain/summary';

const t = texts.dashboard;

/** Same order and colors as the bars: it doubles as the chart's legend. */
export const PARTS = [
  { key: 'completed', status: 'COMPLETED', background: 'bg-success', color: 'var(--success)' },
  { key: 'pending', status: 'PENDING', background: 'bg-warning', color: 'var(--warning)' },
  { key: 'canceled', status: 'CANCELED', background: 'bg-muted', color: 'var(--muted)' },
] as const;

export function PeriodTotals({ totals }: { totals: Totals }) {
  return (
    <div className="flex flex-col gap-4">
      <AppText className="flex flex-wrap items-baseline gap-x-3 text-muted">
        <AppText as="span" variant="figure" className="text-7xl">
          {withThousands(totals.booked)}
        </AppText>{' '}
        <span>{t.booked(totals.booked)}</span>
      </AppText>
      {totals.booked > 0 && (
        <div className="flex h-2 gap-0.5 overflow-hidden rounded-full" aria-hidden>
          {PARTS.filter(({ key }) => totals[key] > 0).map(({ key, background }) => (
            <div
              key={key}
              className={`transition-[flex-grow] duration-200 ease-out ${background}`}
              style={{ flexGrow: totals[key], flexBasis: 0 }}
            />
          ))}
        </div>
      )}
      <dl className="flex flex-wrap gap-3">
        {PARTS.map(({ key, status }) => (
          // The number goes on top, but the name is read first.
          <div key={key} className="flex min-w-20 flex-1 flex-col-reverse justify-end gap-0.5">
            <AppText as="dt" variant="detail">
              {t[key]}
            </AppText>
            <dd className="flex items-center gap-1.5">
              <Icon icon={STATUS_LOOK[status].icon} tone={STATUS_LOOK[status].tone} size={18} />
              <AppText as="span" variant="figure" className="text-2xl">
                {withThousands(totals[key])}
              </AppText>
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
