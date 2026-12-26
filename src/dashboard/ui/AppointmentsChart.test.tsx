import { fireEvent, render, screen } from '@testing-library/react';

import { texts } from '@/shared/texts/es';

import { AppointmentsChart } from './AppointmentsChart';

const t = texts.dashboard;
const period = { type: 'DAY', anchor: '2026-12-25' } as const;
const point = { position: 9, completed: 2, pending: 1, canceled: 0 };

it('the keyboard and a screen reader can go through it bar by bar', () => {
  render(<AppointmentsChart series={[point]} period={period} />);
  const chart = screen.getByRole('slider', { name: t.chart.DAY });
  expect(chart).toHaveAttribute('tabindex', '0');

  fireEvent.keyDown(chart, { key: 'ArrowRight' });
  expect(screen.getByText('8:00 a. m.')).toBeInTheDocument();
  fireEvent.keyDown(chart, { key: 'ArrowRight' });
  expect(screen.getByText('9:00 a. m.')).toBeInTheDocument();
  expect(screen.getByText(t.pointDetail(point))).toBeInTheDocument();
  expect(chart).toHaveAttribute('aria-valuetext', `9:00 a. m.: ${t.pointDetail(point)}`);

  // It does not go past the ends.
  fireEvent.keyDown(chart, { key: 'Home' });
  fireEvent.keyDown(chart, { key: 'ArrowLeft' });
  expect(screen.getByText('8:00 a. m.')).toBeInTheDocument();
});
