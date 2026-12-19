'use client';
import type {
  LabDragButtonState,
  LabDragConfirmDetails,
} from '@labpics/ui-core/drag-button/contract';
import { attachDragConfirmation } from '@labpics/ui-core/drag-button/runtime';
import { type HTMLAttributes, forwardRef, useEffect, useRef } from 'react';
import { Button } from './button.js';
import '@labpics/ui-core/drag-button.css';

export interface DragButtonProps extends HTMLAttributes<HTMLDivElement> {
  state?: LabDragButtonState;
  disabled?: boolean;
  label?: string;
  confirmLabel?: string;
  successLabel?: string;
  errorLabel?: string;
  loadingLabel?: string;
  onConfirm?: (details: LabDragConfirmDetails) => void;
}
export const DragButton = forwardRef<HTMLDivElement, DragButtonProps>(function DragButton(
  {
    state = 'idle',
    disabled = false,
    label = 'Перетащите для подтверждения',
    confirmLabel = 'Подтвердить',
    successLabel = 'Готово',
    errorLabel = 'Повторить',
    loadingLabel = 'Выполняется',
    onConfirm,
    ...rest
  },
  ref,
) {
  const track = useRef<HTMLDivElement>(null);
  const handle = useRef<HTMLDivElement>(null);
  const current = useRef({ state, disabled, onConfirm });
  current.current = { state, disabled, onConfirm };
  useEffect(() => {
    if (!track.current || !handle.current) return;
    return attachDragConfirmation(
      track.current,
      handle.current,
      () => !current.current.disabled && ['idle', 'error'].includes(current.current.state),
      (details) => current.current.onConfirm?.(details),
    );
  }, []);
  const idle = state === 'idle';
  const caption =
    state === 'success' ? successLabel : state === 'error' ? errorLabel : loadingLabel;
  return (
    <div
      {...rest}
      ref={ref}
      data-lab-drag-button=""
      data-state={state}
      aria-busy={state === 'loading'}
    >
      <div ref={track} className="lab-drag-track">
        <span className="lab-drag-label" aria-hidden="true">
          <span>{label}</span>
        </span>
        <div ref={handle} className="lab-drag-handle">
          <Button
            size="m"
            type={state === 'error' ? 'danger' : 'accent'}
            icon={idle}
            loading={state === 'loading'}
            disabled={disabled || state === 'success'}
            aria-label={idle ? confirmLabel : caption}
            iconSlot={idle ? <span className="lab-drag-chevron" aria-hidden="true" /> : undefined}
          >
            {idle ? null : caption}
          </Button>
        </div>
      </div>
      <output className="lab-drag-status">
        {state === 'success' || state === 'error' ? caption : ''}
      </output>
    </div>
  );
});
