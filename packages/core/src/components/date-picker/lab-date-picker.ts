import { type DateFieldOptions, LabDateControl } from '../calendar/lab-date-control.js';
export type {
  LabCalendarMessages,
  LabCalendarSize,
  LabDateChangeDetails,
  LabDateFocusDetails,
  LabDateSelectionMode,
  LabDateValue,
} from '../calendar/contract.js';

/** ISO date input and authored calendar popup, sharing Calendar's value contract. */
export class LabDatePicker extends LabDateControl {
  static override properties = {
    open: {
      converter: {
        fromAttribute: (value: string | null) => (value === null ? null : value !== 'false'),
      },
    },
    defaultOpen: { type: Boolean, attribute: 'default-open' },
    placeholder: {},
    helper: {},
    error: {},
  };
  declare open: boolean | null;
  declare defaultOpen: boolean;
  declare placeholder: string;
  declare helper: string;
  declare error: string;
  constructor() {
    super();
    this.open = null;
    this.defaultOpen = false;
    this.placeholder = 'YYYY-MM-DD';
    this.helper = '';
    this.error = '';
    this.label = 'Date';
  }
  protected override get inline(): boolean {
    return false;
  }
  protected override get fieldOptions(): DateFieldOptions {
    return {
      open: this.open,
      defaultOpen: this.defaultOpen,
      placeholder: this.placeholder,
      helper: this.helper,
      error: this.error,
    };
  }
}
if (!customElements.get('lab-date-picker')) customElements.define('lab-date-picker', LabDatePicker);
declare global {
  interface HTMLElementTagNameMap {
    'lab-date-picker': LabDatePicker;
  }
}
