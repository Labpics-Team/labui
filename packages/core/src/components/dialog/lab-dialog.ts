/** Centered task surface. Native top layer owns modality and composed-tree focus;
 * Lit owns the slots, so framework updates and reconnection preserve their nodes.
 */
import { materialCss } from '@labpics/ui-materials/css';
import { type PropertyDeclarations, type TemplateResult, css, html, unsafeCSS } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { litVar } from '../../css.js';
import { LabElement } from '../../lit/lab-element.js';
import { OverlayTrigger } from '../../lit/overlay-trigger.js';
import { type NativeDialog, dialogContentHost, mountNativeDialog } from './native.js';

export type LabDialogSize = 's' | 'm' | 'l';
export type LabDialogRole = 'dialog' | 'alertdialog';

export const dialogFloatingStyles = css`
  :host {
    --_pad: ${litVar('--lab-space-lg', '1.5rem')};
    --_min-width: ${litVar('--lab-size-overlay-18', '18rem')};
    --_max-width: ${litVar('--lab-size-overlay-32', '32rem')};
  }
  :host([size='s']) {
    --_pad: ${litVar('--lab-space-md', '1rem')};
    --_min-width: ${litVar('--lab-size-overlay-16', '16rem')};
    --_max-width: ${litVar('--lab-size-overlay-24', '24rem')};
  }
  :host([size='l']) {
    --_pad: ${litVar('--lab-space-xl', '2rem')};
    --_min-width: ${litVar('--lab-size-overlay-22', '22rem')};
    --_max-width: ${litVar('--lab-size-overlay-40', '40rem')};
  }

  /* Modal scrim — the machine toggles its hidden attribute from open state. */
  .backdrop {
    position: fixed;
    inset: 0;
    z-index: ${litVar('--lab-z-modal-underlay', '1100')};
  }
  .backdrop[hidden] {
    display: none;
  }

  /* The positioner centers the panel in the viewport (a dialog is NOT anchored to
     its trigger, so there is no Floating UI here). */
  .positioner {
    position: fixed;
    inset: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: ${litVar('--lab-space-lg', '1.5rem')};
    z-index: ${litVar('--lab-z-modal', '1200')};
  }
  .positioner[hidden] {
    display: none;
  }

  .backdrop { pointer-events: auto; }
  .positioner { pointer-events: none; }
  .content { pointer-events: auto; }

  /* The dialog panel — raised surface, hairline, lifted. */
  .content {
    box-sizing: border-box;
    position: relative;
    width: 100%;
    min-width: var(--_min-width);
    max-width: var(--_max-width);
    max-height: calc(100vh - 2 * ${litVar('--lab-space-lg', '1.5rem')});
    overflow: auto;
    padding: var(--_pad);
    border-radius: ${litVar('--lab-radius-m', '0.5rem')};
    background-color: ${litVar('--lab-bg-secondary')};
    color: ${litVar('--lab-label-primary')};
    border: ${litVar('--lab-stroke-hairline')} solid ${litVar('--lab-border-soft')};
    box-shadow: var(--lab-elevation-modal);
    font: inherit;
    font-size: ${litVar('--lab-font-size-md', '1rem')};
    letter-spacing: ${litVar('--lab-letter-spacing-md', '-0.0083em')};
    line-height: ${litVar('--lab-line-height-md', '1.5')};
  }
  .content[hidden] {
    display: none;
  }
  .content:focus-visible {
    outline: ${litVar('--lab-focus-ring-width')} solid ${litVar('--lab-border-focus')};
    outline-offset: ${litVar('--lab-focus-ring-offset')};
  }

  .heading {
    margin: 0 0 ${litVar('--lab-space-sm', '0.5rem')} 0;
    padding-right: ${litVar('--lab-space-xl', '2rem')};
    font-size: ${litVar('--lab-font-size-lg', '1.2rem')};
    letter-spacing: ${litVar('--lab-letter-spacing-lg', '-0.0194em')};
    line-height: ${litVar('--lab-line-height-md', '1.5')};
    color: ${litVar('--lab-label-primary')};
  }
  .description {
    margin: 0 0 ${litVar('--lab-space-md', '1rem')} 0;
    color: ${litVar('--lab-label-secondary')};
  }

  /* Slotted content stays in the consumer DOM and inherits the local theme. */
  .body {
    display: block;
  }

  .close {
    position: absolute;
    top: ${litVar('--lab-space-md', '1rem')};
    right: ${litVar('--lab-space-md', '1rem')};
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: ${litVar('--lab-space-7', '1.75rem')};
    height: ${litVar('--lab-space-7', '1.75rem')};
    padding: 0;
    border: 0;
    border-radius: ${litVar('--lab-radius-xs', '0.25rem')};
    background: none;
    color: ${litVar('--lab-label-secondary')};
    font-size: ${litVar('--lab-space-5', '1.25rem')};
    line-height: 1;
    cursor: pointer;
  }
  .close:hover {
    background-color: ${litVar('--lab-fill-primary')};
    color: ${litVar('--lab-label-primary')};
  }
  .close:focus-visible {
    outline: ${litVar('--lab-focus-ring-width')} solid ${litVar('--lab-border-focus')};
    outline-offset: ${litVar('--lab-focus-ring-offset')};
  }
`;

export class LabDialog extends LabElement {
  readonly [dialogContentHost] = true;
  static override properties: PropertyDeclarations = {
    size: { reflect: true },
    modal: {
      reflect: true,
      converter: {
        fromAttribute: (value: string | null) => value !== 'false',
        toAttribute: (value: boolean) => String(value),
      },
    },
    closable: { type: Boolean, reflect: true },
    heading: {},
    description: {},
    ariaLabel: { attribute: 'aria-label' },
    /** null keeps local state; an explicit Boolean controls the dialog. */
    open: {
      converter: {
        fromAttribute: (value: string | null) => (value === null ? null : value !== 'false'),
      },
    },
    defaultOpen: { type: Boolean, attribute: 'default-open' },
  };

  declare size: LabDialogSize;
  /** Modal by default; modal="false" opts out in HTML. */
  declare modal: boolean;
  declare closable: boolean;
  declare heading: string;
  declare description: string;
  declare ariaLabel: string | null;
  declare open: boolean | null;
  declare defaultOpen: boolean;
  protected dialogRole: LabDialogRole = 'dialog';
  private localOpen = false;
  private initialized = false;
  private boundary?: NativeDialog;
  private readonly triggerBinding = new OverlayTrigger(this, {
    content: () => this.renderRoot.querySelector('dialog'),
    props: () => ({
      'aria-haspopup': 'dialog',
      'aria-expanded': String(this.currentOpen),
      'data-state': this.currentOpen ? 'open' : 'closed',
      onclick: (event: MouseEvent) => {
        if (!event.defaultPrevented && !this.triggerBinding.target?.disabled) this.changeOpen(true);
      },
    }),
  });

  constructor() {
    super();
    this.size = 'm';
    this.modal = true;
    this.closable = true;
    this.heading = '';
    this.description = '';
    this.ariaLabel = null;
    this.open = null;
    this.defaultOpen = false;
  }

  get currentOpen(): boolean {
    return this.open ?? (this.initialized ? this.localOpen : this.defaultOpen);
  }

  /** The alert role always denotes a modal decision, including before hydration. */
  protected get isModal(): boolean {
    return this.dialogRole === 'alertdialog' || this.modal;
  }

  protected changeOpen(open: boolean): void {
    if (open === this.currentOpen) return;
    if (this.open === null) this.localOpen = open;
    this.requestUpdate();
    this.dispatchEvent(
      new CustomEvent('open-change', {
        detail: { open },
        bubbles: true,
        composed: true,
      }),
    );
  }

  protected requestDismiss(): void {
    this.changeOpen(false);
  }

  protected initialFocus(): HTMLElement | null {
    return null;
  }

  protected get panelClass(): string {
    return 'content';
  }

  protected renderDialogBody(): TemplateResult {
    return html`<div class="body" part="body"><slot name="content"></slot></div>`;
  }

  static override styles = [
    unsafeCSS(materialCss),
    dialogFloatingStyles,
    css`
    :host { display: inline-flex; vertical-align: middle; }
    .trigger {
      display: inline-flex; align-items: center; gap: ${litVar('--lab-space-xs', '0.25rem')};
      margin: 0; padding: 0; border: 0; background: none; color: inherit; font: inherit; cursor: pointer;
    }
    .trigger:focus-visible {
      outline: ${litVar('--lab-focus-ring-width')} solid ${litVar('--lab-border-focus')};
      outline-offset: ${litVar('--lab-focus-ring-offset')};
      border-radius: ${litVar('--lab-radius-xs', '0.25rem')};
    }
    .plane {
      position: fixed; inset: 0; box-sizing: border-box;
      width: 100%; height: 100dvh; max-width: none; max-height: none;
      margin: 0; padding: 0; border: 0; background: transparent;
      overflow: visible; color: inherit; font: inherit; pointer-events: none;
    }
    .plane::backdrop { background: transparent; }
    .plane:not([open]) { display: none; }
  `,
  ];

  override connectedCallback(): void {
    if (!this.initialized) {
      this.localOpen = this.defaultOpen;
      this.initialized = true;
    }
    super.connectedCallback();
    this.requestUpdate();
  }

  override disconnectedCallback(): void {
    this.boundary?.dispose();
    this.boundary = undefined;
    super.disconnectedCallback();
  }

  override updated(): void {
    if (!this.isConnected) return;
    const dialog = this.renderRoot.querySelector<HTMLDialogElement>('dialog');
    if (!dialog) return;
    this.triggerBinding.update();
    this.boundary ??= mountNativeDialog(dialog, {
      content: () => this.renderRoot.querySelector('.content'),
      trigger: () => this.triggerBinding.target,
      initialFocus: () => this.initialFocus(),
      closeOnInteractOutside: () => this.dialogRole !== 'alertdialog',
      onDismiss: () => this.requestDismiss(),
    });
    this.boundary.update(this.currentOpen, this.isModal, this.currentOpen);
  }

  override render(): TemplateResult {
    const prefix = this.uid;
    const state = this.currentOpen ? 'open' : 'closed';
    return html`
      <slot name="trigger" @slotchange=${() => this.triggerBinding.update()}>
        <button class="trigger" type="button" part="trigger"
          aria-haspopup="dialog" aria-expanded=${String(this.currentOpen)}><slot></slot></button>
      </slot>
      <dialog class="plane" id=${`${prefix}-dialog`} role=${this.dialogRole}
        data-state=${state} data-scope="dialog" data-part="content"
        aria-modal=${String(this.isModal)}
        aria-label=${ifDefined(this.ariaLabel ?? (this.heading ? undefined : 'Dialog'))}
        aria-labelledby=${ifDefined(this.heading ? `${prefix}-heading` : undefined)}
        aria-describedby=${ifDefined(this.description ? `${prefix}-description` : undefined)}>
        ${this.isModal ? html`<div class="backdrop" part="backdrop" data-overlay="base" aria-hidden="true"></div>` : null}
        <div class="positioner" part="positioner">
          <div class=${this.panelClass} part="content" tabindex="-1" data-state=${state} data-size=${this.size}>
            <div class="labels">
              ${this.heading ? html`<h2 class="heading" part="heading" id=${`${prefix}-heading`}>${this.heading}</h2>` : null}
              ${this.description ? html`<p class="description" part="description" id=${`${prefix}-description`}>${this.description}</p>` : null}
            </div>
            ${this.renderDialogBody()}
            ${
              this.closable
                ? html`<button class="close" type="button" part="close-trigger" aria-label="Close"
              ?autofocus=${this.dialogRole === 'alertdialog'} @click=${() => this.requestDismiss()}>×</button>`
                : null
            }
          </div>
        </div>
      </dialog>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'lab-dialog': LabDialog;
  }
}

/** The entry point owns registration, including the shared AlertDialog subclass. */
export function registerLabDialog(): void {
  if (typeof customElements !== 'undefined' && !customElements.get('lab-dialog'))
    customElements.define('lab-dialog', LabDialog);
}
