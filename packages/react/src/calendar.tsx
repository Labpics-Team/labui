'use client';
import type { ReactNode } from 'react';
import { DateControl, type DateControlProps } from './components/date-control.js';
export interface CalendarProps extends DateControlProps {}
/** Date-only calendar with authored small/medium geometry. */
export function Calendar(props: CalendarProps): ReactNode {
  return <DateControl {...props} inline />;
}
