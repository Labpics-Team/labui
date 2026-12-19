import { materialCss } from '@labpics/ui-materials/css';
import { type TemplateResult, css, html, unsafeCSS } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { repeat } from 'lit/directives/repeat.js';
import { LabElement } from '../../lit/lab-element.js';
import { type LabDockItem, assertDockItems } from './contract.js';
import { mountDockRuntime } from './runtime.js';
import { dockCss } from './styles.js';

export type { LabDockItem, LabDockState } from './contract.js';

/** Quick destinations and commands. Current state is supplied by the application route. */
export class LabDock extends LabElement {
  static override properties = {
    items: { type: Array },
    label: {},
    value: {},
    disabled: { type: Boolean, reflect: true },
  };
  declare items: readonly LabDockItem[];
  declare label: string;
  declare value: string;
  declare disabled: boolean;
  private runtime?: ReturnType<typeof mountDockRuntime>;
  constructor() {
    super();
    this.items = [];
    this.label = 'Applications';
    this.value = '';
    this.disabled = false;
  }
  static override styles = [
    unsafeCSS(materialCss),
    unsafeCSS(dockCss),
    css`:host { display: block; min-width: 0; max-width: 100%; } ::slotted(*) { inline-size: 100%; block-size: 100%; }`,
  ];
  override willUpdate(): void {
    assertDockItems(this.items);
  }
  override updated(): void {
    const bar = this.renderRoot.querySelector<HTMLElement>('.lab-dock');
    if (bar && !this.runtime) this.runtime = mountDockRuntime(bar);
    this.runtime?.update();
  }
  override disconnectedCallback(): void {
    this.runtime?.dispose();
    this.runtime = undefined;
    super.disconnectedCallback();
  }
  private activate(event: MouseEvent, item: LabDockItem): void {
    if (this.disabled || item.disabled) {
      event.preventDefault();
      return;
    }
    const accepted = this.dispatchEvent(
      new CustomEvent('activate', {
        detail: { value: item.value },
        bubbles: true,
        composed: true,
        cancelable: true,
      }),
    );
    if (!accepted) event.preventDefault();
  }
  private content(item: LabDockItem): TemplateResult {
    return html`${item.image ? html`<img class="lab-dock-image" src=${item.image} alt="" />` : html`<span class="lab-dock-icon" aria-hidden="true"><slot name=${item.icon ?? `icon-${item.value}`}>${item.label.slice(0, 1)}</slot></span>`}`;
  }
  override render(): TemplateResult {
    return html`<div class="lab-dock-scroll"><nav class="lab-dock" aria-label=${this.label} part="dock">
      <div class="lab-dock-surface lab-material lab-material--soft" aria-hidden="true"></div>
      ${repeat(
        this.items,
        (item) => item.value,
        (item) =>
          item.href
            ? html`<a class="lab-dock-item" data-dock-value=${item.value} href=${item.href} aria-label=${item.label} title=${item.label} aria-current=${ifDefined(this.value === item.value ? 'page' : undefined)} aria-disabled=${ifDefined(this.disabled || item.disabled ? 'true' : undefined)} tabindex=${ifDefined(this.disabled || item.disabled ? '-1' : undefined)} @click=${(event: MouseEvent) => this.activate(event, item)} part="item">${this.content(item)}</a>`
            : html`<button class="lab-dock-item" data-dock-value=${item.value} type="button" aria-label=${item.label} title=${item.label} ?data-current=${this.value === item.value} aria-current=${ifDefined(this.value === item.value ? 'true' : undefined)} ?disabled=${this.disabled || item.disabled} @click=${(event: MouseEvent) => this.activate(event, item)} part="item">${this.content(item)}</button>`,
      )}
    </nav></div>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'lab-dock': LabDock;
  }
}
if (typeof customElements !== 'undefined' && !customElements.get('lab-dock'))
  customElements.define('lab-dock', LabDock);
