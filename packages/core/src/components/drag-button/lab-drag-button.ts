import { css, html, unsafeCSS } from 'lit';
import { LabElement } from '../../lit/lab-element.js';
import '../button/index.js';
import type { LabDragButtonState } from './contract.js';
import { attachDragConfirmation } from './runtime.js';
import { dragButtonCss } from './styles.js';

export class LabDragButton extends LabElement {
  static override properties = {
    state: { reflect: true },
    disabled: { type: Boolean, reflect: true },
    label: {},
    confirmLabel: { attribute: 'confirm-label' },
    successLabel: { attribute: 'success-label' },
    errorLabel: { attribute: 'error-label' },
    loadingLabel: { attribute: 'loading-label' },
  };
  declare state: LabDragButtonState;
  declare disabled: boolean;
  declare label: string;
  declare confirmLabel: string;
  declare successLabel: string;
  declare errorLabel: string;
  declare loadingLabel: string;
  private disposeGesture?: () => void;
  constructor() {
    super();
    this.state = 'idle';
    this.disabled = false;
    this.label = 'Перетащите для подтверждения';
    this.confirmLabel = 'Подтвердить';
    this.successLabel = 'Готово';
    this.errorLabel = 'Повторить';
    this.loadingLabel = 'Выполняется';
  }
  static override styles = [
    css`:host { display: block; min-inline-size: 0; }`,
    unsafeCSS(dragButtonCss),
  ];
  override connectedCallback(): void {
    super.connectedCallback();
    this.requestUpdate();
  }
  override updated(): void {
    if (this.disposeGesture || !this.isConnected) return;
    const track = this.renderRoot.querySelector<HTMLElement>('.lab-drag-track');
    const handle = this.renderRoot.querySelector<HTMLElement>('.lab-drag-handle');
    if (track && handle)
      this.disposeGesture = attachDragConfirmation(
        track,
        handle,
        () => !this.disabled && (this.state === 'idle' || this.state === 'error'),
        (detail) =>
          this.dispatchEvent(new CustomEvent('confirm', { detail, bubbles: true, composed: true })),
      );
  }
  override disconnectedCallback(): void {
    this.disposeGesture?.();
    this.disposeGesture = undefined;
    super.disconnectedCallback();
  }
  override render() {
    const idle = this.state === 'idle';
    const caption =
      this.state === 'success'
        ? this.successLabel
        : this.state === 'error'
          ? this.errorLabel
          : this.loadingLabel;
    return html`<div data-lab-drag-button data-state=${this.state} aria-busy=${this.state === 'loading' ? 'true' : 'false'}>
      <div class="lab-drag-track" part="track">
        <span class="lab-drag-label" aria-hidden="true"><span>${this.label}</span></span>
        <div class="lab-drag-handle" part="handle">
          <lab-button size="m" type=${this.state === 'error' ? 'danger' : 'accent'}
            ?icon=${idle} ?loading=${this.state === 'loading'}
            ?disabled=${this.disabled || this.state === 'success'}
            aria-label=${idle ? this.confirmLabel : caption}>
            ${idle ? html`<span slot="icon" class="lab-drag-chevron" aria-hidden="true"></span>` : caption}
          </lab-button>
        </div>
      </div>
      <output class="lab-drag-status">${this.state === 'success' || this.state === 'error' ? caption : ''}</output>
    </div>`;
  }
}
declare global {
  interface HTMLElementTagNameMap {
    'lab-drag-button': LabDragButton;
  }
}
if (typeof customElements !== 'undefined' && !customElements.get('lab-drag-button'))
  customElements.define('lab-drag-button', LabDragButton);
