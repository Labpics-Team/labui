/** Dialog shares Zag state and accepts one real trigger button. */
'use client';

import type { MachineModule, SchemaOf } from '@labpics/ui-core';
import type { LabDialogRole, LabDialogSize } from '@labpics/ui-core/dialog';
import { nativeOverlayModule } from '@labpics/ui-core/dialog/shared';
import * as dialogMachine from '@zag-js/dialog';
import { type ReactNode, useId, useRef } from 'react';
import { type ModalTrigger, useModalTrigger } from './components/modal-trigger.js';
import { useNativeDialog } from './components/native-overlay.js';
import { useZag } from './use-zag.js';
import './dialog.css';

type DialogSchema = SchemaOf<dialogMachine.Service>;
type DialogApi = dialogMachine.Api;

const dialogModule: MachineModule<DialogSchema, DialogApi> = nativeOverlayModule(dialogMachine);

export interface DialogProps {
  /** Explicit open controls state; omit it for local state. */
  open?: boolean;
  defaultOpen?: boolean;
  /** Bind an existing Button through its props/ref instead of wrapping it. */
  trigger?: ModalTrigger;
  /** The dialog body (parity with the Lit slot="content"). */
  content?: ReactNode;
  /** Optional dialog heading — wires aria-labelledby on the content. */
  heading?: ReactNode;
  /** Optional dialog description — wires aria-describedby on the content. */
  description?: ReactNode;
  /** Control size — drives panel width band and padding. */
  size?: LabDialogSize;
  /** When true (default): focus trap + scroll lock + outside content hidden + scrim. */
  modal?: boolean;
  /** Render a built-in close button wired to the machine. */
  closable?: boolean;
  /** The dialog's ARIA role. `alertdialog` is the stricter variant (no outside-click
   * dismissal). Defaults to `dialog`; `<AlertDialog>` sets `alertdialog`. */
  role?: LabDialogRole;
  /** Fires when the machine opens or closes (machine is the source of truth). */
  onOpenChange?: (open: boolean) => void;
  /** The trigger content — wrapped in the accessible trigger button. */
  children?: ReactNode;
}

/**
 * The shared dialog implementation. `<Dialog>` and `<AlertDialog>` are thin presets
 * over it — the ONLY difference is the `role` the machine reads (which flips
 * outside-click dismissal and the announced role), so they share one component and one
 * stylesheet rather than duplicating the floating tree.
 */
export function Dialog({
  content,
  heading,
  description,
  size = 'm',
  modal = true,
  closable = true,
  role = 'dialog',
  onOpenChange,
  open,
  defaultOpen,
  trigger: customTrigger,
  children,
}: DialogProps): ReactNode {
  const { triggerEl, contentRef, renderTrigger } = useModalTrigger(
    'Dialog',
    customTrigger,
    children,
    'dialog',
  );
  const api = useZag(dialogModule, {
    id: useId(),
    open,
    defaultOpen: open === undefined ? defaultOpen : undefined,
    role,
    modal,
    finalFocusEl: triggerEl,
    onOpenChange: onOpenChange ? (details) => onOpenChange(details.open) : undefined,
  });

  const panel = useRef<HTMLDivElement>(null);
  const dialogRef = useNativeDialog(
    {
      present: api.open,
      open: api.open,
      modal,
      content: () => panel.current,
      trigger: triggerEl,
      closeOnInteractOutside: () => role !== 'alertdialog',
      onDismiss: () => api.setOpen(false),
    },
    contentRef,
  );
  const {
    hidden: _hidden,
    tabIndex: _tabIndex,
    style: _style,
    ...contentProps
  } = api.getContentProps();

  const floating = (
    <dialog
      {...contentProps}
      ref={dialogRef}
      className="lab-native-dialog"
      aria-labelledby={heading != null ? contentProps['aria-labelledby'] : undefined}
      aria-describedby={description != null ? contentProps['aria-describedby'] : undefined}
    >
      {modal && api.open && <div {...api.getBackdropProps()} className="lab-dialog-backdrop" />}
      <div
        {...api.getPositionerProps()}
        className="lab-dialog-positioner"
        data-open={api.open || undefined}
        data-modal={modal || undefined}
      >
        <div
          ref={panel}
          className="lab-dialog-content"
          data-size={size}
          data-state={api.open ? 'open' : 'closed'}
        >
          {heading != null && (
            <h2 {...api.getTitleProps()} className="lab-dialog-heading">
              {heading}
            </h2>
          )}
          {description != null && (
            <p {...api.getDescriptionProps()} className="lab-dialog-description">
              {description}
            </p>
          )}
          <div className="lab-dialog-body">{content}</div>
          {closable && (
            <button
              {...api.getCloseTriggerProps()}
              className="lab-dialog-close"
              aria-label="Close"
              // biome-ignore lint/a11y/noAutofocus: Native alert dialogs initially focus their cancel action.
              autoFocus={role === 'alertdialog'}
            >
              ×
            </button>
          )}
        </div>
      </div>
    </dialog>
  );

  return (
    <>
      {renderTrigger(api.getTriggerProps())}
      {floating}
    </>
  );
}
