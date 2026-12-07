import { LabDateControl } from './lab-date-control.js';
export type {
  LabCalendarMessages,
  LabCalendarSize,
  LabDateChangeDetails,
  LabDateFocusDetails,
  LabDateSelectionMode,
  LabDateValue,
} from './contract.js';

/** Inline calendar, with date-only single or contiguous range selection. */
export class LabCalendar extends LabDateControl {}

if (!customElements.get('lab-calendar')) customElements.define('lab-calendar', LabCalendar);
declare global {
  interface HTMLElementTagNameMap {
    'lab-calendar': LabCalendar;
  }
}
