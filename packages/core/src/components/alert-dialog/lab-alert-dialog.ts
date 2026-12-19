/** Authored confirmation composition over the shared native modal boundary. */
import { type TemplateResult, html, unsafeCSS } from 'lit';
import type { LabButton } from '../button/lab-button.js';
import '../button/index.js';
import { LabDialog, type LabDialogRole } from '../dialog/lab-dialog.js';
import { mountAlertDialogSurface } from './runtime.js';
import { alertDialogCss } from './styles.js';

export class LabAlertDialog extends LabDialog {
  static override properties = {
    confirmLabel: { attribute: 'confirm-label' },
    cancelLabel: { attribute: 'cancel-label' },
    danger: { type: Boolean, reflect: true },
    busy: { type: Boolean, reflect: true },
  };

  declare confirmLabel: string;
  declare cancelLabel: string;
  declare danger: boolean;
  declare busy: boolean;
  protected override dialogRole: LabDialogRole = 'alertdialog';
  private disposeSurface?: () => void;

  constructor() {
    super();
    this.closable = false;
    this.confirmLabel = 'Подтвердить';
    this.cancelLabel = 'Отмена';
    this.danger = false;
    this.busy = false;
  }

  static override styles = [...LabDialog.styles, unsafeCSS(alertDialogCss)];

  protected override get panelClass(): string {
    return 'content lab-alert-dialog lab-material lab-material--elevated';
  }

  protected override initialFocus(): HTMLElement | null {
    const panel = this.renderRoot.querySelector<HTMLElement>('.content');
    if (this.busy) return panel;
    const custom = this.renderRoot
      .querySelector<HTMLSlotElement>('slot[name="content"]')
      ?.assignedNodes().length;
    const cancel = custom ? null : this.renderRoot.querySelector<LabButton>('[data-alert-cancel]');
    return (
      cancel?.interactionTarget.current ??
      this.renderRoot.querySelector<HTMLElement>('.close') ??
      panel
    );
  }

  protected override requestDismiss(): void {
    if (this.busy || !this.currentOpen) return;
    this.dispatchEvent(new CustomEvent('cancel', { bubbles: true, composed: true }));
    super.requestDismiss();
  }

  private confirm(): void {
    if (!this.busy && this.currentOpen)
      this.dispatchEvent(new CustomEvent('confirm', { bubbles: true, composed: true }));
  }

  protected override renderDialogBody(): TemplateResult {
    return html`<div class="body" part="body"><slot name="content">
      <div class="lab-alert-dialog-actions" part="actions" aria-busy=${String(this.busy)}>
        <lab-button data-alert-confirm type=${this.danger ? 'danger' : 'neutral'} kind="fill" size="m"
          .disabled=${this.busy} .loading=${this.busy} @click=${() => this.confirm()}>${this.confirmLabel}</lab-button>
        <lab-button data-alert-cancel type="neutral" kind="tinted" size="m"
          .disabled=${this.busy} @click=${() => this.requestDismiss()}>${this.cancelLabel}</lab-button>
      </div>
    </slot></div>`;
  }

  override updated(): void {
    super.updated();
    const panel = this.renderRoot.querySelector<HTMLElement>('.content');
    if (this.currentOpen && this.isConnected && panel)
      this.disposeSurface ??= mountAlertDialogSurface(panel);
    else {
      this.disposeSurface?.();
      this.disposeSurface = undefined;
    }
  }

  override disconnectedCallback(): void {
    this.disposeSurface?.();
    this.disposeSurface = undefined;
    super.disconnectedCallback();
  }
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
