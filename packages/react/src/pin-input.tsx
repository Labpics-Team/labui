/**
 * <PinInput> — the native-React twin of the Lit `<lab-pin-input>` (ADR-0001).
 *
 * A segmented code field: N single-character inputs that focus-advance as the user
 * types, fill across on paste, and optionally mask. Same axes, same `@zag-js/pin-input`
 * machine through the SAME Behaviors seam — here via `useZag` (the React side) instead of
 * the Lit `ZagController`. No Lit in this path; Next's shallow WC-SSR never touches React.
 * The machine owns each box's value + roving focus that auto-advances + keyboard +
 * paste-fill + masking (`type=password`) + the complete/invalid lifecycle — the component
 * only spreads the machine's prop-getters onto native elements and paints with the SAME
 * --lab-* roles, so parity is CSS, not a second behaviour implementation.
 *
 * REUSES the field a11y seam: the label / helper / error association is the SAME shared
 * `field-a11y` helper from @labpics/ui-core that the Lit element and the other fields use
 * — so the ARIA description contract is ONE source of truth across both renderers. A pin
 * input is a GROUP of boxes, so the group owns aria-labelledby + describedby/error/invalid;
 * `aria-required` is deliberately different because role="group" does not support it.
 * Required therefore lands on each visible textbox segment, while the machine owns the
 * native `required` state of the hidden form input.
 *
 * Segments keyed by `index` (the machine's own key): pin boxes never reorder, so the
 * positional index IS the stable key for `getInputProps({ index })`.
 *
 * Client Component: a pin input is interactive (value + focus dance). It renders as a leaf
 * under a Server Component shell — never a `'use client'` page (dive-next P1).
 *
 * The axis types come from @labpics/ui-core (type-only — no Lit runtime), so the Lit and
 * React APIs share ONE source of truth and cannot drift.
 */
'use client';

import {
  type LabFieldSize,
  type LabFieldType,
  type MachineModule,
  type SchemaOf,
  fieldControlAria,
  fieldErrorIsActive,
  fieldPartIds,
  wholePinPaste,
} from '@labpics/ui-core';
import type { LabPinInputValueType } from '@labpics/ui-core/pin-input';
import * as pinInputMachine from '@zag-js/pin-input';
import { type ReactNode, useId, useRef, useState } from 'react';
import { useClientLayoutEffect, useNativeForm } from './use-native-form.js';
import { useZag } from './use-zag.js';
import '@labpics/ui-core/pin-input.css';

export type { LabFieldSize as LabPinInputSize, LabFieldType as LabPinInputType };

type PinInputSchema = SchemaOf<pinInputMachine.Service>;
type PinInputApi = pinInputMachine.Api & { connectFocus(index: number): void };

const pinInputModule: MachineModule<PinInputSchema, PinInputApi> = {
  ...pinInputMachine,
  machine: wholePinPaste(pinInputMachine.machine),
  connect(service, normalize) {
    return {
      ...pinInputMachine.connect(service, normalize),
      value: service.computed('_value'),
      connectFocus(index) {
        service.send({ type: 'INPUT.FOCUS', index });
      },
    };
  },
};

export interface PinInputProps {
  /** Visible label text — rendered into a real `<label>`; names the control group. */
  label: string;
  /** Sentiment of the field. */
  type?: LabFieldType;
  /** Control size. */
  size?: LabFieldSize;
  /** Visually hide the label, keeping it in the a11y tree. */
  labelHidden?: boolean;
  /** Helper / description text linked to the control group via aria-describedby. */
  helper?: ReactNode;
  /** Error message; announced (role="alert") and linked only when `invalid`. */
  error?: ReactNode;
  /** The number of single-character segments. */
  count?: number;
  /** The character set each segment accepts (machine `type`). */
  valueType?: LabPinInputValueType;
  /** Hide each character (renders the boxes as `type=password`). */
  mask?: boolean;
  /** Signal one-time-code autofill on the segments. */
  otp?: boolean;
  /** Placeholder character shown in each empty box. */
  placeholder?: string;
  /** Controlled value (array of single chars) — when set, the consumer owns it. */
  value?: string[];
  /** Uncontrolled initial value — read once by the machine at init. */
  defaultValue?: string[];
  /** Non-editable: reads its value but cannot be changed. */
  readOnly?: boolean;
  /** Non-interactive and dimmed. */
  disabled?: boolean;
  /** Required — sets aria-required on visible segments and native required on the hidden input. */
  required?: boolean;
  /** Invalid — drives aria-invalid / aria-errormessage and danger styling. */
  invalid?: boolean;
  /** Native form field name (rides the machine's hidden input). */
  name?: string;
  /** Associate with a form outside this component subtree. */
  form?: string;
  /** Fires when the machine changes the value (machine is source of truth). */
  onValueChange?: (value: string[], valueAsString: string) => void;
  /** Fires when all segments are filled. */
  onValueComplete?: (value: string[], valueAsString: string) => void;
}

export function PinInput({
  label,
  type = 'neutral',
  size = 'm',
  labelHidden = false,
  helper,
  error,
  count = 4,
  valueType = 'numeric',
  mask = false,
  otp = false,
  placeholder = '',
  value,
  defaultValue,
  readOnly = false,
  disabled = false,
  required = false,
  invalid = false,
  name,
  form,
  onValueChange,
  onValueComplete,
}: PinInputProps): ReactNode {
  const nativeInput = useRef<HTMLInputElement>(null);
  const projected = useRef(false);
  const initialFocus = useRef<Element | null>(null);
  const adoptedDraft = useRef<string>();
  const resettingForm = useRef(false);
  const [fieldsetDisabled, setFieldsetDisabled] = useState(false);
  const [, refreshForm] = useState(0);
  const initialValue = useRef(defaultValue ?? []);
  const baseId = useId();
  const ids = fieldPartIds(baseId);
  const hasHelper = helper != null && helper !== '';
  const hasError = error != null && error !== '';
  const showError = fieldErrorIsActive({ invalid, hasError });
  const fieldAria = fieldControlAria({ id: baseId, invalid, required, hasHelper, hasError });

  // The machine owns each box's value ARIA + roving tabindex + the hidden input; the field
  // owns the GROUP's shared label / description / error wiring. `aria-required` is NOT a
  // valid role="group" property, so it is intentionally omitted here and applied to each
  // visible textbox segment below.
  const groupAria = {
    role: 'group',
    'aria-labelledby': ids.label,
    'aria-describedby': fieldAria['aria-describedby'],
    'aria-invalid': fieldAria['aria-invalid'],
    'aria-errormessage': fieldAria['aria-errormessage'],
  } as const;

  const api = useZag(pinInputModule, {
    id: baseId,
    // Pin the machine's label id to the field-a11y label part id, so the group's
    // aria-labelledby targets the SAME node the machine labels (one label id, no drift).
    ids: { label: ids.label },
    count,
    type: valueType,
    mask,
    otp,
    placeholder,
    value,
    defaultValue,
    disabled: disabled || fieldsetDisabled,
    readOnly,
    invalid,
    required,
    name,
    form,
    onValueChange: (details) => {
      if (adoptedDraft.current !== details.value.join('|')) {
        adoptedDraft.current = undefined;
        if (!resettingForm.current) onValueChange?.(details.value, details.valueAsString);
      }
      refreshForm((revision) => revision + 1);
    },
    onValueComplete: onValueComplete
      ? (details) => {
          if (adoptedDraft.current === details.value.join('|')) {
            adoptedDraft.current = undefined;
            return;
          }
          if (!resettingForm.current) onValueComplete(details.value, details.valueAsString);
        }
      : undefined,
  });

  useNativeForm(
    nativeInput,
    () => {
      resettingForm.current = true;
      try {
        if (value === undefined) api.setValue(initialValue.current);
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
    const segments = Array.from(
      native.parentElement?.querySelectorAll<HTMLInputElement>('.lab-pin-input-segment') ?? [],
    );
    let accepted = api.value;
    const root = native.getRootNode() as Document | ShadowRoot;
    if (!projected.current) {
      projected.current = true;
      initialFocus.current = root.activeElement;
      if (value === undefined && !readOnly && !native.matches(':disabled')) {
        const next = [...accepted];
        // Use the machine's native form pattern for the character alphabet.
        const allowed = new RegExp(`^(?:${native.pattern})$`);
        for (const [index, segment] of segments.entries()) {
          const { value: draft, defaultValue: original } = segment;
          if (draft === original) continue;
          // Static HTML cannot distinguish appending to a default digit from
          // replacing it with a paste containing that same digit. Don't guess.
          if (draft.length > 1 && original && draft.includes(original)) continue;
          const chars = [...draft];
          if (!chars.every((char) => allowed.test(char.repeat(segments.length)))) continue;
          const replacement = chars.length ? chars.slice(0, segments.length - index) : [''];
          next.splice(index, replacement.length, ...replacement);
        }
        if (next.some((char, index) => char !== accepted[index])) {
          accepted = next;
          // The machine may report completion after the hydration commit.
          adoptedDraft.current = next.join('|');
          api.setValue(next);
        }
      }
    }
    if (initialFocus.current && accepted === api.value) {
      const focused = segments.findIndex(
        (segment) => segment === initialFocus.current && segment === root.activeElement,
      );
      initialFocus.current = null;
      if (focused !== -1) api.connectFocus(focused);
    }
    native.value = accepted.join('');
    native.required = false;
    segments.forEach((segment, index) => {
      segment.value = accepted[index] ?? '';
      segment.required = required;
      segment.setCustomValidity(
        invalid ? (typeof error === 'string' && error ? error : 'Invalid value.') : '',
      );
    });
  });

  const segmentNoun = valueType === 'numeric' ? 'digit' : 'character';

  return (
    <div
      {...api.getRootProps()}
      className="lab-field"
      data-lab-pin-input=""
      data-mask={mask || undefined}
      data-type={type}
      data-size={size}
      data-label-hidden={labelHidden || undefined}
      data-readonly={readOnly || undefined}
      data-disabled={disabled || fieldsetDisabled || undefined}
      data-required={required || undefined}
      data-invalid={invalid || undefined}
    >
      {/* biome-ignore lint/a11y/noLabelWithoutControl: getLabelProps() spreads htmlFor → the hidden input id (the machine owns the association); Biome can't see through the spread. */}
      <label {...api.getLabelProps()} id={ids.label} className="lab-field-label">
        <span className="lab-field-label-text">{label}</span>
        {required ? (
          <span className="lab-field-required-mark" aria-hidden="true">
            {' *'}
          </span>
        ) : null}
      </label>
      {/* The control GROUP carries only semantics valid for role="group": the shared label,
          description, invalid state and error reference. N segments share ONE label. */}
      <div {...api.getControlProps()} {...groupAria} className="lab-pin-input-control">
        {api.items.map((index) => (
          // Keyed by the machine's own index: pin boxes never reorder, so the positional
          // index IS the stable key for getInputProps({ index }). Required is applied to
          // the real textbox the user reaches, not to the unsupported aggregate group.
          <input
            key={index}
            {...api.getInputProps({ index })}
            form={form}
            required={required}
            aria-required={fieldAria['aria-required']}
            aria-label={`${label}, ${segmentNoun} ${index + 1} of ${count}`}
            className="lab-pin-input-segment"
          />
        ))}
        <input {...api.getHiddenInputProps()} ref={nativeInput} className="lab-pin-input-hidden" />
      </div>
      {hasHelper ? (
        <span id={ids.helper} className="lab-field-helper">
          {helper}
        </span>
      ) : null}
      {showError ? (
        <span id={ids.error} className="lab-field-error" role="alert">
          {error}
        </span>
      ) : null}
    </div>
  );
}
