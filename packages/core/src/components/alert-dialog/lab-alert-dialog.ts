/** Confirmation dialog. Outside pointer interaction cannot dismiss it; Escape is cancellation. */
import { LabDialog, type LabDialogRole } from '../dialog/lab-dialog.js';

export class LabAlertDialog extends LabDialog {
  /** The stricter role also disables outside dismissal and focuses the safe close control. */
  protected override dialogRole: LabDialogRole = 'alertdialog';
}

declare global {
  interface HTMLElementTagNameMap {
    'lab-alert-dialog': LabAlertDialog;
  }
}

/**
 * Idempotent registration — exported and invoked from the BARREL (`index.ts`), for the
 * same reason as `<lab-dialog>`: this module shares the `LabDialog` base in a hoisted
 * chunk, so the registration must live in the sideEffects-protected
 * `dist/components/alert-dialog/index.js`, not as a bare top-level side-effect here.
 */
export function registerLabAlertDialog(): void {
  if (typeof customElements !== 'undefined' && !customElements.get('lab-alert-dialog')) {
    customElements.define('lab-alert-dialog', LabAlertDialog);
  }
}
