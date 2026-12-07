import { mountMaterialRuntime } from '@labpics/ui-materials';
import { materialCss } from '@labpics/ui-materials/css';
import { css, html, nothing, unsafeCSS } from 'lit';
import { LabElement } from '../../lit/lab-element.js';
import {
  type LabAlertPriority,
  type LabAlertTone,
  alertRole,
  alertStackCount,
} from './contract.js';
import { alertCss } from './styles.js';

/** A persistent announcement. Dismissal never starts a timer or moves focus. */
export class LabAlert extends LabElement {
  static override properties = {
    heading: {},
    description: {},
    tone: { reflect: true },
    priority: {},
    dismissible: { type: Boolean },
    dismissLabel: { attribute: 'dismiss-label' },
    hideIcon: { type: Boolean, attribute: 'hide-icon' },
    stackCount: { type: Number, attribute: 'stack-count' },
    open: { type: Boolean },
    defaultOpen: { type: Boolean, attribute: 'default-open' },
    uncontrolledOpen: { state: true },
  };
  declare heading: string;
  declare description: string;
  declare tone: LabAlertTone;
  declare priority: LabAlertPriority;
  declare dismissible: boolean;
  declare dismissLabel: string;
  declare hideIcon: boolean;
  declare stackCount: number;
  /** Null uses the component's accepted state. A boolean is controlled. */
  declare open: boolean | null;
  declare defaultOpen: boolean;
  private declare uncontrolledOpen: boolean | undefined;
  private disposeMaterial: (() => void) | undefined;
  constructor() {
    super();
    this.heading = '';
    this.description = '';
    this.tone = 'neutral';
    this.priority = 'polite';
    this.dismissible = false;
    this.dismissLabel = 'Закрыть уведомление';
    this.hideIcon = false;
    this.stackCount = 1;
    this.open = null;
    this.defaultOpen = true;
  }
  get currentOpen(): boolean {
    return this.open ?? this.uncontrolledOpen ?? this.defaultOpen;
  }
  static override styles = [
    css`:host { display: block; min-inline-size: 0; }`,
    unsafeCSS(materialCss),
    unsafeCSS(alertCss),
  ];
  override connectedCallback(): void {
    super.connectedCallback();
    this.requestUpdate();
  }
  protected override willUpdate(): void {
    this.uncontrolledOpen ??= this.defaultOpen;
  }
  override updated(): void {
    const surface = this.renderRoot.querySelector<HTMLElement>('.lab-alert-surface');
    if (surface && this.isConnected && !this.disposeMaterial)
      this.disposeMaterial = mountMaterialRuntime(surface);
  }
  override disconnectedCallback(): void {
    try {
      this.disposeMaterial?.();
    } finally {
      this.disposeMaterial = undefined;
      super.disconnectedCallback();
    }
  }
  private readonly dismiss = (): void => {
    const event = new CustomEvent('lab-open-change', {
      detail: { open: false },
      bubbles: true,
      composed: true,
      cancelable: true,
    });
    if (this.dispatchEvent(event) && this.open === null) this.uncontrolledOpen = false;
  };
  override render() {
    const count = alertStackCount(this.stackCount);
    return html`<div data-lab-alert data-tone=${this.tone} ?hidden=${!this.currentOpen} part="alert">
      <div class="lab-alert-surface lab-material lab-material--elevated" part="surface">
        <div class="lab-alert-body">
          ${this.hideIcon ? nothing : html`<slot name="icon" class="lab-alert-icon" aria-hidden="true"><span class="lab-alert-default-icon"></span></slot>`}
          <div class="lab-alert-text" role=${alertRole(this.priority)} aria-atomic="true">
            ${this.heading ? html`<p class="lab-alert-title" part="title">${this.heading}</p>` : nothing}
            <div class="lab-alert-description" part="description">${this.description}<slot></slot></div>
          </div>
        </div>
        ${this.dismissible ? html`<button type="button" class="lab-alert-dismiss" aria-label=${this.dismissLabel} @click=${this.dismiss}></button>` : nothing}
      </div>
      ${count > 1 ? html`<div class="lab-alert-stack" aria-hidden="true"></div>` : nothing}
      ${count > 2 ? html`<div class="lab-alert-stack" aria-hidden="true"></div>` : nothing}
    </div>`;
  }
}
declare global {
  interface HTMLElementTagNameMap {
    'lab-alert': LabAlert;
  }
}
if (typeof customElements !== 'undefined' && !customElements.get('lab-alert'))
  customElements.define('lab-alert', LabAlert);
