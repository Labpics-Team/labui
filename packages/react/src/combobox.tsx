/** Combobox retains its listbox in the caller’s DOM and native top layer. */
'use client';

import {
  type MachineModule,
  type PropTypes,
  type SchemaOf,
  comboboxCollection,
  comboboxValueText,
  fieldControlAria,
  fieldControlAriaProps,
  fieldErrorIsActive,
  fieldPartIds,
  filterComboboxItems,
} from '@labpics/ui-core';
import type {
  LabComboboxItem,
  LabComboboxPlacement,
  LabComboboxSize,
  LabComboboxType,
} from '@labpics/ui-core/combobox';
import * as comboboxMachine from '@zag-js/combobox';
import { type ReactNode, useId, useMemo, useRef, useState } from 'react';
import { useNativePopover } from './components/native-overlay.js';
import { useClientLayoutEffect, useNativeForm } from './use-native-form.js';
import { useZag } from './use-zag.js';
import '@labpics/ui-core/control-geometry.css';
import './combobox.css';

type ComboboxSchema = SchemaOf<comboboxMachine.Service<LabComboboxItem>>;
type ComboboxApi = comboboxMachine.Api<PropTypes, LabComboboxItem>;

const comboboxModule: MachineModule<ComboboxSchema, ComboboxApi> = comboboxMachine;

export interface ComboboxProps {
  /** The options. The machine resolves value/label/disabled through the collection. */
  items: ReadonlyArray<LabComboboxItem>;
  /** Field sentiment — drives the input border / label colour. */
  type?: LabComboboxType;
  /** Control size — drives input height and listbox font band. */
  size?: LabComboboxSize;
  /** Where the listbox sits relative to the input. */
  placement?: LabComboboxPlacement;
  /** Multiple-selection mode — the machine sets `aria-multiselectable`. */
  multiple?: boolean;
  /** Input non-interactive when true. */
  disabled?: boolean;
  /** Non-editable: the input reads its value but cannot be changed. */
  readOnly?: boolean;
  /** Required — sets aria-required and the native `required`. */
  required?: boolean;
  /** Invalid — drives aria-invalid / aria-errormessage and the danger styling. */
  invalid?: boolean;
  /** Selected values submitted under this name; the search query is separate. */
  name?: string;
  /** Associate with a form outside this component subtree. */
  form?: string;
  /** Placeholder shown in the input when empty. */
  placeholder?: string;
  /** Visible label text — rendered into a real `<label htmlFor>` (accessible name). */
  label: string;
  /** Visually hide the label, keeping it in the a11y tree. */
  labelHidden?: boolean;
  /** Helper / description text linked to the input via aria-describedby. */
  helper?: ReactNode;
  /** Error message; announced (role="alert") and linked only when `invalid`. */
  error?: ReactNode;
  /** Controlled selected value(s) — when set, the consumer owns the value. */
  value?: string[];
  /** Uncontrolled initial value(s) — read once by the machine at init. */
  defaultValue?: string[];
  /** Fires when the machine changes the selected value(s) (machine is source of truth). */
  onValueChange?: (value: string[]) => void;
  /** Fires when the input value (the typed query) changes. */
  onInputValueChange?: (inputValue: string) => void;
  /** Fires when the machine opens or closes the listbox. */
  onOpenChange?: (open: boolean) => void;
}

export function Combobox({
  items,
  type = 'neutral',
  size = 'm',
  placement = 'bottom-start',
  multiple = false,
  disabled = false,
  readOnly = false,
  required = false,
  invalid = false,
  name,
  form,
  placeholder,
  label,
  labelHidden = false,
  helper,
  error,
  value,
  defaultValue,
  onValueChange,
  onInputValueChange,
  onOpenChange,
}: ComboboxProps): ReactNode {
  const nativeInput = useRef<HTMLInputElement>(null);
  const formSelect = useRef<HTMLSelectElement>(null);
  const resettingForm = useRef(false);
  const pendingSelection = useRef(false);
  const notifyValueChange = useRef<(accepted: string[]) => void>();
  const [fieldsetDisabled, setFieldsetDisabled] = useState(false);
  const [, refreshForm] = useState(0);
  const initialValue = useRef(defaultValue ?? []);
  const baseId = useId();
  const ids = fieldPartIds(baseId);

  // The consumer owns filtering: the visible subset is the source `items` narrowed by
  // the current query. The SHARED `filterComboboxItems` keeps this identical to the Lit
  // element (one rule, two renderers). State is the query string only; the visible list
  // is DERIVED from it (craft-frontend P2 — no duplicated state).
  const [query, setQuery] = useState('');
  const visibleItems = useMemo(() => filterComboboxItems(items, query), [items, query]);

  const collection = useMemo(() => comboboxCollection(items, visibleItems), [items, visibleItems]);

  const api = useZag(comboboxModule, {
    id: baseId,
    // Pin the input + label ids to the field-a11y part ids so the <label htmlFor> and
    // the aria-describedby target the SAME node the machine wires the combobox role onto.
    ids: { input: ids.control, label: ids.label },
    collection,
    multiple,
    disabled: disabled || fieldsetDisabled,
    readOnly,
    required,
    invalid,
    name,
    form,
    placeholder,
    value,
    defaultValue,
    // Open the suggestion list on click/focus of the input (Zag defaults this off) —
    // matches the "open on focus / type" contract and the standard autocomplete UX,
    // identical to the Lit element.
    openOnClick: true,
    positioning: { placement, strategy: 'fixed' },
    onInputValueChange: (details) => {
      setQuery(details.inputValue);
      if (!resettingForm.current) onInputValueChange?.(details.inputValue);
    },
    onValueChange: (details) => {
      if (!resettingForm.current) {
        pendingSelection.current = true;
        notifyValueChange.current?.(details.value);
      }
      refreshForm((revision) => revision + 1);
    },
    onOpenChange: onOpenChange ? (details) => onOpenChange(details.open) : undefined,
  });

  const submittedValues = (accepted: readonly string[]) =>
    accepted.filter((entry) => !items.find((item) => item.value === entry)?.disabled);
  // SSR gives the native select its first options. The DOM projection owns their
  // updates after hydration, including when a callback submits before React renders.
  const [initialSelection] = useState(() => {
    const values = submittedValues(api.value);
    return {
      values,
      options: values.map((entry) => (
        <option key={entry} value={entry}>
          {entry}
        </option>
      )),
    };
  });

  const syncAcceptedForm = (accepted: readonly string[]) => {
    const select = formSelect.current;
    if (!select) return;
    const selected = submittedValues(accepted);
    const defaults = value === undefined ? submittedValues(initialValue.current) : selected;
    const same =
      selected.length === defaults.length && selected.every((entry, i) => entry === defaults[i]);
    let index = 0;
    const project = (values: readonly string[], selected: boolean, defaultSelected: boolean) => {
      for (const entry of values) {
        const option =
          select.options[index++] ??
          select.appendChild(select.ownerDocument.createElement('option'));
        if (option.value !== entry) {
          option.value = entry;
          option.text = entry;
        }
        option.defaultSelected = defaultSelected;
        option.selected = selected;
      }
    };
    // Only selected entries submit. Keep a distinct reset order when needed, so
    // the native action restores its defaults even inside the change callback.
    project(selected, true, same);
    if (!same) project(defaults, false, true);
    select.length = index;
    select.setCustomValidity(
      invalid && !readOnly ? (typeof error === 'string' && error ? error : 'Invalid value.') : '',
    );
  };

  useNativeForm(
    nativeInput,
    () => {
      resettingForm.current = true;
      try {
        if (value === undefined) {
          api.setValue(initialValue.current);
          api.setInputValue(comboboxValueText(items, initialValue.current, multiple));
        }
      } finally {
        queueMicrotask(() =>
          queueMicrotask(() => {
            resettingForm.current = false;
          }),
        );
      }
      refreshForm((revision) => revision + 1);
    },
    setFieldsetDisabled,
  );
  useClientLayoutEffect(() => {
    const native = nativeInput.current;
    if (!native) return;
    if (pendingSelection.current) {
      pendingSelection.current = false;
      if (value !== undefined) {
        const text = comboboxValueText(items, api.value, multiple);
        native.value = text;
        if (api.inputValue !== text) api.setInputValue(text);
      }
    }
    // Only the committed field may write to the native form. A controlled
    // request leaves it alone until the application commits a value.
    notifyValueChange.current = (proposed) => {
      if (value === undefined) syncAcceptedForm(proposed);
      onValueChange?.(proposed);
    };
    syncAcceptedForm(api.value);
  });

  // The field a11y the machine does NOT own — merged onto the machine's input props.
  const hasHelper = helper != null && helper !== '';
  const hasError = error != null && error !== '';
  const a11y = fieldControlAria({ id: baseId, invalid, required, hasHelper, hasError });
  const showError = fieldErrorIsActive({ invalid, hasError });

  const positionerRef = useNativePopover(api.open, () => api.setOpen(false), true);

  const listbox = (
    <div
      {...api.getPositionerProps()}
      {...{ popover: 'manual' }}
      ref={positionerRef}
      className="lab-combobox-positioner lab-native-popover"
    >
      <ul {...api.getContentProps()} className="lab-combobox-content" data-size={size}>
        {visibleItems.length === 0 ? (
          <li className="lab-combobox-empty" aria-hidden="true">
            No results
          </li>
        ) : (
          visibleItems.map((item) => (
            // Keyed by the STABLE value, never the index: the filtered list reorders /
            // shrinks every keystroke, and the machine keys its per-item getters by the
            // collection-resolved value, so a row never gets another option's props.
            <li key={item.value} {...api.getItemProps({ item })} className="lab-combobox-item">
              <span {...api.getItemTextProps({ item })} className="lab-combobox-item-text">
                {item.label}
              </span>
              <span
                {...api.getItemIndicatorProps({ item })}
                className="lab-combobox-item-indicator"
                aria-hidden="true"
              >
                ✓
              </span>
            </li>
          ))
        )}
      </ul>
    </div>
  );

  return (
    <div
      {...api.getRootProps()}
      className="lab-field"
      data-lab-combobox=""
      data-type={type}
      data-size={size}
      data-label-hidden={labelHidden || undefined}
      data-readonly={readOnly || undefined}
      data-disabled={disabled || fieldsetDisabled || undefined}
      data-required={required || undefined}
      data-invalid={invalid || undefined}
    >
      {/* htmlFor is also what the machine's getLabelProps sets (→ the input id we pinned
          via `ids.input`); stating it explicitly satisfies the static a11y lint and is
          identical to the machine's value, so it is redundant, never a second source. */}
      <label {...api.getLabelProps()} htmlFor={ids.control} className="lab-combobox-label">
        <span className="lab-combobox-label-text">{label}</span>
        {required ? (
          <span className="lab-combobox-required-mark" aria-hidden="true">
            {' *'}
          </span>
        ) : null}
      </label>
      <div {...api.getControlProps()} className="lab-combobox-control">
        <input
          ref={nativeInput}
          {...api.getInputProps()}
          {...fieldControlAriaProps(a11y)}
          name={undefined}
          required={false}
          className="lab-combobox-input"
          data-lab-optical=""
        />
        {/* The machine's getTriggerProps sets aria-label ("Toggle suggestions"),
            aria-haspopup/expanded/controls and tabIndex=-1, so the caret button is an
            accessible, non-tab-stop toggle — no aria-hidden (it owns a real name). */}
        <button {...api.getTriggerProps()} className="lab-combobox-trigger">
          <span className="lab-combobox-trigger-icon" aria-hidden="true">
            ▾
          </span>
        </button>
      </div>
      {/* Native submission and validity share a control, including before JS. */}
      <select
        ref={formSelect}
        name={name}
        form={form}
        multiple
        required={required && !readOnly}
        disabled={disabled || fieldsetDisabled}
        defaultValue={initialSelection.values}
        tabIndex={-1}
        aria-hidden="true"
        style={{
          position: 'absolute',
          width: 1,
          height: 1,
          overflow: 'hidden',
          clipPath: 'inset(50%)',
          pointerEvents: 'none',
        }}
        onFocus={() => nativeInput.current?.focus({ preventScroll: true })}
      >
        {initialSelection.options}
      </select>
      {hasHelper ? (
        <span id={ids.helper} className="lab-combobox-helper">
          {helper}
        </span>
      ) : null}
      {showError ? (
        <span id={ids.error} className="lab-combobox-error" role="alert">
          {error}
        </span>
      ) : null}
      {listbox}
    </div>
  );
}
