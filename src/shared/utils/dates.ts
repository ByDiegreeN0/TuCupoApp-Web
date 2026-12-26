/**
 * Business dates.
 *
 * - An INSTANT is stored as ISO 8601 in UTC: "2026-12-25T20:30:00.000Z".
 * - A DAY is represented by its local key: "2026-12-25".
 *
 * Colombia has no daylight saving time, so a fixed offset is enough. If the
 * business moves to a zone with clock changes, this is the only file to
 * replace.
 */
const OFFSET_MINUTES = -5 * 60;
const MS_PER_MINUTE = 60_000;
const MS_PER_DAY = 24 * 60 * MS_PER_MINUTE;

const WEEKDAYS = [
  'domingo',
  'lunes',
  'martes',
  'miércoles',
  'jueves',
  'viernes',
  'sábado',
] as const;
const MONTHS = [
  'enero',
  'febrero',
  'marzo',
  'abril',
  'mayo',
  'junio',
  'julio',
  'agosto',
  'septiembre',
  'octubre',
  'noviembre',
  'diciembre',
] as const;

/** Local day key: "YYYY-MM-DD". */
export type DayKey = string;

/** Date whose UTC fields hold the business's local time. */
function asLocal(instant: string | Date): Date {
  return new Date(new Date(instant).getTime() + OFFSET_MINUTES * MS_PER_MINUTE);
}

function parts(day: DayKey) {
  const [year = 0, month = 1, dayNumber = 1] = day.split('-').map(Number);
  return { year, month, dayNumber };
}

const twoDigits = (value: number) => String(value).padStart(2, '0');
const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

export function toDayKey(instant: string | Date): DayKey {
  return asLocal(instant).toISOString().slice(0, 10);
}

export function combineDayAndTime(day: DayKey, time: string): string {
  const [hours = 0, minutes = 0] = time.split(':').map(Number);
  const { year, month, dayNumber } = parts(day);
  const utc = Date.UTC(year, month - 1, dayNumber, hours, minutes) - OFFSET_MINUTES * MS_PER_MINUTE;
  return new Date(utc).toISOString();
}

export function minutesOfDay(instant: string | Date): number {
  const local = asLocal(instant);
  return local.getUTCHours() * 60 + local.getUTCMinutes();
}

export function toMinutes(time: string): number {
  const [hours = 0, minutes = 0] = time.split(':').map(Number);
  return hours * 60 + minutes;
}

export function toTime(minutes: number): string {
  return `${twoDigits(Math.floor(minutes / 60))}:${twoDigits(minutes % 60)}`;
}

export function weekday(day: DayKey): number {
  const { year, month, dayNumber } = parts(day);
  return new Date(Date.UTC(year, month - 1, dayNumber)).getUTCDay();
}

export function addDays(day: DayKey, count: number): DayKey {
  const { year, month, dayNumber } = parts(day);
  return new Date(Date.UTC(year, month - 1, dayNumber) + count * MS_PER_DAY)
    .toISOString()
    .slice(0, 10);
}

/** First day of the month `months` away. */
export function firstDayOfMonth(day: DayKey, months = 0): DayKey {
  const { year, month } = parts(day);
  return new Date(Date.UTC(year, month - 1 + months, 1)).toISOString().slice(0, 10);
}

export function addMinutes(instant: string, minutes: number): string {
  return new Date(new Date(instant).getTime() + minutes * MS_PER_MINUTE).toISOString();
}

export function formatTime(instant: string | Date): string {
  const minutes = minutesOfDay(instant);
  const hour24 = Math.floor(minutes / 60);
  const hour12 = hour24 % 12 === 0 ? 12 : hour24 % 12;
  return `${hour12}:${twoDigits(minutes % 60)} ${hour24 < 12 ? 'a. m.' : 'p. m.'}`;
}

/** "3:30 p. m." split to show the time large and the period small. */
export function timeParts(instant: string | Date): { time: string; period: string } {
  const [time = '', ...rest] = formatTime(instant).split(' ');
  return { time, period: rest.join(' ') };
}

/** "Sábado 5 de diciembre". */
export function formatLongDay(day: DayKey): string {
  const { month, dayNumber } = parts(day);
  return capitalize(`${WEEKDAYS[weekday(day)]} ${dayNumber} de ${MONTHS[month - 1]}`);
}

export function formatShortDay(day: DayKey): string {
  const { month, dayNumber } = parts(day);
  return `${WEEKDAYS[weekday(day)]?.slice(0, 3)} ${dayNumber} ${MONTHS[month - 1]?.slice(0, 3)}`;
}

export function formatMonth(day: DayKey): string {
  const { year, month } = parts(day);
  return capitalize(`${MONTHS[month - 1]} de ${year}`);
}

export function shortMonthName(index: number): string {
  return MONTHS[index]?.slice(0, 3) ?? '';
}

export function formatDate(day: DayKey): string {
  const { year, month, dayNumber } = parts(day);
  return `${dayNumber} de ${MONTHS[month - 1]} de ${year}`;
}

export function formatRelativeDay(day: DayKey, now: Date): string {
  const today = toDayKey(now);
  if (day === today) return 'Hoy';
  if (day === addDays(today, 1)) return 'Mañana';
  if (day === addDays(today, -1)) return 'Ayer';
  const sameYear = parts(day).year === parts(today).year;
  return formatLongDay(day) + (sameYear ? '' : ` de ${parts(day).year}`);
}

export function formatDuration(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  if (hours === 0) return `${rest} min`;
  return rest === 0 ? `${hours} h` : `${hours} h ${rest} min`;
}
