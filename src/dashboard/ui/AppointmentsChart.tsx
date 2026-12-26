import { useState, type KeyboardEvent, type PointerEvent } from 'react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, XAxis, YAxis } from 'recharts';

import { texts } from '@/shared/texts/es';
import { AppText } from '@/shared/ui/AppText';

import { axisLabel, fillSeries, pointLabel } from '../domain/period';
import { scale } from '../domain/scale';
import type { Period, SeriesPoint } from '../domain/summary';
import { PARTS } from './PeriodTotals';

const t = texts.dashboard;
const HEIGHT = 150;
const TOP = 8;
const LABELS_HEIGHT = 24;
const AXIS_WIDTH = 28;
const MAX_BAR_WIDTH = 24;
const SEGMENT_GAP = 2;
const RADIUS = 4;
const AXIS_TEXT = { fill: 'var(--muted)', fontSize: 12 };

const totalOf = ({ completed, pending, canceled }: SeriesPoint) => completed + pending + canceled;

interface SegmentProps {
  x?: number;
  y?: number;
  width?: number;
  height?: number;
  fill?: string;
  payload?: SeriesPoint;
  /** Which of the statuses this piece is. */
  part: number;
}

/** A status within a bar: separated from the one below and rounded only at the very top. */
function Segment({ x = 0, y = 0, width = 0, height = 0, fill, payload, part }: SegmentProps) {
  if (!payload || height <= 0) return null;
  const isBottom = PARTS.slice(0, part).every(({ key }) => payload[key] === 0);
  const isTop = PARTS.slice(part + 1).every(({ key }) => payload[key] === 0);
  // The gap comes out of the bar itself; on a very short one it would eat it.
  const gap = !isBottom && height > SEGMENT_GAP * 2 ? SEGMENT_GAP : 0;
  const bottom = y + height - gap;
  const radius = isTop ? Math.min(RADIUS, width / 2, height - gap) : 0;
  return (
    <path
      fill={fill}
      d={`M${x},${bottom} V${y + radius} q0,${-radius} ${radius},${-radius} H${x + width - radius} q${radius},0 ${radius},${radius} V${bottom} Z`}
    />
  );
}

interface Props {
  series: SeriesPoint[];
  period: Period;
}

/** Bars stacked by status. Point, drag or use the arrow keys to read each one. */
export function AppointmentsChart({ series, period }: Props) {
  const [selected, setSelected] = useState<number | null>(null);

  const points = fillSeries(series, period);
  const { step, sections } = scale(Math.max(...points.map(totalOf)));
  const last = points.length - 1;
  const point = selected === null ? undefined : points[selected];
  const pointTitle = point && pointLabel(point.position, period);

  const select = (index: number) => setSelected(Math.max(0, Math.min(last, index)));

  function read({ currentTarget, clientX }: PointerEvent) {
    const { left, width } = currentTarget.getBoundingClientRect();
    const slot = (width - AXIS_WIDTH) / points.length;
    select(Math.floor((clientX - left - AXIS_WIDTH) / slot));
  }

  function move(event: KeyboardEvent) {
    const current = selected ?? -1;
    const target = {
      ArrowRight: current + 1,
      ArrowUp: current + 1,
      ArrowLeft: current - 1,
      ArrowDown: current - 1,
      Home: 0,
      End: last,
    }[event.key];
    if (target === undefined) return;
    // The arrows would also scroll the page.
    event.preventDefault();
    select(target);
  }

  return (
    <div className="flex flex-col gap-3">
      <div>
        <AppText variant="title">{pointTitle ?? t.chart[period.type]}</AppText>
        <AppText variant="detail">{point ? t.pointDetail(point) : t.chartHint}</AppText>
      </div>
      {/* It is announced as a single control that goes from bar to bar: the drawing is not read. */}
      <div
        role="slider"
        tabIndex={0}
        aria-label={t.chart[period.type]}
        aria-valuemin={0}
        aria-valuemax={points.length}
        aria-valuenow={selected === null ? 0 : selected + 1}
        aria-valuetext={point ? `${pointTitle}: ${t.pointDetail(point)}` : t.chartHint}
        onKeyDown={move}
        onPointerDown={read}
        onPointerMove={read}
        onPointerLeave={({ pointerType }) => pointerType === 'mouse' && setSelected(null)}
        className="relative animate-fade touch-pan-y rounded-lg"
        style={{ height: TOP + HEIGHT + LABELS_HEIGHT }}
      >
        {selected !== null && (
          <div
            className="absolute top-0 rounded-lg bg-surface-tertiary"
            style={{
              height: TOP + HEIGHT,
              width: `calc((100% - ${AXIS_WIDTH}px) / ${points.length})`,
              left: `calc(${AXIS_WIDTH}px + (100% - ${AXIS_WIDTH}px) * ${selected / points.length})`,
            }}
          />
        )}
        <div className="pointer-events-none absolute inset-0" aria-hidden>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={points}
              margin={{ top: TOP, right: 0, bottom: 0, left: 0 }}
              barCategoryGap="16%"
              maxBarSize={MAX_BAR_WIDTH}
              accessibilityLayer={false}
            >
              <CartesianGrid vertical={false} stroke="var(--separator)" />
              <YAxis
                width={AXIS_WIDTH}
                domain={[0, step * sections]}
                ticks={Array.from({ length: sections + 1 }, (_, index) => index * step)}
                tick={AXIS_TEXT}
                tickLine={false}
                axisLine={false}
              />
              <XAxis
                dataKey="position"
                height={LABELS_HEIGHT}
                interval={0}
                tickFormatter={(position: number) => axisLabel(position, period)}
                tick={AXIS_TEXT}
                tickLine={false}
                axisLine={{ stroke: 'var(--separator)' }}
              />
              {PARTS.map(({ key, color }, part) => (
                <Bar
                  key={key}
                  dataKey={key}
                  stackId="appointments"
                  fill={color}
                  isAnimationActive={false}
                  shape={<Segment part={part} />}
                />
              ))}
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
