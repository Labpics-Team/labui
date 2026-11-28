/** Authored confirmation composition; native modality is shared with Dialog. */
'use client';

import { mountAlertDialogSurface } from '@labpics/ui-core/alert-dialog/runtime';
import { type ReactNode, useRef, useState } from 'react';
import { Button } from './button.js';
import { DialogFrame } from './components/dialog-frame.js';
import type { DialogProps } from './dialog.js';
import '@labpics/ui-materials/material.css';
import '@labpics/ui-core/alert-dialog.css';

export interface AlertDialogProps extends Omit<DialogProps, 'role' | 'modal'> {
  /** Alert decisions always retain native modality. */
  modal?: true;
  confirmLabel?: string;
  cancelLabel?: string;
  danger?: boolean;
  busy?: boolean;
  /** Confirmation never closes itself; the caller accepts it after completing work. */
  onConfirm?: () => void;
  onCancel?: () => void;
}

export function AlertDialog({
  open,
  defaultOpen = false,
  onOpenChange,
  onConfirm,
  onCancel,
  confirmLabel = 'Подтвердить',
  cancelLabel = 'Отмена',
  danger = false,
  busy = false,
  closable = false,
  content,
  ...props
}: AlertDialogProps): ReactNode {
  const [localOpen, setLocalOpen] = useState(defaultOpen);
  const cancel = useRef<HTMLButtonElement>(null);
  const acceptedOpen = open ?? localOpen;
  const requestOpen = (next: boolean) => {
    if (!next && busy) return;
    if (!next) onCancel?.();
    if (open === undefined) setLocalOpen(next);
    onOpenChange?.(next);
  };
  const actions = (
    <div className="lab-alert-dialog-actions" aria-busy={busy}>
      <Button
        data-alert-confirm=""
        type={danger ? 'danger' : 'neutral'}
        kind="fill"
        size="m"
        disabled={busy}
        loading={busy}
        onClick={() => {
          if (!busy && acceptedOpen) onConfirm?.();
        }}
      >
        {confirmLabel}
      </Button>
      <Button
        data-alert-cancel=""
        ref={cancel}
        type="neutral"
        kind="tinted"
        size="m"
        disabled={busy}
        onClick={() => requestOpen(false)}
      >
        {cancelLabel}
      </Button>
    </div>
  );
  return (
    <DialogFrame
      {...props}
      role="alertdialog"
      open={acceptedOpen}
      onOpenChange={requestOpen}
      closable={closable}
      content={content === undefined ? actions : content}
      presentation={{
        className: 'lab-alert-dialog lab-material lab-material--elevated',
        mount: mountAlertDialogSurface,
        initialFocus: (panel) =>
          busy
            ? panel
            : (cancel.current ?? panel.querySelector<HTMLElement>('.lab-dialog-close') ?? panel),
      }}
    />
  );
}
