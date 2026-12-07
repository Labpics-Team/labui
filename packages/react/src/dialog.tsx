/** Centered task surface, using the common native modal boundary. */
'use client';
import type { LabDialogRole, LabDialogSize } from '@labpics/ui-core/dialog';
import type { ReactNode } from 'react';
import { DialogFrame } from './components/dialog-frame.js';
import type { ModalTrigger } from './components/modal-trigger.js';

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
  /** Requests a visibility change; explicit open remains accepted caller state. */
  onOpenChange?: (open: boolean) => void;
  /** The trigger content — wrapped in the accessible trigger button. */
  children?: ReactNode;
}

export function Dialog(props: DialogProps): ReactNode {
  return <DialogFrame {...props} />;
}
