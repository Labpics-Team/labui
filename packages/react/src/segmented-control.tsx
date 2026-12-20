'use client';
import type { LabSegmentedItem, LabSegmentedStyle } from '@labpics/ui-core/segmented-control';
import { mountSegmentedMotion } from '@labpics/ui-core/segmented-control/runtime';
import { listenSelectionReset, navigateRadio } from '@labpics/ui-core/selection/runtime';
import {
  type HTMLAttributes,
  type ReactNode,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import { syncRadioForm } from './use-native-form.js';
import '@labpics/ui-core/segmented-control.css';

const useClientLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

export interface SegmentedItem extends Omit<LabSegmentedItem, 'icon' | 'iconEnd'> {
  readonly icon?: ReactNode;
  readonly iconEnd?: ReactNode;
}
export interface SegmentedControlProps
  extends Omit<HTMLAttributes<HTMLDivElement>, 'defaultValue' | 'children'> {
  items: readonly SegmentedItem[];
  value?: string | null;
  defaultValue?: string | null;
  shape?: LabSegmentedStyle;
  disabled?: boolean;
  required?: boolean;
  name?: string;
  form?: string;
  label?: string;
  onValueChange?: (value: string) => void;
}

/** Native radios own forms and accessibility; value requests never mutate a controlled input. */
export function SegmentedControl({
  items,
  value,
  defaultValue = null,
  shape = 'rounded',
  disabled = false,
  required = false,
  name,
  form,
  label,
  onValueChange,
  ...rest
}: SegmentedControlProps): ReactNode {
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const [localValue, setLocalValue] = useState(defaultValue);
  const selected = value === undefined ? localValue : value;
  const current = useRef({ value, defaultValue });
  const motion = useRef<ReturnType<typeof mountSegmentedMotion>>();
  const mounted = useRef(false);
  useEffect(() => {
    if (root.current) motion.current = mountSegmentedMotion(root.current);
    return () => {
      motion.current?.dispose();
      motion.current = undefined;
    };
  }, []);
  useClientLayoutEffect(() => {
    current.current = { value, defaultValue };
    const inputs = Array.from(root.current?.querySelectorAll<HTMLInputElement>('input') ?? []);
    const next =
      !mounted.current && value === undefined
        ? (inputs.find((input) => input.checked)?.value ??
          (inputs.some((input) => input.value === defaultValue && input.disabled)
            ? defaultValue
            : null))
        : selected;
    if (!mounted.current && value === undefined) setLocalValue(next);
    const tabStop =
      inputs.find((input) => !input.disabled && input.value === next) ??
      inputs.find((input) => !input.disabled);
    // Keep the server radios native until this commit can follow the live selection.
    syncRadioForm(inputs, next, required);
    for (const input of inputs) input.tabIndex = input === tabStop ? 0 : -1;
    mounted.current = true;
    motion.current?.update();
  });
  // biome-ignore lint/correctness/useExhaustiveDependencies: topology or form association can change the first input.
  useEffect(() => {
    const input = root.current?.querySelector<HTMLInputElement>('input');
    if (!input) return;
    return listenSelectionReset(
      input,
      () => {
        const next =
          current.current.value === undefined
            ? current.current.defaultValue
            : current.current.value;
        for (const item of root.current?.querySelectorAll<HTMLInputElement>('input') ?? [])
          item.checked = item.value === next;
        if (current.current.value === undefined) setLocalValue(next);
      },
      root.current ?? input,
    );
  }, [form, name, items]);
  return (
    <div
      {...rest}
      ref={root}
      data-lab-segmented=""
      data-shape={shape}
      role="radiogroup"
      aria-label={label || rest['aria-label']}
      aria-required={required}
      onKeyDown={(event) => {
        rest.onKeyDown?.(event);
        if (!event.defaultPrevented)
          navigateRadio(
            event.nativeEvent,
            Array.from(root.current?.querySelectorAll('input') ?? []),
          );
      }}
    >
      {items.map((item) => (
        <label
          key={item.value}
          className="lab-segment"
          data-selected={item.value === selected ? '' : undefined}
          data-icon-only={item.iconOnly ? '' : undefined}
        >
          <span className="lab-segment-active" aria-hidden="true" />
          {item.icon && (
            <span className="lab-segment-icon" aria-hidden="true">
              {item.icon}
            </span>
          )}
          <span className="lab-segment-label">{item.label}</span>
          {!item.iconOnly && item.iconEnd && (
            <span className="lab-segment-icon" aria-hidden="true">
              {item.iconEnd}
            </span>
          )}
          <input
            type="radio"
            name={name || `${id}-segmented`}
            form={name ? form : ''}
            value={item.value}
            // A disabled radio can't make a required form valid after native Reset.
            defaultChecked={
              (!required || !item.disabled) &&
              item.value === (value === undefined ? defaultValue : value)
            }
            disabled={disabled || item.disabled}
            required={required}
            onInput={(event) => {
              if (!event.currentTarget.checked) return;
              const committed = current.current.value;
              if (committed === undefined) setLocalValue(item.value);
              syncRadioForm(
                Array.from(root.current?.querySelectorAll<HTMLInputElement>('input') ?? []),
                committed === undefined ? item.value : committed,
                required,
              );
              onValueChange?.(item.value);
            }}
          />
        </label>
      ))}
    </div>
  );
}
