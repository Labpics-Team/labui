import { calendarProfile } from '@labpics/ui-tokens';
import { parse } from '@zag-js/date-picker';

export type LabCalendarSize = 's' | 'm';
export type LabDateSelectionMode = 'single' | 'range';
/** ISO calendar dates (YYYY-MM-DD), without a time or time zone. [] is empty. */
export type LabDateValue = readonly string[];
export interface LabDateChangeDetails {
  value: string[];
  complete: boolean;
}
export interface LabDateFocusDetails {
  focusedValue: string;
}
export interface LabDateBounds {
  min?: string;
  max?: string;
  unavailableDates?: readonly string[];
}
export interface LabCalendarMessages {
  previous: string;
  next: string;
  clear: string;
  choose: string;
  start: string;
  end: string;
  empty: string;
  invalid: string;
  required: string;
  incomplete: string;
  format: string;
  events: string;
}
const english: LabCalendarMessages = {
  previous: 'Previous month',
  next: 'Next month',
  clear: 'Clear dates',
  choose: 'Choose date',
  start: 'Start date',
  end: 'End date',
  empty: 'No date selected',
  invalid: 'Choose an available date within the allowed range.',
  required: 'Choose a date.',
  incomplete: 'Choose the end date.',
  format: 'Date format: YYYY-MM-DD',
  events: 'Events',
};
const russian: LabCalendarMessages = {
  previous: 'Предыдущий месяц',
  next: 'Следующий месяц',
  clear: 'Очистить даты',
  choose: 'Выбрать дату',
  start: 'Начальная дата',
  end: 'Конечная дата',
  empty: 'Дата не выбрана',
  invalid: 'Выберите доступную дату в разрешённом диапазоне.',
  required: 'Выберите дату.',
  incomplete: 'Выберите конечную дату.',
  format: 'Формат даты: ГГГГ-ММ-ДД',
  events: 'События',
};
export function calendarMessages(
  locale = 'en-US',
  overrides: Partial<LabCalendarMessages> = {},
): LabCalendarMessages {
  return { ...(locale.toLowerCase().startsWith('ru') ? russian : english), ...overrides };
}
/** Date-only wire format deliberately stays within four-digit common-era years. */
export const calendarMinimum = '0001-01-01';
export const calendarMaximum = '9999-12-31';
export function calendarMonthTitle(month: string, year: number): string {
  return `${month}, ${year}`;
}
export function calendarWeekday(locale: string, short: string): string {
  return locale.toLowerCase().startsWith('en') ? short.slice(0, 2) : short;
}
export function calendarDayLabel(
  date: string,
  count: number,
  messages: LabCalendarMessages,
): string {
  return count ? `${date}, ${messages.events}: ${count}` : date;
}
/** Strict parser: arithmetic and validation belong to the supported date library. */
export function isCalendarDate(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  try {
    return parse(value).toString() === value;
  } catch {
    return false;
  }
}
export function calendarBoundsValid({ min = '', max = '' }: LabDateBounds): boolean {
  return (
    (!min || isCalendarDate(min)) && (!max || isCalendarDate(max)) && (!min || !max || min <= max)
  );
}
export function calendarDateAvailable(date: string, bounds: LabDateBounds = {}): boolean {
  return (
    calendarBoundsValid(bounds) &&
    isCalendarDate(date) &&
    (!bounds.min || date >= bounds.min) &&
    (!bounds.max || date <= bounds.max) &&
    !bounds.unavailableDates?.includes(date)
  );
}
/** Constraints never invent a selected day by clamping invalid consumer input. */
export function calendarSelection(
  value: LabDateValue | null | undefined,
  mode: LabDateSelectionMode = 'single',
  bounds: LabDateBounds = {},
): string[] {
  if (!Array.isArray(value) || !calendarBoundsValid(bounds)) return [];
  const selected = value.slice(0, mode === 'range' ? 2 : 1);
  if (selected.some((date) => !calendarDateAvailable(date, bounds))) return [];
  if (mode === 'range' && selected.length === 2) {
    selected.sort();
    const [start, end] = selected;
    if (
      start &&
      end &&
      bounds.unavailableDates?.some((date) => isCalendarDate(date) && date >= start && date <= end)
    )
      return [];
  }
  return selected;
}
export function dateSelectionComplete(value: LabDateValue, mode: LabDateSelectionMode): boolean {
  return value.length === (mode === 'range' ? 2 : 1);
}
export function calendarIndicatorCount(value: number | undefined): number {
  return typeof value === 'number' && Number.isFinite(value)
    ? Math.max(0, Math.min(calendarProfile.dots.max, Math.trunc(value)))
    : 0;
}
export const calendarIndicatorKeys = Array.from(
  { length: calendarProfile.dots.max },
  (_, index) => `indicator-${index + 1}`,
);
