/**
 * <AlertDialog> — the native-React twin of the Lit `<lab-alert-dialog>` (ADR-0001).
 *
 * `<Dialog role="alertdialog">` supplies the stricter semantics, ignores outside
 * pointer dismissal and initially focuses its built-in cancel control. Escape
 * requests cancellation. An explicit `open` remains accepted caller state.
 *
 * Native dialog modality owns focus containment in the existing DOM/theme scope;
 * the shared overlay boundary owns dismissal and focus restoration. Actions
 * projected through `content` retain their framework nodes. `closable` defaults
 * to true, so the built-in close button is the default safe action.
 */
'use client';

import type { ReactNode } from 'react';
import { Dialog, type DialogProps } from './dialog.js';

/** AlertDialog props are Dialog's, minus `role` (it is fixed to `alertdialog`). */
export type AlertDialogProps = Omit<DialogProps, 'role'>;

export function AlertDialog(props: AlertDialogProps): ReactNode {
  return <Dialog {...props} role="alertdialog" />;
}
