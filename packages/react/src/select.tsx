/** Select retains its listbox in the caller’s DOM and native top layer. */
'use client';

import type { LabSelectItem, LabSelectPlacement, LabSelectSize } from '@labpics/ui-core/select';
import { selectBehavior, syncSelectOptions } from '@labpics/ui-core/select/behavior';
import * as selectMachine from '@zag-js/select';
import { type ReactNode, useId, useMemo, useRef, useState } from 'react';
import { Chip } from './chip.js';
import { useNativePopover } from './components/native-overlay.js';
import { useClientLayoutEffect } from './use-native-form.js';
import { useZag } from './use-zag.js';
import '@labpics/ui-core/control-geometry.css';
import '@labpics/ui-core/select.css';

export interface SelectProps {
  /** The options. The machine resolves value/label/disabled through the collection. */
  items: ReadonlyArray<LabSelectItem>;
  /** Control size — drives trigger height and listbox font band. */
  size?: LabSelectSize;
  /** Where the listbox sits relative to the trigger. */
  placement?: LabSelectPlacement;
  /** Multiple-selection mode — the machine sets `aria-multiselectable`. */
  multiple?: boolean;
  /** Trigger non-interactive when true. */
  disabled?: boolean;
  /** Native form field name for the hidden `<select>`. */
  name?: string;
  form?: string;
  required?: boolean;
  dir?: 'ltr' | 'rtl';
  /** Internal Multiselect caption; false retains its accessible name. */
  showLabel?: boolean;
  /** Decorative icon before a Dropdown value. */
  leading?: ReactNode;
  /** Verb announced by a chip removal button. */
  removeLabel?: string;
  /** Placeholder shown in the trigger when nothing is selected. */
  placeholder?: string;
  /** Optional control label, wired as the machine's label part (accessible name). */
  label?: ReactNode;
  /** Controlled selected value(s) — when set, the consumer owns the value. */
  value?: string[];
  /** Uncontrolled initial value(s) — read once by the machine at init. */
  defaultValue?: string[];
  /** Fires when the machine changes the selected value(s) (machine is source of truth). */
  onValueChange?: (value: string[]) => void;
  /** Fires when the machine opens or closes the listbox. */
  onOpenChange?: (open: boolean) => void;
}

export function Select({
  items,
  size = 'm',
  placement = 'bottom-start',
  multiple = false,
  disabled = false,
  name,
  form,
  required = false,
  dir,
  showLabel = true,
  leading,
  removeLabel = 'Remove',
  placeholder = 'Select…',
  label,
  value,
  defaultValue,
  onValueChange,
  onOpenChange,
}: SelectProps): ReactNode {
  // Build the collection from `items` — the machine's value resolver. Memoised on
  // the item list so a stable list yields a stable collection (no needless resets).
  const collection = useMemo(
    () =>
      selectMachine.collection<LabSelectItem>({
        items: [...items],
        itemToValue: (item) => item.value,
        itemToString: (item) => item.label,
        isItemDisabled: (item) => item.disabled ?? false,
      }),
    [items],
  );

  const hiddenSelect = useRef<HTMLSelectElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const committed = useRef({ value, onValueChange });
  const [, refresh] = useState(0);
  const id = useId();
  const api = useZag(selectBehavior, {
    id,
    ids: { hiddenSelect: `${id}-native` },
    collection,
    multiple,
    disabled,
    name,
    form,
    required,
    dir,
    value,
    defaultValue,
    positioning: { placement, strategy: 'fixed' },
    onValueChange: (details) => {
      const current = committed.current;
      if (hiddenSelect.current)
        syncSelectOptions(hiddenSelect.current, current.value ?? details.value);
      current.onValueChange?.(details.value);
      // Rejected native/autofill requests must restore the accepted DOM selection.
      refresh((revision) => revision + 1);
    },
    onOpenChange: onOpenChange ? (details) => onOpenChange(details.open) : undefined,
  });

  const positionerRef = useNativePopover(
    api.open,
    (restoreFocus) => api.setOpen(false, restoreFocus),
    true,
    trigger,
  );
  const nativeProps = api.getHiddenSelectProps();
  const nativeDefault =
    multiple || items.some((item) => item.value === api.value[0])
      ? nativeProps.defaultValue
      : undefined;

  // The collection may change without a value-change effect. Always project the
  // accepted array, including [] and [''], instead of assigning it to scalar value.
  useClientLayoutEffect(() => {
    committed.current = { value, onValueChange };
    if (hiddenSelect.current)
      syncSelectOptions(hiddenSelect.current, api.value, value !== undefined);
  });

  const listbox = (
    <div
      {...api.getPositionerProps()}
      {...{ popover: 'manual' }}
      ref={positionerRef}
      className="lab-select-positioner lab-native-popover"
    >
      <ul {...api.getContentProps()} className="lab-select-content" data-size={size}>
        {items.map((item) => (
          // Keyed by the STABLE value, never the index: the machine keys its
          // per-item getters by the collection-resolved value, and the id it puts
          // on the option is what aria-activedescendant points at. React's key and
          // the machine's value agree, so a row never gets another option's props.
          <li key={item.value} {...api.getItemProps({ item })} className="lab-select-item">
            <span {...api.getItemTextProps({ item })} className="lab-select-item-text">
              {item.label}
            </span>
            <span
              {...api.getItemIndicatorProps({ item })}
              className="lab-select-item-indicator"
              aria-hidden="true"
            >
              ✓
            </span>
          </li>
        ))}
      </ul>
    </div>
  );

  const caption =
    label != null ? (
      <span
        {...api.getLabelProps()}
        className={`lab-select-label ${multiple && showLabel ? '' : 'lab-select-label-hidden'}`}
      >
        {label}
      </span>
    ) : null;
  const triggerProps = api.getTriggerProps();
  return (
    <div
      {...api.getRootProps()}
      className="lab-select-root"
      data-lab-select=""
      data-size={size}
      data-multiple={multiple || undefined}
      data-disabled={api.disabled || undefined}
      data-label-visible={(label != null && multiple && showLabel) || undefined}
    >
      {!multiple && caption}
      <div {...api.getControlProps()} className="lab-select-control">
        {multiple && caption}
        <button
          {...triggerProps}
          ref={trigger}
          className="lab-select-trigger"
          data-lab-optical={multiple ? undefined : ''}
          aria-label={label == null ? placeholder : undefined}
        >
          <span className="lab-select-value">
            {!multiple && leading != null && (
              <span className="lab-select-leading" aria-hidden="true">
                {leading}
              </span>
            )}
            <span
              {...api.getValueTextProps()}
              className="lab-select-value-text"
              hidden={multiple && api.value.length > 0}
            >
              {api.valueAsString || placeholder}
            </span>
          </span>
          <span {...api.getIndicatorProps()} className="lab-select-indicator" aria-hidden="true" />
        </button>
        {multiple && api.value.length > 0 && (
          <div className="lab-select-chips">
            {api.value.map((selected) => {
              const item = items.find((item) => item.value === selected);
              const text = item?.label ?? selected;
              return (
                <Chip
                  key={selected}
                  mode="remove"
                  size="s"
                  sharp
                  disabled={api.disabled || item?.disabled}
                  aria-label={`${removeLabel} ${text}`}
                  onRemove={() => {
                    api.setValue(api.value.filter((entry) => entry !== selected));
                    api.focus();
                  }}
                >
                  {text}
                </Chip>
              );
            })}
          </div>
        )}
        {multiple && (
          <fieldset className="lab-select-outline" aria-hidden="true">
            <legend>{label}</legend>
          </fieldset>
        )}
      </div>
      {/* A size-one native select picks its first option when parsing empty server
          HTML. This hidden list can stay empty without becoming multiple. */}
      <select
        {...nativeProps}
        defaultValue={nativeDefault}
        size={multiple ? undefined : 2}
        ref={hiddenSelect}
        className="lab-select-hidden"
      >
        {items.map((item) => (
          <option key={item.value} value={item.value} disabled={item.disabled}>
            {item.label}
          </option>
        ))}
      </select>
      {listbox}
    </div>
  );
}
