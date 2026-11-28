/** Popover keeps consumer slots in place and floats through the native top layer. */
import * as popoverMachine from '@zag-js/popover';
import { type TemplateResult, css, html } from 'lit';
import type { MachineModule, SchemaOf } from '../../behaviors/types.js';
import { nativeOverlayModule } from '../../behaviors/native-overlay.js';
import { litVar } from '../../css.js';
import { LabElement } from '../../lit/lab-element.js';
import { OverlayTrigger } from '../../lit/overlay-trigger.js';
import type { ZagController } from '../../lit/zag-controller.js';
import type { LabPlacement } from '../../placement.js';
import { type NativeDialog, mountNativeDialog } from '../dialog/native.js';

/** Where the panel sits relative to the trigger (Zag popper placement). */
export type LabPopoverPlacement = LabPlacement;
/** Control size — drives panel padding and width band. */
export type LabPopoverSize = 's' | 'm' | 'l';

type PopoverSchema = SchemaOf<popoverMachine.Service>;
type PopoverApi = popoverMachine.Api;

/** The `@zag-js/popover` package seen through the renderer-agnostic seam. */
// Native dialog owns composed-tree focus/dismissal. Zag keeps state, ARIA and placement.
const popoverModule: MachineModule<PopoverSchema, PopoverApi> = nativeOverlayModule(popoverMachine);

/** Per-instance machine id source. Overlays are client-only, so a client counter
 * is SSR-safe; an explicit id keeps the machine's element ids deterministic. */
let popoverInstanceSeq = 0;

export class LabPopover extends LabElement {
  static override properties = {
    open: {
      converter: {
        fromAttribute: (value: string | null) => (value === null ? null : value !== 'false'),
      },
    },
    defaultOpen: { type: Boolean, attribute: 'default-open' },
    placement: { reflect: true },
    size: { reflect: true },
    /** Native modality traps focus including slotted controls. */
    modal: { type: Boolean, reflect: true },
    /** Render a built-in close button wired to the machine. */
    closable: { type: Boolean, reflect: true },
    /** Whether to render the pointing arrow. */
    arrow: { type: Boolean, reflect: true },
    /** Optional panel heading — wires aria-labelledby on the dialog. */
    heading: {},
    /** Optional panel description — wires aria-describedby on the dialog. */
    description: {},
  };

  /** null keeps local state; an explicit Boolean controls the overlay. */
  declare open: boolean | null;
  declare defaultOpen: boolean;
  private resumeOpen?: boolean;
  declare placement: LabPopoverPlacement;
  declare size: LabPopoverSize;
  declare modal: boolean;
  declare closable: boolean;
  declare arrow: boolean;
  declare heading: string;
  declare description: string;

  private readonly machineCtl: ZagController<PopoverSchema, PopoverApi>;
  /** Stable machine id — keeps the dialog/title/description element ids deterministic. */
  private readonly machineId = `lab-popover-${++popoverInstanceSeq}`;

  constructor() {
    super();
    this.open = null;
    this.defaultOpen = false;
    this.placement = 'bottom';
    this.size = 'm';
    this.modal = false;
    this.closable = false;
    this.arrow = true;
    this.heading = '';
    this.description = '';
    // Wire the Zag popover behavior. `portalled:false` because the content lives
    // in this shadow root (not a document portal); `strategy:'fixed'` is the
    // overlay canon for escaping clipping/stacking ancestors without one.
    this.machineCtl = this.runMachine(popoverModule, () => ({
      id: this.machineId,
      open: this.open ?? undefined,
      defaultOpen: this.open === null ? (this.resumeOpen ?? this.defaultOpen) : undefined,
      modal: false,
      autoFocus: false,
      restoreFocus: false,
      portalled: false,
      positioning: {
        placement: this.placement,
        strategy: 'fixed',
        getAnchorElement: () => this.triggerBinding.target,
      },
      onOpenChange: (details: popoverMachine.OpenChangeDetails) => {
        this.dispatchEvent(
          new CustomEvent<popoverMachine.OpenChangeDetails>('open-change', {
            detail: details,
            bubbles: true,
            composed: true,
          }),
        );
      },
    }));
  }

  private boundary?: NativeDialog;
  private readonly triggerBinding = new OverlayTrigger(this, {
    content: () => this.renderRoot.querySelector('dialog'),
    props: () => this.machineCtl.api.getTriggerProps(),
  });

  get currentOpen(): boolean {
    if (!this.isConnected) return this.open ?? this.resumeOpen ?? this.defaultOpen;
    try {
      return this.machineCtl.api.open;
    } catch {
      return this.open ?? this.defaultOpen;
    }
  }
  override disconnectedCallback(): void {
    if (this.open === null) this.resumeOpen = this.machineCtl.api.open;
    this.boundary?.dispose();
    this.boundary = undefined;
    super.disconnectedCallback();
  }

  static override styles = css`
    :host {
      --_pad: ${litVar('--lab-space-md', '1rem')};
      --_min-width: 14rem;
      --_max-width: 22rem;

      display: inline-flex;
      vertical-align: middle;
    }

    :host([size='s']) {
      --_pad: ${litVar('--lab-space-sm', '0.5rem')};
      --_min-width: 11rem;
      --_max-width: 18rem;
    }
    :host([size='l']) {
      --_pad: ${litVar('--lab-space-lg', '1.5rem')};
      --_min-width: 18rem;
      --_max-width: 28rem;
    }

    /* The Zag trigger — a real button; the machine spreads aria-haspopup=dialog,
       aria-controls, aria-expanded, the toggle handler and focus restoration here. */
    .trigger {
      display: inline-flex;
      align-items: center;
      gap: ${litVar('--lab-space-xs', '0.25rem')};
      margin: 0;
      padding: 0;
      border: 0;
      background: none;
      font: inherit;
      color: inherit;
      cursor: pointer;
    }
    .trigger:focus-visible {
      outline: ${litVar('--lab-focus-ring-width')} solid ${litVar('--lab-border-focus')};
      outline-offset: ${litVar('--lab-focus-ring-offset')};
      border-radius: ${litVar('--lab-radius-xs', '0.25rem')};
    }

    /* Modal scrim — toggled in updated() from the machine's open state. */
    .backdrop {
      position: fixed;
      inset: 0;
      background-color: ${litVar('--lab-bg-overlay-base')};
      z-index: ${litVar('--lab-z-modal-underlay', '1100')};
    }
    .backdrop[hidden] {
      display: none;
    }

    .plane {
      position: fixed; inset: 0; box-sizing: border-box;
      width: 100%; height: 100dvh; max-width: none; max-height: none;
      margin: 0; padding: 0; border: 0; background: transparent;
      overflow: visible; color: inherit; font: inherit; pointer-events: none;
    }
    .plane::backdrop { background: transparent; }
    .plane:not([open]) { display: none; }
    .backdrop, .content { pointer-events: auto; }

    /* The Zag positioner — Floating UI writes --x/--y here and mirrors the content
       z-index into --z-index for layering. */
    .positioner {
      /* positioning frame only */
    }

    /* The floating panel — raised surface with a hairline, lifted and layered. The
       arrow reuses the same surface role so it fuses to the panel edge. */
    .content {
      --arrow-size: 0.625rem;
      --arrow-background: ${litVar('--lab-bg-secondary')};

      box-sizing: border-box;
      position: relative;
      min-width: var(--_min-width);
      max-width: var(--_max-width);
      padding: var(--_pad);
      border-radius: ${litVar('--lab-radius-m', '0.5rem')};
      background-color: ${litVar('--lab-bg-secondary')};
      color: ${litVar('--lab-label-primary')};
      border: ${litVar('--lab-stroke-hairline')} solid ${litVar('--lab-border-soft')};
      box-shadow: var(--lab-elevation-overlay);
      font: inherit;
      font-size: ${litVar('--lab-font-size-md', '1rem')};
      letter-spacing: ${litVar('--lab-letter-spacing-md', '-0.0083em')};
      line-height: ${litVar('--lab-line-height-md', '1.5')};
      z-index: ${litVar('--lab-z-dropdown', '900')};
    }
    :host([modal]) .content {
      z-index: ${litVar('--lab-z-modal', '1200')};
    }
    .content[hidden] {
      display: none;
    }
    .content:focus-visible {
      outline: ${litVar('--lab-focus-ring-width')} solid ${litVar('--lab-border-focus')};
      outline-offset: ${litVar('--lab-focus-ring-offset')};
    }

    .heading {
      margin: 0 0 ${litVar('--lab-space-xs', '0.25rem')} 0;
      font-size: ${litVar('--lab-font-size-lg', '1.2rem')};
      letter-spacing: ${litVar('--lab-letter-spacing-lg', '-0.0194em')};
      line-height: ${litVar('--lab-line-height-md', '1.5')};
      color: ${litVar('--lab-label-primary')};
    }
    .description {
      margin: 0 0 ${litVar('--lab-space-sm', '0.5rem')} 0;
      color: ${litVar('--lab-label-secondary')};
    }

    /* Built-in close button, top-trailing corner of the panel. */
    .close {
      position: absolute;
      top: ${litVar('--lab-space-xs', '0.25rem')};
      right: ${litVar('--lab-space-xs', '0.25rem')};
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 1.5rem;
      height: 1.5rem;
      padding: 0;
      border: 0;
      border-radius: ${litVar('--lab-radius-xs', '0.25rem')};
      background: none;
      color: ${litVar('--lab-label-secondary')};
      font-size: 1.125rem;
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

    .arrow {
      --arrow-size: 0.625rem;
    }
    .arrow-tip {
      border-top-left-radius: 0.0625rem;
    }
  `;

  override updated(): void {
    // Spread the machine's connect props onto the real shadow nodes. Clear prior
    // spreads first so listeners/props never stack; the positioner's Floating-UI
    // --x/--y survive because the floating style string is invariant across renders.
    const api = this.machineCtl.api;
    const root = this.renderRoot;
    const positioner = root.querySelector<HTMLElement>('.positioner');
    const content = root.querySelector<HTMLDialogElement>('dialog');
    const heading = root.querySelector<HTMLElement>('.heading');
    const description = root.querySelector<HTMLElement>('.description');
    const close = root.querySelector<HTMLElement>('.close');
    const arrow = root.querySelector<HTMLElement>('.arrow');
    const arrowTip = root.querySelector<HTMLElement>('.arrow-tip');
    const backdrop = root.querySelector<HTMLElement>('.backdrop');

    if (positioner) this.machineCtl.spread(positioner, api.getPositionerProps());
    if (content) {
      const {
        hidden: _hidden,
        tabIndex: _tabIndex,
        tabindex: _tabindex,
        ...contentProps
      } = api.getContentProps();
      this.machineCtl.spread(content, { ...contentProps, 'aria-modal': String(this.modal) });
      this.triggerBinding.update();
      this.boundary ??= mountNativeDialog(content, {
        content: () => this.renderRoot.querySelector('.content'),
        trigger: () => this.triggerBinding.target,
        closeOnFocusOutside: () => !this.modal,
        onDismiss: () => this.machineCtl.api.setOpen(false),
      });
      this.boundary.update(api.open, this.modal, api.open);
    }
    if (heading) this.machineCtl.spread(heading, api.getTitleProps());
    if (description) this.machineCtl.spread(description, api.getDescriptionProps());
    if (this.closable && close) this.machineCtl.spread(close, api.getCloseTriggerProps());
    if (this.arrow && arrow) this.machineCtl.spread(arrow, api.getArrowProps());
    if (this.arrow && arrowTip) this.machineCtl.spread(arrowTip, api.getArrowTipProps());

    // The scrim is purely visual; the machine already blocks interaction. Drive its
    // visibility from the machine's open state (read here), never a hand-kept flag.
    if (backdrop) backdrop.toggleAttribute('hidden', !(this.modal && api.open));
  }

  override render(): TemplateResult {
    // Structure only; behaviour (open/close, dialog role, aria, focus management,
    // dismiss, positioning) is spread in updated() from the machine.
    return html`
      <slot name="trigger" @slotchange=${() => this.triggerBinding.update()}>
        <button class="trigger" type="button" part="trigger"><slot></slot></button>
      </slot>
      <dialog class="plane">
      <div class="backdrop" part="backdrop" hidden></div>
      <div class="positioner" part="positioner">
        <div class="content" part="content">
          ${this.heading ? html`<h2 class="heading" part="heading">${this.heading}</h2>` : null}
          ${
            this.description
              ? html`<p class="description" part="description">${this.description}</p>`
              : null
          }
          <slot name="content"></slot>
          ${
            this.closable
              ? html`<button class="close" type="button" part="close-trigger" aria-label="Close">×</button>`
              : null
          }
          ${
            this.arrow
              ? html`<span class="arrow" part="arrow"><span class="arrow-tip" part="arrow-tip"></span></span>`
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
    'lab-popover': LabPopover;
  }
}

// Idempotent registration — safe across Lit SSR and client module instances.
if (typeof customElements !== 'undefined' && !customElements.get('lab-popover')) {
  customElements.define('lab-popover', LabPopover);
}
