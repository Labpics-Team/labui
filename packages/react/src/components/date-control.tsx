'use client';

import type { MachineModule, SchemaOf } from '@labpics/ui-core';
import {
  type LabCalendarMessages,
  type LabCalendarSize,
  type LabDateChangeDetails,
  type LabDateSelectionMode,
  type LabDateValue,
  calendarBoundsValid,
  calendarDayLabel,
  calendarDraftSelection,
  calendarFormSelection,
  calendarIndicatorCount,
  calendarIndicatorKeys,
  calendarMaximum,
  calendarMessages,
  calendarMinimum,
  calendarMonthTitle,
  calendarSelection,
  calendarWeekday,
  dateSelectionComplete,
  dateSelectionsEqual,
  isCalendarDate,
} from '@labpics/ui-core/calendar/contract';
import { type CalendarPopup, mountCalendarPopup } from '@labpics/ui-core/calendar/runtime';
import { mountMaterialRuntime } from '@labpics/ui-materials';
import * as datePicker from '@zag-js/date-picker';
import {
  type CSSProperties,
  type ReactNode,
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
} from 'react';
import { useClientLayoutEffect, useNativeForm } from '../use-native-form.js';
import { useZag } from '../use-zag.js';
import '@labpics/ui-core/calendar.css';
import '@labpics/ui-core/input.css';
import '@labpics/ui-materials/material.css';

type Schema = SchemaOf<datePicker.Service>;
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

export interface DateControlProps {
  value?: LabDateValue;
  defaultValue?: LabDateValue;
  selectionMode?: LabDateSelectionMode;
  defaultFocusedValue?: string;
  min?: string;
  max?: string;
  unavailableDates?: readonly string[];
  indicators?: Readonly<Record<string, number>>;
  locale?: string;
  startOfWeek?: number;
  size?: LabCalendarSize;
  label?: string;
  messages?: Partial<LabCalendarMessages>;
  disabled?: boolean;
  readOnly?: boolean;
  required?: boolean;
  invalid?: boolean;
  name?: string;
  form?: string;
  id?: string;
  className?: string;
  style?: CSSProperties;
  dir?: 'ltr' | 'rtl';
  onValueChange?: (details: LabDateChangeDetails) => void;
  onFocusChange?: (focusedValue: string) => void;
}
export interface DatePickerOptions {
  open?: boolean;
  defaultOpen?: boolean;
  placeholder?: string;
  helper?: string;
  error?: string;
  onOpenChange?: (open: boolean) => void;
}

/** One renderer for inline Calendar and DatePicker; only the field/popup differs. */
export function DateControl({
  inline,
  value,
  defaultValue = [],
  selectionMode = 'single',
  defaultFocusedValue = '',
  min = '',
  max = '',
  unavailableDates = [],
  indicators = {},
  locale = 'en-US',
  startOfWeek = 0,
  size = 'm',
  label = 'Calendar',
  messages = {},
  disabled = false,
  readOnly = false,
  required = false,
  invalid = false,
  name,
  form,
  id,
  className,
  style,
  dir,
  onValueChange,
  onFocusChange,
  open,
  defaultOpen = false,
  placeholder = 'YYYY-MM-DD',
  helper = '',
  error = '',
  onOpenChange,
}: DateControlProps & DatePickerOptions & { inline: boolean }): ReactNode {
  const generatedId = useId();
  const machineId = id || generatedId;
  const bounds = { min, max, unavailableDates };
  const text = calendarMessages(locale, messages);
  const [internal, setInternal] = useState<LabDateValue>(() => [...defaultValue]);
  const initial = useRef(defaultValue);
  const [editing, setEditing] = useState<{
    key: string;
    draft?: readonly string[];
    feedback?: 'draft' | 'selection';
  }>();
  const [fieldsetDisabled, setFieldsetDisabled] = useState(false);
  const effectiveDisabled = disabled || fieldsetDisabled || !calendarBoundsValid(bounds);
  const accepted = calendarSelection(value ?? internal, selectionMode);
  const selected = calendarSelection(accepted, selectionMode, bounds);
  // Availability changes the validation of this edit, not its starting value.
  const selectedKey = JSON.stringify([selectionMode, ...accepted]);
  const currentEdit = editing?.key === selectedKey ? editing : undefined;
  const draft = currentEdit?.draft;
  const issue =
    currentEdit?.feedback === 'selection'
      ? 'invalid'
      : currentEdit?.feedback === 'draft' && draft
        ? calendarDraftSelection(draft, selectionMode, bounds).issue
        : undefined;
  const selectionError = issue
    ? text[issue]
    : !draft && !readOnly && !effectiveDisabled && accepted.length > selected.length
      ? text.invalid
      : '';
  const setDraft = (draft: readonly string[] | undefined, feedback?: 'draft' | 'selection') =>
    setEditing(draft || feedback ? { key: selectedKey, draft, feedback } : undefined);
  const inputs = useRef<(HTMLInputElement | null)[]>([]);
  const formInput = useRef<HTMLInputElement | null>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const calendar = useRef<HTMLFieldSetElement>(null);
  const displacedDay = useRef<{ from: HTMLButtonElement; date: string }>();
  const restoreDayFocus = useCallback((day: HTMLButtonElement | null) => {
    const focus = displacedDay.current;
    if (!day || !focus || day.dataset.value !== focus.date) return;
    // An unavailable roving day also consumes the request for this commit.
    displacedDay.current = undefined;
    const owner = dialog.current;
    // The roving day may mount in a later commit than the focused date changes.
    if (
      owner?.open &&
      !day.disabled &&
      day.getAttribute('aria-disabled') !== 'true' &&
      !focus.from.isConnected &&
      owner.ownerDocument.activeElement === owner.ownerDocument.body
    ) {
      day.focus({ preventScroll: true });
    }
  }, []);
  const surface = useRef<HTMLSpanElement>(null);
  const popup = useRef<CalendarPopup>();
  const titleId = `${machineId}:title`;
  const helpId = `${machineId}:help`;
  const errorId = `${machineId}:error`;
  const planeId = `${machineId}:plane`;

  const accept = (candidate: readonly string[], edited?: readonly string[]) => {
    if (effectiveDisabled || readOnly) return;
    const next = calendarSelection(candidate, selectionMode, bounds);
    if (candidate.length && next.length !== candidate.length) {
      setDraft(draft, 'selection');
      return;
    }
    // A blur may precede the same native Save action. Do not present an
    // unaccepted edit as the form's previous committed date.
    setDraft(value !== undefined && !dateSelectionsEqual(accepted, next) ? edited : undefined);
    if (value === undefined) setInternal(next);
    onValueChange?.({ value: next, complete: dateSelectionComplete(next, selectionMode) });
  };
  const api = useZag(module, {
    id: machineId,
    dir,
    inline,
    open: inline ? true : effectiveDisabled || readOnly ? false : open,
    defaultOpen,
    value: selected.map((date) => datePicker.parse(date)),
    defaultFocusedValue: isCalendarDate(defaultFocusedValue)
      ? datePicker.parse(defaultFocusedValue)
      : undefined,
    selectionMode,
    min: datePicker.parse(calendarBoundsValid(bounds) && min ? min : calendarMinimum),
    max: datePicker.parse(calendarBoundsValid(bounds) && max ? max : calendarMaximum),
    isDateUnavailable: (date) => unavailableDates.includes(date.toString()),
    locale,
    timeZone: 'UTC',
    startOfWeek: Math.max(0, Math.min(6, Math.trunc(startOfWeek || 0))),
    fixedWeeks: true,
    minView: 'day',
    maxView: 'day',
    closeOnSelect: !inline,
    disabled: effectiveDisabled,
    readOnly,
    format: (date) => date.toString(),
    parse: (date) => (isCalendarDate(date) ? datePicker.parse(date) : undefined),
    positioning: { placement: 'bottom-start', strategy: 'fixed', gutter: 8 },
    onValueChange: (detail) => accept(detail.value.map((date) => date.toString())),
    onFocusChange: (detail) => {
      const date = detail.focusedValue.toString();
      const from = dialog.current?.open
        ? calendar.current?.querySelector<HTMLButtonElement>('.lab-calendar-day:focus')
        : undefined;
      displacedDay.current = from && from.dataset.value !== date ? { from, date } : undefined;
      onFocusChange?.(date);
    },
    onOpenChange: (detail) => {
      if (!inline) onOpenChange?.(detail.open);
    },
  });
  const apiRef = useRef(api);
  apiRef.current = api;
  useEffect(() => {
    if (surface.current) return mountMaterialRuntime(surface.current);
  }, []);
  useNativeForm(
    formInput,
    () => {
      if (value === undefined) setInternal(initial.current);
      setDraft(undefined);
    },
    setFieldsetDisabled,
  );
  const formSelection = calendarFormSelection({
    selected: accepted,
    draft,
    mode: selectionMode,
    bounds,
    controlled: value !== undefined,
    readOnly,
    required,
    messages: text,
  });
  const formError = selectionError || (invalid ? error || text.invalid : '') || formSelection.error;
  useClientLayoutEffect(() => {
    if (editing && !currentEdit) setEditing(undefined);
    formInput.current?.setCustomValidity(effectiveDisabled ? '' : formError);
    if (!inline && dialog.current) {
      popup.current ??= mountCalendarPopup(
        dialog.current,
        () => trigger.current,
        () => apiRef.current.setOpen(false),
      );
      popup.current.update(api.open);
      if (!api.open) displacedDay.current = undefined;
    }
  });
  useEffect(
    () => () => {
      popup.current?.dispose();
      popup.current = undefined;
    },
    [],
  );

  const { role: _contentRole, ...contentProps } = api.getContentProps();
  const tableProps = api.getTableProps();
  const grid = (
    <fieldset
      {...contentProps}
      data-lab-calendar=""
      data-size={size}
      aria-roledescription={undefined}
      aria-label={label}
      ref={calendar}
    >
      <span
        ref={surface}
        className="lab-calendar-surface lab-material lab-material--base"
        aria-hidden="true"
      />
      <div className="lab-calendar-header">
        <h2 className="lab-calendar-title" id={titleId} aria-live="polite" aria-atomic="true">
          {calendarMonthTitle(
            api.format(api.visibleRange.start, { month: 'long', timeZone: 'UTC' }),
            api.visibleRange.start.year,
          )}
        </h2>
        <button
          {...api.getPrevTriggerProps()}
          className="lab-calendar-nav lab-calendar-prev"
          aria-label={text.previous}
        >
          <span className="lab-calendar-chevron" aria-hidden="true" />
        </button>
        <button
          {...api.getNextTriggerProps()}
          className="lab-calendar-nav lab-calendar-next"
          aria-label={text.next}
        >
          <span className="lab-calendar-chevron" aria-hidden="true" />
        </button>
      </div>
      <div className="lab-calendar-body">
        <table
          {...tableProps}
          className="lab-calendar-table"
          aria-labelledby={titleId}
          onKeyDown={(event) => {
            if (effectiveDisabled || (readOnly && ['Enter', ' '].includes(event.key))) {
              event.preventDefault();
              return;
            }
            tableProps.onKeyDown?.(event);
          }}
        >
          <thead>
            <tr>
              {api.weekDays.map((day) => (
                <th key={day.long} scope="col" abbr={day.long}>
                  <span className="lab-calendar-weekday">{calendarWeekday(locale, day.short)}</span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {api.weeks.map((week) => (
              <tr key={week.map((date) => date.toString()).join('/')}>
                {week.map((date) => {
                  const options = { value: date, disabled: effectiveDisabled || readOnly };
                  const state = api.getDayTableCellState(options);
                  const count = calendarIndicatorCount(indicators[date.toString()]);
                  return (
                    <td key={date.toString()} {...api.getDayTableCellProps(options)}>
                      <button
                        {...api.getDayTableCellTriggerProps(options)}
                        className="lab-calendar-day"
                        type="button"
                        ref={api.open && state.focused ? restoreDayFocus : undefined}
                        disabled={effectiveDisabled}
                        tabIndex={effectiveDisabled ? -1 : state.focused ? 0 : -1}
                        aria-label={calendarDayLabel(state.valueText, count, text)}
                      >
                        {date.day}
                        {count > 0 && (
                          <span className="lab-calendar-dots" aria-hidden="true">
                            {calendarIndicatorKeys.slice(0, count).map((key) => (
                              <span key={key} className="lab-calendar-dot" />
                            ))}
                          </span>
                        )}
                      </button>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </fieldset>
  );
  const commit = () => {
    if (effectiveDisabled || readOnly) return;
    const candidate = inputs.current
      .slice(0, selectionMode === 'range' ? 2 : 1)
      .map((input) => input?.value ?? '');
    const { value: next, issue } = calendarDraftSelection(candidate, selectionMode, bounds);
    if (issue) setDraft(candidate, 'draft');
    else accept(next, candidate);
  };
  const field = (index: number) => {
    const inputId = api.getInputProps({ index }).id;
    const fieldLabel = selectionMode === 'range' ? (index === 0 ? text.start : text.end) : label;
    return (
      <div
        className="lab-date-picker-field"
        data-lab-input=""
        data-size={size}
        data-disabled={effectiveDisabled || undefined}
        data-readonly={readOnly || undefined}
        data-invalid={invalid || !!selectionError || undefined}
      >
        <div className="lab-input-frame" data-lab-optical="">
          <label className="lab-field-label" htmlFor={inputId}>
            {fieldLabel}
            {required && <span className="lab-field-required-mark"> *</span>}
          </label>
          <input
            className="lab-field-control lab-date-input"
            id={inputId}
            type="text"
            inputMode="numeric"
            autoComplete="off"
            ref={(input) => {
              inputs.current[index] = input;
              if (index === 0) formInput.current = input;
            }}
            value={draft?.[index] ?? (readOnly ? selected : accepted)[index] ?? ''}
            placeholder={placeholder}
            disabled={effectiveDisabled}
            readOnly={readOnly}
            required={required}
            form={form}
            aria-invalid={invalid || !!selectionError || undefined}
            aria-describedby={helpId}
            aria-errormessage={invalid || selectionError ? errorId : undefined}
            onChange={() => {
              setDraft(inputs.current.map((input) => input?.value ?? ''));
            }}
            onBlur={commit}
            onKeyDown={(event) => {
              if (event.key === 'Enter') {
                event.preventDefault();
                commit();
              }
              if (event.key === 'ArrowDown' && event.altKey && !effectiveDisabled && !readOnly) {
                event.preventDefault();
                api.setOpen(true);
              }
            }}
          />
          <fieldset className="lab-input-outline" aria-hidden="true">
            <legend>
              {fieldLabel}
              {required ? ' *' : ''}
            </legend>
          </fieldset>
        </div>
      </div>
    );
  };
  return (
    <div
      id={id}
      className={className}
      style={style}
      dir={dir}
      data-lab-date-picker={inline ? undefined : ''}
    >
      {inline ? (
        <>
          {grid}
          <input
            ref={formInput}
            className="lab-calendar-sr"
            tabIndex={-1}
            aria-hidden="true"
            value={selected.join('/')}
            onChange={() => {}}
            disabled={effectiveDisabled}
            readOnly={readOnly}
            required={required}
            form={form}
            onFocus={() =>
              calendar.current
                ?.querySelector<HTMLElement>('.lab-calendar-day[tabindex="0"]')
                ?.focus()
            }
          />
          <output className="lab-calendar-sr">
            {selectionError || (!selected.length ? text.empty : '')}
          </output>
        </>
      ) : (
        <>
          <div className="lab-date-picker-controls">
            {field(0)}
            {selectionMode === 'range' && field(1)}
            <button
              type="button"
              ref={trigger}
              className="lab-date-picker-trigger"
              id={api.getTriggerProps().id}
              aria-haspopup="dialog"
              aria-expanded={api.open}
              aria-controls={planeId}
              disabled={effectiveDisabled || readOnly}
              onClick={() => api.setOpen(!api.open)}
            >
              {text.choose}
            </button>
            <button
              type="button"
              className="lab-date-picker-clear"
              disabled={effectiveDisabled || readOnly || !accepted.length}
              onClick={() => accept([])}
            >
              {text.clear}
            </button>
          </div>
          <div className="lab-field-helper" id={helpId}>
            {helper || text.format}
          </div>
          <div className="lab-field-error" id={errorId} role="alert">
            {selectionError || (invalid ? error || text.invalid : '')}
          </div>
          <dialog ref={dialog} className="lab-date-picker-plane" id={planeId} aria-label={label}>
            <div {...api.getPositionerProps()} className="lab-date-picker-positioner">
              {grid}
            </div>
          </dialog>
        </>
      )}
      {name &&
        [
          { key: 'start', date: formSelection.value[0] },
          { key: 'end', date: formSelection.value[1] },
        ]
          .filter((field) => field.date)
          .map(({ key, date }) => (
            <input
              key={key}
              type="hidden"
              name={name}
              value={date}
              disabled={effectiveDisabled}
              form={form}
            />
          ))}
    </div>
  );
}
