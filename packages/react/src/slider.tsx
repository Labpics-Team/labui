'use client';

import {
  type LabSliderOrientation,
  type LabSliderSize,
  type LabSliderVariant,
  fieldControlAria,
  fieldControlAriaProps,
  fieldErrorIsActive,
  fieldPartIds,
} from '@labpics/ui-core';
import { type MachineModule, type SchemaOf, rendererOwnedForm } from '@labpics/ui-core';
import {
  circularSliderArc,
  circularSliderPoint,
  sliderPercent,
  sliderThumbStyle,
} from '@labpics/ui-core/slider/contract';
import { bindSliderPointer } from '@labpics/ui-core/slider/runtime';
import { sliderProfile } from '@labpics/ui-tokens';
import * as sliderMachine from '@zag-js/slider';
import { type ReactNode, useId, useRef, useState } from 'react';
import { useClientLayoutEffect, useNativeForm } from './use-native-form.js';
import { useZag } from './use-zag.js';
import '@labpics/ui-core/slider.css';

export type { LabSliderOrientation, LabSliderSize, LabSliderVariant };

type SliderSchema = SchemaOf<sliderMachine.Service>;
type SliderApi = sliderMachine.Api;

const sliderModule: MachineModule<SliderSchema, SliderApi> = rendererOwnedForm(sliderMachine);

export interface SliderProps {
  /** Control size — drives track thickness and thumb diameter. */
  size?: LabSliderSize;
  /** Authored visual form, independent of keyboard orientation. */
  variant?: LabSliderVariant;
  dir?: 'ltr' | 'rtl';
  /** Slider orientation. */
  orientation?: LabSliderOrientation;
  /** Visible group label text — rendered as the machine's label part (thumb name). */
  label: string;
  /** Visually hide the label, keeping it in the a11y tree. */
  labelHidden?: boolean;
  /** Helper / description text linked to the group via aria-describedby. */
  helper?: ReactNode;
  /** Error message; announced (role="alert") and linked only when `invalid`. */
  error?: ReactNode;
  /** Controlled value(s) — when set, the consumer owns the value. */
  value?: number[];
  /** Uncontrolled initial value(s) — read once by the machine at init. */
  defaultValue?: number[];
  /** Minimum value. */
  min?: number;
  /** Maximum value. */
  max?: number;
  /** Step the drag and Arrow keys move by. */
  step?: number;
  /** Value markers along the track. */
  marks?: number[];
  /** Show the live value text above the control. */
  showValue?: boolean;
  /** Non-editable: reads its value but cannot be changed. */
  readOnly?: boolean;
  /** Non-interactive and dimmed. */
  disabled?: boolean;
  /** Invalid — drives aria-invalid / aria-errormessage and danger styling. */
  invalid?: boolean;
  /** Native form field name for the hidden input(s). */
  name?: string;
  /** Associate with a form outside this component subtree. */
  form?: string;
  /** Fires when the machine changes the value (machine is source of truth). */
  onValueChange?: (value: number[]) => void;
  /** Fires when a value change gesture ends (drag release / key commit). */
  onValueChangeEnd?: (value: number[]) => void;
}

export function Slider({
  size = 'm',
  variant = 'linear',
  dir = 'ltr',
  orientation = 'horizontal',
  label,
  labelHidden = false,
  helper,
  error,
  value,
  defaultValue = [50],
  min = 0,
  max = 100,
  step = 1,
  marks = [],
  showValue = false,
  readOnly = false,
  disabled = false,
  invalid = false,
  name,
  form,
  onValueChange,
  onValueChangeEnd,
}: SliderProps): ReactNode {
  const nativeInput = useRef<HTMLInputElement>(null);
  const control = useRef<HTMLDivElement>(null);
  const resettingForm = useRef(false);
  const [fieldsetDisabled, setFieldsetDisabled] = useState(false);
  const [, refreshForm] = useState(0);
  const initialValue = useRef(defaultValue ?? [50]);
  const baseId = useId();
  const ids = fieldPartIds(baseId);
  const hasHelper = helper != null && helper !== '';
  const hasError = error != null && error !== '';
  const showError = fieldErrorIsActive({ invalid, hasError });
  // A slider group is never `required` (no empty state); only the description wiring
  // is the field's responsibility — the machine owns the thumb role + value ARIA.
  const fieldAria = fieldControlAria({
    id: baseId,
    invalid,
    required: false,
    hasHelper,
    hasError,
  });

  const syncFormValues = (values: number[]) => {
    control.current
      ?.querySelectorAll<HTMLInputElement>('.lab-slider-thumb > input')
      .forEach((input, index) => {
        input.value = String(values[index] ?? '');
      });
  };

  const api = useZag(sliderModule, {
    id: baseId,
    value,
    defaultValue,
    min,
    max,
    step,
    orientation,
    dir,
    // Centre the thumb on the value point (our CSS translates -50%): the standard
    // slider look, and — unlike the "contain" default — it does NOT hide the thumb
    // behind a thumb-size measurement (parity with the Lit element).
    thumbAlignment: 'center',
    disabled: disabled || fieldsetDisabled,
    readOnly,
    invalid,
    name,
    form,
    onValueChange: (details) => {
      // A consumer may submit the form synchronously in this callback.
      if (value === undefined) syncFormValues(details.value);
      if (!resettingForm.current) onValueChange?.(details.value);
      refreshForm((revision) => revision + 1);
    },
    onValueChangeEnd: onValueChangeEnd
      ? (details) => {
          if (!resettingForm.current) onValueChangeEnd(details.value);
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
    syncFormValues(api.value);
    native.setCustomValidity(
      invalid ? (typeof error === 'string' && error ? error : 'Invalid value.') : '',
    );
  });

  const pointerOptions = useRef({
    api,
    variant,
    orientation,
    size,
    interactive: !disabled && !fieldsetDisabled && !readOnly,
    onEnd: () => onValueChangeEnd?.([...api.value]),
  });
  pointerOptions.current = {
    api,
    variant,
    orientation,
    size,
    interactive: !disabled && !fieldsetDisabled && !readOnly,
    onEnd: () => {
      if (!resettingForm.current) onValueChangeEnd?.([...pointerOptions.current.api.value]);
    },
  };
  useClientLayoutEffect(
    () =>
      control.current
        ? bindSliderPointer(control.current, () => pointerOptions.current)
        : undefined,
    [],
  );
  const arc = circularSliderArc(api.value, min, max);
  const circle = sliderProfile.circular;

  return (
    <div
      {...api.getRootProps()}
      className="lab-slider"
      data-lab-slider=""
      data-size={size}
      data-variant={variant}
      data-multiple={api.value.length > 1 || undefined}
      data-orientation={orientation}
      data-label-hidden={labelHidden || undefined}
      data-readonly={readOnly || undefined}
      data-disabled={disabled || fieldsetDisabled || undefined}
      data-invalid={invalid || undefined}
    >
      <div className="lab-slider-label-row">
        {/* biome-ignore lint/a11y/noLabelWithoutControl: getLabelProps() spreads htmlFor → the first thumb's hidden input (the machine owns the association); Biome can't see through the spread. */}
        <label {...api.getLabelProps()} className="lab-slider-label">
          {label}
        </label>
        {showValue ? (
          <span {...api.getValueTextProps()} className="lab-slider-value-text">
            {api.value.join(' – ')}
          </span>
        ) : null}
      </div>
      <div {...api.getControlProps()} ref={control} className="lab-slider-control">
        <div {...api.getTrackProps()} className="lab-slider-track">
          {variant === 'circular' ? (
            <>
              <svg
                className="lab-slider-ring"
                viewBox={`0 0 ${circle.diameter} ${circle.diameter}`}
                aria-hidden="true"
              >
                <circle
                  className="lab-slider-ring-track"
                  cx={circle.diameter / 2}
                  cy={circle.diameter / 2}
                  r={(circle.diameter - circle.track) / 2}
                />
                <circle
                  className="lab-slider-ring-range"
                  cx={circle.diameter / 2}
                  cy={circle.diameter / 2}
                  r={(circle.diameter - circle.track) / 2}
                  strokeDasharray={`${arc.length} ${arc.circumference}`}
                  strokeDashoffset={-arc.start * arc.circumference}
                />
              </svg>
              {api.value.length === 1 ? (
                <span className="lab-slider-origin" aria-hidden="true" />
              ) : null}
            </>
          ) : null}
          {variant === 'large' ? (
            <span className="lab-slider-track-label" aria-hidden="true">
              {label}
            </span>
          ) : null}
          <div {...api.getRangeProps()} className="lab-slider-range">
            {variant === 'large' ? (
              <span className="lab-slider-track-label" aria-hidden="true">
                {label}
              </span>
            ) : null}
          </div>
          {marks.length > 0 ? (
            <div {...api.getMarkerGroupProps()} className="lab-slider-marker-group">
              {marks.map((markValue) => (
                <span
                  key={markValue}
                  {...api.getMarkerProps({ value: markValue })}
                  className="lab-slider-marker"
                  style={
                    variant === 'circular'
                      ? {
                          position: 'absolute',
                          left: `${(circularSliderPoint(sliderPercent(markValue, min, max)).x / circle.diameter) * 100}%`,
                          top: `${(circularSliderPoint(sliderPercent(markValue, min, max)).y / circle.diameter) * 100}%`,
                          transform: 'translate(-50%, -50%)',
                        }
                      : api.getMarkerProps({ value: markValue }).style
                  }
                />
              ))}
            </div>
          ) : null}
          {api.value.map((_thumbValue, index) => (
            // Keyed by the STABLE thumb index: the machine keys its per-thumb getters
            // by index and the id it puts on the thumb is what aria-labelledby/roving
            // target. React's key and the machine's index agree, so a thumb never gets
            // another thumb's props — the index IS the thumb's identity here, not an
            // incidental list position. The field description (helper/error) is spread
            // onto the focusable role="slider" thumb — the element a reader lands on,
            // not the inert group label — mirroring number-input's field ARIA on its
            // <input>; spread AFTER getThumbProps so the machine's ARIA cannot clobber it.
            <div
              // biome-ignore lint/suspicious/noArrayIndexKey: the thumb index is the machine's stable thumb key (getThumbProps keys by index), not an incidental list order.
              key={index}
              {...api.getThumbProps({ index })}
              {...fieldControlAriaProps(fieldAria)}
              className="lab-slider-thumb"
              data-at-min={_thumbValue <= min || undefined}
              aria-readonly={readOnly || undefined}
              style={{
                ...api.getThumbProps({ index }).style,
                ...sliderThumbStyle(api.getThumbPercent(index), variant, orientation, size),
              }}
            >
              <input
                {...api.getHiddenInputProps({ index })}
                ref={index === 0 ? nativeInput : undefined}
                disabled={disabled || fieldsetDisabled}
                onInvalid={(event) => {
                  event.preventDefault();
                  event.currentTarget.parentElement?.focus();
                }}
              />
            </div>
          ))}
        </div>
      </div>
      {hasHelper ? (
        <span id={ids.helper} className="lab-slider-helper">
          {helper}
        </span>
      ) : null}
      {showError ? (
        <span id={ids.error} className="lab-slider-error" role="alert">
          {error}
        </span>
      ) : null}
    </div>
  );
}
