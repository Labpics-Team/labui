import { mountMaterialRuntime } from '@labpics/ui-materials';
import { materialCss } from '@labpics/ui-materials/css';
import * as datePicker from '@zag-js/date-picker';
import { VanillaMachine, normalizeProps } from '@zag-js/vanilla';
import {
  type PropertyDeclarations,
  type TemplateResult,
  css,
  html,
  isServer,
  nothing,
  unsafeCSS,
} from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import type { MachineModule, SchemaOf } from '../../behaviors/types.js';
import { LabFormElement } from '../../lit/lab-form-element.js';
import type { ZagController } from '../../lit/zag-controller.js';
import { inputCss } from '../input/styles.js';
import {
  type LabCalendarMessages,
  type LabCalendarSize,
  type LabDateChangeDetails,
  type LabDateFocusDetails,
  type LabDateSelectionMode,
  type LabDateValue,
  calendarBoundsValid,
  calendarDayLabel,
  calendarDraftSelection,
  calendarFormSelection,
  calendarIndicatorCount,
  calendarMaximum,
  calendarMessages,
  calendarMinimum,
  calendarMonthTitle,
  calendarSelection,
  calendarWeekday,
  dateSelectionComplete,
  dateSelectionsEqual,
  isCalendarDate,
} from './contract.js';
import { type CalendarPopup, mountCalendarPopup } from './runtime.js';
import { calendarCss } from './styles.js';

type Schema = SchemaOf<datePicker.Service>;
// Native top-layer dismissal owns focus/outside interaction. Zag owns date navigation.
const module: MachineModule<Schema, datePicker.Api> = {
  ...datePicker,
  machine: {
    ...datePicker.machine,
    implementations: {
      ...datePicker.machine.implementations,
      effects: { ...datePicker.machine.implementations?.effects, trackDismissableElement() {} },
    },
  },
};

export interface DateFieldOptions {
  open: boolean | null;
  defaultOpen: boolean;
  placeholder: string;
  helper: string;
  error: string;
}

/** Shared date-only state, form ownership and authored calendar for both elements. */
export abstract class LabDateControl extends LabFormElement {
  static override properties: PropertyDeclarations = {
    size: { reflect: true },
    value: { type: Array },
    defaultValue: { type: Array, attribute: 'default-value' },
    selectionMode: { attribute: 'selection-mode', reflect: true },
    defaultFocusedValue: { attribute: 'default-focused-value' },
    min: {},
    max: {},
    unavailableDates: { type: Array, attribute: 'unavailable-dates' },
    indicators: { type: Object },
    locale: {},
    startOfWeek: { type: Number, attribute: 'start-of-week' },
    messages: { type: Object },
    label: {},
    name: { reflect: true },
    disabled: { type: Boolean, reflect: true },
    readonly: { type: Boolean, reflect: true },
    required: { type: Boolean, reflect: true },
    invalid: { type: Boolean, reflect: true },
    localValue: { state: true },
    draft: { state: true },
    selectionFeedback: { state: true },
  };
  declare size: LabCalendarSize;
  /** null is uncontrolled; [] is a controlled empty selection. */
  declare value: LabDateValue | null;
  declare defaultValue: LabDateValue;
  declare selectionMode: LabDateSelectionMode;
  declare defaultFocusedValue: string;
  declare min: string;
  declare max: string;
  declare unavailableDates: readonly string[];
  /** Per-day status indicator count, clamped to the authored 0–5 dots. */
  declare indicators: Readonly<Record<string, number>>;
  declare locale: string;
  /** Sunday = 0; Monday = 1. */
  declare startOfWeek: number;
  declare messages: Partial<LabCalendarMessages>;
  declare label: string;
  declare name: string;
  declare disabled: boolean;
  declare readonly: boolean;
  declare required: boolean;
  declare invalid: boolean;
  private declare localValue: LabDateValue | undefined;
  private declare draft: readonly string[] | undefined;
  private declare selectionFeedback: 'draft' | 'selection' | undefined;
  private initialValue?: LabDateValue;
  private lastValue = '';
  private readonly machineCtl: ZagController<Schema, datePicker.Api>;
  private popup?: CalendarPopup;
  private disposeMaterial?: () => void;
  private resumeFocus?: string;
  private resumeOpen?: boolean;

  constructor() {
    super();
    this.size = 'm';
    this.value = null;
    this.defaultValue = [];
    this.selectionMode = 'single';
    this.defaultFocusedValue = '';
    this.min = '';
    this.max = '';
    this.unavailableDates = [];
    this.indicators = {};
    this.locale = 'en-US';
    this.startOfWeek = 0;
    this.messages = {};
    this.label = 'Calendar';
    this.name = '';
    this.disabled = false;
    this.readonly = false;
    this.required = false;
    this.invalid = false;
    this.localValue = undefined;
    this.draft = undefined;
    this.selectionFeedback = undefined;
    this.machineCtl = this.runMachine(module, () => this.machineProps());
  }
  protected get inline(): boolean {
    return true;
  }
  protected get fieldOptions(): DateFieldOptions {
    return { open: null, defaultOpen: false, placeholder: 'YYYY-MM-DD', helper: '', error: '' };
  }
  private get bounds() {
    return { min: this.min, max: this.max, unavailableDates: this.unavailableDates };
  }
  private get text(): LabCalendarMessages {
    return calendarMessages(this.locale, this.messages);
  }
  private get effectiveDisabled(): boolean {
    return this.disabled || this.disabledByForm || !calendarBoundsValid(this.bounds);
  }
  private get acceptedDates(): string[] {
    return calendarSelection(
      this.value ?? this.localValue ?? this.initialValue ?? this.defaultValue,
      this.selectionMode,
    );
  }
  get currentValue(): string[] {
    return calendarSelection(this.acceptedDates, this.selectionMode, this.bounds);
  }
  private get selectionError(): string {
    if (this.selectionFeedback === 'selection') return this.text.invalid;
    if (this.draft) {
      if (this.selectionFeedback !== 'draft') return '';
      const { issue } = calendarDraftSelection(this.draft, this.selectionMode, this.bounds);
      return issue ? this.text[issue] : '';
    }
    return !this.readonly &&
      !this.effectiveDisabled &&
      this.acceptedDates.length > this.currentValue.length
      ? this.text.invalid
      : '';
  }
  get currentOpen(): boolean {
    return !this.inline && this.api.open;
  }
  /** Requests an empty value. Controlled inputs are never mutated. */
  clear(): void {
    this.accept([]);
  }
  private accept(values: readonly string[], edited?: readonly string[]): void {
    if (this.effectiveDisabled || this.readonly) return;
    const value = calendarSelection(values, this.selectionMode, this.bounds);
    if (values.length && value.length !== values.length) {
      this.selectionFeedback = 'selection';
      return;
    }
    this.selectionFeedback = undefined;
    // A blur may be the first part of clicking Save. A controlled proposal
    // remains an edit until the owner actually accepts a different value.
    this.draft =
      this.value !== null && !dateSelectionsEqual(this.acceptedDates, value) ? edited : undefined;
    if (this.value === null) this.localValue = value;
    if (!this.restoringForm)
      this.dispatchEvent(
        new CustomEvent<LabDateChangeDetails>('value-change', {
          detail: { value, complete: dateSelectionComplete(value, this.selectionMode) },
          bubbles: true,
          composed: true,
        }),
      );
    this.requestUpdate();
  }
  private machineProps(): datePicker.Props {
    const validBounds = calendarBoundsValid(this.bounds);
    const focus = this.resumeFocus || this.defaultFocusedValue;
    return {
      // Shadow-root-scoped ids survive SSR hydration without a global counter.
      id: 'lab-date',
      inline: this.inline,
      open: this.inline
        ? true
        : this.effectiveDisabled || this.readonly
          ? false
          : (this.fieldOptions.open ?? undefined),
      defaultOpen: this.resumeOpen ?? this.fieldOptions.defaultOpen,
      value: this.currentValue.map((value) => datePicker.parse(value)),
      defaultFocusedValue: isCalendarDate(focus) ? datePicker.parse(focus) : undefined,
      selectionMode: this.selectionMode,
      min: datePicker.parse(validBounds && this.min ? this.min : calendarMinimum),
      max: datePicker.parse(validBounds && this.max ? this.max : calendarMaximum),
      isDateUnavailable: (date) => this.unavailableDates.includes(date.toString()),
      locale: this.locale,
      timeZone: 'UTC',
      startOfWeek: Math.max(0, Math.min(6, Math.trunc(this.startOfWeek || 0))),
      fixedWeeks: true,
      minView: 'day',
      maxView: 'day',
      closeOnSelect: !this.inline,
      disabled: this.effectiveDisabled,
      readOnly: this.readonly,
      format: (date) => date.toString(),
      parse: (value) => (isCalendarDate(value) ? datePicker.parse(value) : undefined),
      positioning: { placement: 'bottom-start', strategy: 'fixed', gutter: 8 },
      onValueChange: (detail) => this.accept(detail.value.map((date) => date.toString())),
      onFocusChange: (detail) => {
        this.resumeFocus = detail.focusedValue.toString();
        this.dispatchEvent(
          new CustomEvent<LabDateFocusDetails>('focus-change', {
            detail: { focusedValue: this.resumeFocus },
            bubbles: true,
            composed: true,
          }),
        );
      },
      onOpenChange: (detail) => {
        if (!this.inline)
          this.dispatchEvent(
            new CustomEvent<{ open: boolean }>('open-change', {
              detail: { open: detail.open },
              bubbles: true,
              composed: true,
            }),
          );
      },
    };
  }
  private get api(): datePicker.Api {
    return isServer || !this.isConnected
      ? datePicker.connect(
          new VanillaMachine(module.machine, () => this.machineProps()).service,
          normalizeProps,
        )
      : this.machineCtl.api;
  }
  protected override willUpdate(): void {
    this.initialValue ??= [...this.defaultValue];
    // Availability changes the validation of this edit, not its starting value.
    const key = JSON.stringify([this.selectionMode, ...this.acceptedDates]);
    if (key !== this.lastValue) {
      this.draft = undefined;
      this.selectionFeedback = undefined;
      this.lastValue = key;
    }
  }
  protected override restoreFormState(state: string | undefined): void {
    if (this.value !== null && state !== undefined) return;
    this.draft = undefined;
    this.selectionFeedback = undefined;
    if (this.value !== null) return;
    let restored: LabDateValue = this.initialValue ?? this.defaultValue;
    if (state !== undefined) {
      try {
        const parsed: unknown = JSON.parse(state);
        if (Array.isArray(parsed)) restored = parsed;
      } catch {
        restored = [];
      }
    }
    this.localValue = calendarSelection(restored, this.selectionMode);
  }
  static override styles = [
    css`:host { display: block; min-inline-size: 0; }`,
    unsafeCSS(materialCss),
    unsafeCSS(inputCss),
    unsafeCSS(calendarCss),
  ];

  private renderCalendar(): TemplateResult {
    const api = this.api;
    const content = api.getContentProps();
    const table = api.getTableProps();
    const previous = api.getPrevTriggerProps();
    const next = api.getNextTriggerProps();
    return html`<section id=${content.id} data-lab-calendar data-size=${this.size} role="group" aria-label=${this.label}
      ?hidden=${!api.open} aria-disabled=${this.effectiveDisabled ? 'true' : nothing}>
      <span class="lab-calendar-surface lab-material lab-material--base" aria-hidden="true"></span>
      <div class="lab-calendar-header">
        <h2 class="lab-calendar-title" id="lab-date-title" aria-live="polite" aria-atomic="true">${calendarMonthTitle(api.format(api.visibleRange.start, { month: 'long', timeZone: 'UTC' }), api.visibleRange.start.year)}</h2>
        <button class="lab-calendar-nav lab-calendar-prev" type="button" aria-label=${this.text.previous} ?disabled=${previous.disabled}><span class="lab-calendar-chevron" aria-hidden="true"></span></button>
        <button class="lab-calendar-nav lab-calendar-next" type="button" aria-label=${this.text.next} ?disabled=${next.disabled}><span class="lab-calendar-chevron" aria-hidden="true"></span></button>
      </div>
      <div class="lab-calendar-body"><table id=${table.id} class="lab-calendar-table" role="grid" aria-labelledby="lab-date-title"
        aria-readonly=${this.readonly ? 'true' : nothing} aria-disabled=${this.effectiveDisabled ? 'true' : nothing}
        aria-multiselectable=${this.selectionMode === 'range' ? 'true' : nothing}>
        <thead><tr role="row">${api.weekDays.map((day) => html`<th role="columnheader" scope="col" abbr=${day.long}><span class="lab-calendar-weekday">${calendarWeekday(this.locale, day.short)}</span></th>`)}</tr></thead>
        <tbody>${api.weeks.map(
          (week) =>
            html`<tr role="row">${repeat(
              week,
              (date) => date.toString(),
              (date) => {
                const options = { value: date, disabled: this.effectiveDisabled || this.readonly };
                const state = api.getDayTableCellState(options);
                const cell = api.getDayTableCellTriggerProps(options);
                const count = calendarIndicatorCount(this.indicators[date.toString()]);
                return html`<td role="gridcell" aria-selected=${String(state.selected || state.inRange)} aria-disabled=${!state.selectable ? 'true' : nothing}
            aria-current=${state.today ? 'date' : nothing} data-value=${date.toString()}>
            <button type="button" class="lab-calendar-day" id=${cell.id} data-value=${date.toString()} data-view="day"
              tabindex=${this.effectiveDisabled ? -1 : state.focused ? 0 : -1} ?disabled=${this.effectiveDisabled}
              aria-label=${calendarDayLabel(state.valueText, count, this.text)} aria-disabled=${!state.selectable ? 'true' : nothing}
              ?data-selected=${state.selected} ?data-in-range=${state.inRange} ?data-range-start=${state.firstInRange}
              ?data-range-end=${state.lastInRange} ?data-outside-range=${state.outsideRange} ?data-today=${state.today}>
              ${date.day}${count ? html`<span class="lab-calendar-dots" aria-hidden="true">${Array.from({ length: count }, () => html`<span class="lab-calendar-dot"></span>`)}</span>` : nothing}
            </button>
          </td>`;
              },
            )}</tr>`,
        )}</tbody>
      </table></div>
    </section>`;
  }
  private readDraft(): string[] {
    return Array.from(
      this.renderRoot.querySelectorAll<HTMLInputElement>('.lab-date-input'),
      (input) => input.value,
    );
  }
  private commitInput(): void {
    if (this.effectiveDisabled || this.readonly) return;
    this.draft = this.readDraft();
    const { value, issue } = calendarDraftSelection(this.draft, this.selectionMode, this.bounds);
    if (issue) this.selectionFeedback = 'draft';
    else this.accept(value, this.draft);
  }
  private renderField(index: number): TemplateResult {
    const api = this.api;
    const input = api.getInputProps({ index });
    const text =
      this.selectionMode === 'range' ? (index === 0 ? this.text.start : this.text.end) : this.label;
    const dates = this.readonly ? this.currentValue : this.acceptedDates;
    return html`<div class="lab-date-picker-field" data-lab-input data-size=${this.size} ?data-disabled=${this.effectiveDisabled}
      ?data-readonly=${this.readonly} ?data-invalid=${this.invalid || !!this.selectionError}>
      <div class="lab-input-frame" data-lab-optical>
        <label class="lab-field-label" for=${input.id}>${text}${this.required ? html`<span class="lab-field-required-mark"> *</span>` : nothing}</label>
        <input class="lab-field-control lab-date-input" id=${input.id} type="text" inputmode="numeric" autocomplete="off"
          .value=${this.draft?.[index] ?? dates[index] ?? ''} placeholder=${this.fieldOptions.placeholder}
          ?disabled=${this.effectiveDisabled} ?readonly=${this.readonly} ?required=${this.required}
          aria-invalid=${this.invalid || !!this.selectionError ? 'true' : nothing}
          aria-describedby="lab-date-help" aria-errormessage=${this.selectionError || this.invalid ? 'lab-date-error' : nothing}
          @input=${() => {
            this.draft = this.readDraft();
            this.selectionFeedback = undefined;
            this.syncForm();
          }}
          @blur=${() => this.commitInput()} @keydown=${(event: KeyboardEvent) => {
            if (event.key === 'Enter') {
              event.preventDefault();
              this.commitInput();
            }
            if (
              event.key === 'ArrowDown' &&
              event.altKey &&
              !this.effectiveDisabled &&
              !this.readonly
            ) {
              event.preventDefault();
              api.setOpen(true);
            }
          }}>
        <fieldset class="lab-input-outline" aria-hidden="true"><legend>${text}${this.required ? ' *' : ''}</legend></fieldset>
      </div>
    </div>`;
  }
  override render(): TemplateResult {
    const api = this.api;
    if (this.inline)
      return html`${this.renderCalendar()}<span class="lab-calendar-sr" role="status">${this.selectionError || (this.currentValue.length ? '' : this.text.empty)}</span>`;
    return html`<div data-lab-date-picker>
      <div class="lab-date-picker-controls">${this.renderField(0)}${this.selectionMode === 'range' ? this.renderField(1) : nothing}
        <button type="button" class="lab-date-picker-trigger" id=${api.getTriggerProps().id} aria-haspopup="dialog"
          aria-expanded=${String(api.open)} aria-controls="lab-date-plane" ?disabled=${this.effectiveDisabled || this.readonly}
          @click=${() => api.setOpen(!api.open)}>${this.text.choose}</button>
        <button type="button" class="lab-date-picker-clear" ?disabled=${this.effectiveDisabled || this.readonly || !this.acceptedDates.length}
          @click=${() => this.clear()}>${this.text.clear}</button>
      </div>
      <div class="lab-field-helper" id="lab-date-help">${this.fieldOptions.helper || this.text.format}</div>
      <div class="lab-field-error" id="lab-date-error" role="alert">${this.selectionError || (this.invalid ? this.fieldOptions.error || this.text.invalid : '')}</div>
      <dialog class="lab-date-picker-plane" id="lab-date-plane" aria-label=${this.label}>
        <div class="lab-date-picker-positioner">${this.renderCalendar()}</div>
      </dialog>
    </div>`;
  }
  override updated(): void {
    const api = this.api;
    const table = this.renderRoot.querySelector<HTMLElement>('.lab-calendar-table');
    if (table) {
      const props = api.getTableProps();
      const onKeyDown = props.onKeyDown;
      this.machineCtl.spread(table, {
        ...props,
        'aria-labelledby': 'lab-date-title',
        onKeyDown: (event: KeyboardEvent) => {
          if (this.effectiveDisabled || (this.readonly && ['Enter', ' '].includes(event.key))) {
            event.preventDefault();
            return;
          }
          onKeyDown?.(event);
        },
      });
    }
    const prev = this.renderRoot.querySelector('.lab-calendar-prev');
    const next = this.renderRoot.querySelector('.lab-calendar-next');
    if (prev)
      this.machineCtl.spread(prev, {
        ...api.getPrevTriggerProps(),
        'aria-label': this.text.previous,
      });
    if (next)
      this.machineCtl.spread(next, { ...api.getNextTriggerProps(), 'aria-label': this.text.next });
    for (const button of this.renderRoot.querySelectorAll<HTMLElement>('.lab-calendar-day')) {
      const value = button.dataset.value;
      if (!isCalendarDate(value)) continue;
      const options = {
        value: datePicker.parse(value),
        disabled: this.effectiveDisabled || this.readonly,
      };
      const state = api.getDayTableCellState(options);
      this.machineCtl.spread(button, {
        ...api.getDayTableCellTriggerProps(options),
        'aria-label': calendarDayLabel(
          state.valueText,
          calendarIndicatorCount(this.indicators[value]),
          this.text,
        ),
        disabled: this.effectiveDisabled,
        tabIndex: !this.effectiveDisabled && state.focused ? 0 : -1,
      });
    }
    const surface = this.renderRoot.querySelector<HTMLElement>('.lab-calendar-surface');
    if (surface) this.disposeMaterial ??= mountMaterialRuntime(surface);
    if (!this.inline) {
      const positioner = this.renderRoot.querySelector('.lab-date-picker-positioner');
      if (positioner) this.machineCtl.spread(positioner, api.getPositionerProps());
      const dialog = this.renderRoot.querySelector<HTMLDialogElement>('dialog');
      if (dialog)
        this.popup ??= mountCalendarPopup(
          dialog,
          () => this.renderRoot.querySelector('.lab-date-picker-trigger'),
          () => this.api.setOpen(false),
        );
      this.popup?.update(api.open);
    }
    this.syncForm();
  }
  private syncForm(): void {
    const accepted = this.acceptedDates;
    const selection = calendarFormSelection({
      selected: accepted,
      draft: this.draft,
      mode: this.selectionMode,
      bounds: this.bounds,
      controlled: this.value !== null,
      readOnly: this.readonly,
      required: this.required,
      messages: this.text,
    });
    const formData = new FormData();
    if (this.name) for (const value of selection.value) formData.append(this.name, value);
    this.internals?.setFormValue(
      this.effectiveDisabled || !selection.value.length ? null : formData,
      JSON.stringify(accepted),
    );
    const error =
      this.selectionError ||
      (this.invalid ? this.fieldOptions.error || this.text.invalid : '') ||
      selection.error;
    const anchor = this.renderRoot.querySelector<HTMLElement>(
      '.lab-date-input, .lab-calendar-day[tabindex="0"]',
    );
    if (anchor)
      this.internals?.setValidity(
        error && !this.effectiveDisabled ? { customError: true } : {},
        error,
        anchor,
      );
  }
  override disconnectedCallback(): void {
    if (!isServer) {
      this.resumeFocus = this.machineCtl.api.focusedValue.toString();
      this.resumeOpen = this.machineCtl.api.open;
    }
    this.popup?.dispose();
    this.popup = undefined;
    this.disposeMaterial?.();
    this.disposeMaterial = undefined;
    super.disconnectedCallback();
  }
}
