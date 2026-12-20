'use client';

import type { LabSwitchSize, LabSwitchType } from '@labpics/ui-core';
import { listenSelectionReset } from '@labpics/ui-core/selection/runtime';
import {
  type SwitchMotion,
  mountSwitchMotion,
  switchAppearance,
} from '@labpics/ui-core/switch/runtime';
import { type ReactNode, useEffect, useId, useRef, useState } from 'react';
import { useClientLayoutEffect } from './use-native-form.js';
import '@labpics/ui-core/switch.css';

export interface SwitchProps {
  type?: LabSwitchType;
  size?: LabSwitchSize;
  checked?: boolean;
  defaultChecked?: boolean;
  disabled?: boolean;
  required?: boolean;
  name?: string;
  value?: string;
  form?: string;
  /** Authored transparent check/cross in the thumb. */
  icon?: boolean;
  /** Custom content replaces the authored cutout for its state. */
  iconOn?: ReactNode;
  iconOff?: ReactNode;
  labelStart?: ReactNode;
  'aria-label'?: string;
  onCheckedChange?: (checked: boolean) => void;
  children?: ReactNode;
}

export function Switch({
  type = 'accent',
  size = 'm',
  checked,
  defaultChecked = false,
  disabled = false,
  required = false,
  name,
  value = 'on',
  form,
  icon = false,
  iconOn,
  iconOff,
  labelStart,
  'aria-label': ariaLabel,
  onCheckedChange,
  children,
}: SwitchProps): ReactNode {
  const id = useId();
  const root = useRef<HTMLLabelElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const motion = useRef<SwitchMotion>();
  const [localChecked, setLocalChecked] = useState<boolean>();
  const effectiveChecked = checked ?? localChecked ?? defaultChecked;
  const controlled = useRef(checked !== undefined);
  // biome-ignore lint/correctness/useExhaustiveDependencies: changing the form attribute re-associates the native input; rebind the reset listener.
  useEffect(() => {
    if (!root.current || !input.current) return;
    const native = input.current;
    motion.current = mountSwitchMotion(root.current, native);
    const disposeReset = listenSelectionReset(native, () => {
      if (!controlled.current) setLocalChecked(native.checked);
      motion.current?.update();
    });
    return () => {
      disposeReset();
      motion.current?.dispose();
      motion.current = undefined;
    };
  }, [form]);
  useClientLayoutEffect(() => {
    const native = input.current;
    if (!native) return;
    // Removing an override restores the prior local selection.
    const currentChecked =
      checked ?? (controlled.current ? localChecked : undefined) ?? native.checked;
    controlled.current = checked !== undefined;
    const resetChecked = checked ?? defaultChecked;
    // Keep the live value while changing the browser's reset target.
    if (native.defaultChecked !== resetChecked) native.defaultChecked = resetChecked;
    if (native.checked !== currentChecked) native.checked = currentChecked;
    if (localChecked === undefined)
      setLocalChecked(checked === undefined ? currentChecked : defaultChecked);
    motion.current?.update();
  });
  const hasStart = labelStart != null && labelStart !== false && labelStart !== '';
  const hasEnd = children != null && children !== false && children !== '';
  const labels = [hasStart ? `${id}-start` : '', hasEnd ? `${id}-label` : '']
    .filter(Boolean)
    .join(' ');
  return (
    <label
      ref={root}
      data-lab-switch=""
      data-type={type}
      data-size={size}
      data-appearance={switchAppearance(type, effectiveChecked)}
      data-checked={effectiveChecked || undefined}
      data-disabled={disabled || undefined}
      data-icon={icon || undefined}
      data-custom-on={iconOn != null || undefined}
      data-custom-off={iconOff != null || undefined}
    >
      {hasStart && (
        <span id={`${id}-start`} className="lab-switch-label">
          {labelStart}
        </span>
      )}
      <span className="lab-switch-control" aria-hidden="true">
        <span className="lab-switch-thumb">
          <span className="lab-switch-icon lab-switch-icon-on">{iconOn}</span>
          <span className="lab-switch-icon lab-switch-icon-off">{iconOff}</span>
        </span>
      </span>
      <input
        ref={input}
        id={`${id}-input`}
        type="checkbox"
        role="switch"
        aria-checked={effectiveChecked}
        // The markup seeds the checkbox once. After mounting only the native
        // input owns uncontrolled checkedness, even across a React commit.
        defaultChecked={localChecked === undefined ? effectiveChecked : undefined}
        disabled={disabled}
        required={required}
        name={name}
        value={value}
        form={form}
        aria-labelledby={labels || undefined}
        aria-label={ariaLabel}
        onChange={(event) => {
          const native = event.currentTarget;
          const next = native.checked;
          if (checked !== undefined) {
            // The callback can submit the form before React restores a controlled input.
            native.checked = checked;
          }
          onCheckedChange?.(next);
          // A synchronous reset in the callback supersedes the proposed value.
          if (!controlled.current) setLocalChecked(native.checked);
        }}
      />
      {hasEnd && (
        <span id={`${id}-label`} className="lab-switch-label">
          {children}
        </span>
      )}
    </label>
  );
}
