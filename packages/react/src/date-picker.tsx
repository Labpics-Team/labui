'use client';
import type { ReactNode } from 'react';
import {
  DateControl,
  type DateControlProps,
  type DatePickerOptions,
} from './components/date-control.js';
export interface DatePickerProps extends DateControlProps, DatePickerOptions {}
/** ISO date input with the same calendar, bounds, range and empty-value contract. */
export function DatePicker({ label = 'Date', ...props }: DatePickerProps): ReactNode {
  return <DateControl {...props} label={label} inline={false} />;
}
