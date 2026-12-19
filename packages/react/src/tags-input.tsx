/**
 * <TagsInput> — the native-React twin of the Lit `<lab-tags-input>` (ADR-0001).
 *
 * A tokenized text field: a text input plus a row of removable tag chips. Enter adds a
 * tag, Backspace removes the last, each chip has a delete button and (optionally)
 * edit-in-place, paste splits on a delimiter, with a max-tags cap. Same axes, same
 * `@zag-js/tags-input` machine through the SAME Behaviors seam — here via `useZag` (the
 * React side) instead of the Lit `ZagController`. No Lit in this path. The machine owns
 * the tag array + the input + the highlighted-tag navigation + add/remove/edit + the
 * paste-split + max/overflow validity + each chip's delete trigger and its accessible
 * name — the component only spreads the machine's prop-getters onto native elements and
 * paints with the SAME --lab-* roles, so parity is CSS, not a second behaviour
 * implementation.
 *
 * REUSES the field a11y seam: the label / helper / error association is the SAME shared
 * `field-a11y` helper from @labpics/ui-core that the Lit element and the other fields use.
 * The text input IS the field's control (the machine's `<label htmlFor>` targets it), so
 * the field a11y lands on the INPUT: fieldControlAria adds aria-describedby (helper +
 * error) / aria-errormessage / aria-required over the machine's input getter — merged,
 * never overwritten (disjoint from the machine's aria-invalid).
 *
 * Идентичность чипа — ИНДЕКС в машинном списке (исключение из канона value-key:
 * allow-duplicates делает значение неуникальным, дубль-ключи ломали бы реконсиляцию).
 * Список целиком машинный и строится заново из api.value; пропсы машины несут
 * {index, value} — чип никогда не получает чужие геттеры.
 *
 * Client Component: a tags input is interactive (tag array + input + keyboard). It renders
 * as a leaf under a Server Component shell — never a `'use client'` page (dive-next P1).
 *
 * The axis types and the chip-control translations come from @labpics/ui-core (the
 * translations are runtime, shared so the delete-trigger / edit-input names are identical
 * across renderers), so the Lit and React APIs share ONE source of truth.
 */
'use client';

import {
  type FieldControlAria,
  type LabFieldSize,
  type LabFieldType,
  fieldControlAria,
  fieldErrorIsActive,
  fieldPartIds,
} from '@labpics/ui-core';
import { tagsInputModule, tagsInputTranslations } from '@labpics/ui-core/tags-input';
import type * as tagsInputMachine from '@zag-js/tags-input';
import { type ReactNode, useId, useRef, useState } from 'react';
import { useClientLayoutEffect, useNativeForm } from './use-native-form.js';
import { useZag } from './use-zag.js';
import '@labpics/ui-core/control-geometry.css';
import './tags-input.css';

export type { LabFieldSize as LabTagsInputSize, LabFieldType as LabTagsInputType };

export interface TagsInputProps {
  /** Visible label text — rendered into a real `<label htmlFor>` (accessible name). */
  label: string;
  /** Sentiment of the field. */
  type?: LabFieldType;
  /** Control size. */
  size?: LabFieldSize;
  /** Visually hide the label, keeping it in the a11y tree. */
  labelHidden?: boolean;
  /** Helper / description text linked to the input via aria-describedby. */
  helper?: ReactNode;
  /** Error message; announced (role="alert") and linked only when `invalid`. */
  error?: ReactNode;
  /** Placeholder text for the empty input. */
  placeholder?: string;
  /** Maximum number of tags. Overflow drives the invalid state. */
  max?: number;
  /** The character that adds a tag and splits a pasted value (default ","). */
  delimiter?: string;
  /** Allow editing a chip in place (Enter / double-click). */
  editable?: boolean;
  /** Add a tag when a value is pasted (split on the delimiter). */
  addOnPaste?: boolean;
  /** Allow duplicate tag values. */
  allowDuplicates?: boolean;
  /** Controlled tag value(s) — when set, the consumer owns the value. */
  value?: string[];
  /** Uncontrolled initial tag value(s) — read once by the machine at init. */
  defaultValue?: string[];
  /** Non-editable: the chips read their value but cannot be changed. */
  readOnly?: boolean;
  /** Non-interactive and dimmed. */
  disabled?: boolean;
  /** Required — sets aria-required on the input and the native hidden input. */
  required?: boolean;
  /** Invalid — drives aria-invalid / aria-errormessage and danger styling. */
  invalid?: boolean;
  /** Native form field name (rides the machine's hidden input). */
  name?: string;
  /** Associate with a form outside this component subtree. */
  form?: string;
  /** Fires when the machine updates the tag value(s) (machine is source of truth). */
  onValueChange?: (value: string[]) => void;
  /** Fires when the typed input value changes. */
  onInputValueChange?: (inputValue: string) => void;
}

/** Strip `undefined` ARIA so React omits the attribute instead of rendering "undefined". */
function ariaProps(
  aria: Pick<FieldControlAria, 'aria-describedby' | 'aria-errormessage' | 'aria-required'>,
): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [key, value] of Object.entries(aria)) {
    if (value !== undefined) out[key] = value;
  }
  return out;
}

export function TagsInput({
  label,
  type = 'neutral',
  size = 'm',
  labelHidden = false,
  helper,
  error,
  placeholder = 'Add a tag…',
  max,
  delimiter = ',',
  editable = true,
  addOnPaste = false,
  allowDuplicates = false,
  value,
  defaultValue,
  readOnly = false,
  disabled = false,
  required = false,
  invalid = false,
  name,
  form,
  onValueChange,
  onInputValueChange,
}: TagsInputProps): ReactNode {
  const nativeInput = useRef<HTMLInputElement>(null);
  const resettingForm = useRef(false);
  const notifyValueChange = useRef<(selected: string[]) => void>();
  const [fieldsetDisabled, setFieldsetDisabled] = useState(false);
  const [, refreshForm] = useState(0);
  const initialValue = useRef(defaultValue ?? []);
  const baseId = useId();
  const ids = fieldPartIds(baseId);
  const hasHelper = helper != null && helper !== '';
  const hasError = error != null && error !== '';
  const showError = fieldErrorIsActive({ invalid, hasError });
  // The machine owns the input's aria-invalid + value; the field owns the description
  // wiring. Compute only the description attrs and spread them OVER the input getter, the
  // same split the Lit element uses.
  const fieldAria = fieldControlAria({ id: baseId, invalid, required, hasHelper, hasError });

  const api = useZag(tagsInputModule, {
    id: baseId,
    // Pin the input + label ids to the field-a11y part ids so the <label htmlFor> and the
    // aria-describedby target the SAME node the machine wires the input onto.
    ids: { input: ids.control, label: ids.label },
    max,
    delimiter,
    editable,
    addOnPaste,
    allowDuplicates,
    placeholder,
    value,
    defaultValue,
    disabled: disabled || fieldsetDisabled,
    readOnly,
    invalid,
    required,
    name,
    form,
    // Shared chip-control accessible names — identical to the Lit element (one rule, two
    // renderers), so the delete trigger and edit input announce the same.
    translations: tagsInputTranslations as tagsInputMachine.IntlTranslations,
    onValueChange: (details) => {
      if (!resettingForm.current) notifyValueChange.current?.(details.value);
      refreshForm((revision) => revision + 1);
    },
    onInputValueChange: onInputValueChange
      ? (details) => {
          if (!resettingForm.current) onInputValueChange(details.inputValue);
        }
      : undefined,
  });

  useNativeForm(
    nativeInput,
    () => {
      resettingForm.current = true;
      try {
        if (value === undefined) {
          api.setValue(initialValue.current);
          api.setInputValue('');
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
  const syncAcceptedForm = (accepted: string[]) => {
    const native = nativeInput.current;
    if (!native) return;
    native.value = tagsInputModule.formValue(accepted);
    native.required = false;
    const visible = native.parentElement?.querySelector<HTMLInputElement>('.lab-tags-input-input');
    visible?.setCustomValidity(
      invalid
        ? typeof error === 'string' && error
          ? error
          : 'Invalid value.'
        : required && !accepted.length
          ? 'Add at least one tag.'
          : '',
    );
  };
  useClientLayoutEffect(() => {
    // Suspended renders do not own this form. A controlled proposal leaves the
    // committed native state alone; a committed render projects it as usual.
    notifyValueChange.current = (selected) => {
      if (value === undefined) syncAcceptedForm(selected);
      onValueChange?.(selected);
    };
    syncAcceptedForm(api.value);
  });

  return (
    <div
      {...api.getRootProps()}
      className="lab-field"
      data-lab-tags-input=""
      data-type={type}
      data-size={size}
      data-label-hidden={labelHidden || undefined}
      data-readonly={readOnly || undefined}
      data-disabled={disabled || fieldsetDisabled || undefined}
      data-required={required || undefined}
      data-invalid={invalid || undefined}
    >
      <label {...api.getLabelProps()} htmlFor={ids.control} className="lab-field-label">
        <span className="lab-field-label-text">{label}</span>
        {required ? (
          <span className="lab-field-required-mark" aria-hidden="true">
            {' *'}
          </span>
        ) : null}
      </label>
      <div {...api.getControlProps()} className="lab-tags-input-control">
        {api.value.map((tagValue, index) => {
          const itemProps = { index, value: tagValue };
          return (
            // Ключ — ИНДЕКС, не значение: при allow-duplicates одинаковые значения дали
            // бы дубль-ключи React (глючная реконсиляция при удалении/переупорядочке),
            // а иной стабильной идентичности у тега нет (api.value — голые строки).
            // Индекс здесь честен: список целиком машинный, строится заново из
            // api.value; чипы без локального состояния; пропсы машины несут
            // {index, value} независимо от key.
            <span
              // biome-ignore lint/suspicious/noArrayIndexKey: значение не уникально при allow-duplicates — индекс единственный корректный ключ
              key={index}
              {...api.getItemProps(itemProps)}
              className="lab-tags-input-item"
              data-lab-optical=""
            >
              <span {...api.getItemPreviewProps(itemProps)} className="lab-tags-input-item-preview">
                <span {...api.getItemTextProps(itemProps)} className="lab-tags-input-item-text">
                  {tagValue}
                </span>
                <button
                  {...api.getItemDeleteTriggerProps(itemProps)}
                  className="lab-tags-input-item-delete"
                >
                  ×
                </button>
              </span>
              <input {...api.getItemInputProps(itemProps)} className="lab-tags-input-item-input" />
            </span>
          );
        })}
        <input
          {...api.getInputProps()}
          form={form}
          {...ariaProps(fieldAria)}
          className="lab-tags-input-input"
        />
        <input {...api.getHiddenInputProps()} ref={nativeInput} />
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
