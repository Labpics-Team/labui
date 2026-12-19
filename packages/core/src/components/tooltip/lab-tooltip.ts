import { tooltipProfile } from '@labpics/ui-tokens';
/** Tooltip keeps consumer slots in place and floats through the native top layer. */
import * as tooltipMachine from '@zag-js/tooltip';
import { type TemplateResult, css, html, unsafeCSS } from 'lit';
import { nativeOverlayModule } from '../../behaviors/native-overlay.js';
import type { MachineModule, SchemaOf } from '../../behaviors/types.js';
import { LabElement } from '../../lit/lab-element.js';
import { OverlayTrigger } from '../../lit/overlay-trigger.js';
import type { ZagController } from '../../lit/zag-controller.js';
import type { LabPlacement } from '../../placement.js';
import { type NativePopover, mountNativePopover } from '../dialog/native.js';
import {
  type LabTooltipTail,
  type LabTooltipType,
  tooltipArrowTipStyle,
  tooltipGutter,
  watchTooltipDirection,
} from './contract.js';
import { tooltipCss } from './styles.js';
export type { LabTooltipTail, LabTooltipType } from './contract.js';

/** Where the floating layer sits relative to the trigger (Zag popper placement). */
export type LabTooltipPlacement = LabPlacement;
/** Control size — drives content padding, font-size and max-width. */
export type LabTooltipSize = 's' | 'm' | 'l';

type TooltipSchema = SchemaOf<tooltipMachine.Service>;
type TooltipApi = tooltipMachine.Api;

/**
 * The `@zag-js/tooltip` package seen through the renderer-agnostic seam — the SAME
 * binding the React twin consumes. Naming it pins the `MachineModule` contract so
 * the controller is fully typed with no casts.
 */
const tooltipModule: MachineModule<TooltipSchema, TooltipApi> = nativeOverlayModule(tooltipMachine);

/** Per-instance machine id source. The tooltip machine REQUIRES an id (it keys a
 * global single-open store on it), unlike a self-contained control like Switch.
 * Overlays are client-only, so a simple client counter is SSR-safe. */
let tooltipInstanceSeq = 0;

export class LabTooltip extends LabElement {
  static override properties = {
    open: {
      converter: {
        fromAttribute: (value: string | null) => (value === null ? null : value !== 'false'),
      },
    },
    defaultOpen: { type: Boolean, attribute: 'default-open' },
    placement: { reflect: true },
    size: { reflect: true },
    type: { reflect: true },
    tail: { reflect: true },
    resolvedDirection: { state: true },
    /** Tooltip body text (the simple case). For rich content use slot="content". */
    content: {},
    /** Delay in ms before the tooltip opens on hover/focus. */
    openDelay: { type: Number, attribute: 'open-delay' },
    /** Delay in ms before the tooltip closes. */
    closeDelay: { type: Number, attribute: 'close-delay' },
    /** When true, the machine never opens. */
    disabled: { type: Boolean, reflect: true },
    /** Whether to render the pointing arrow. */
    arrow: { type: Boolean, reflect: true },
  };

  /** null keeps local state; an explicit Boolean controls the overlay. */
  declare open: boolean | null;
  declare defaultOpen: boolean;
  private resumeOpen?: boolean;
  declare placement: LabTooltipPlacement;
  declare size: LabTooltipSize;
  declare type: LabTooltipType;
  declare tail: LabTooltipTail;
  private declare resolvedDirection: 'ltr' | 'rtl';
  private stopDirection?: () => void;
  declare content: string;
  declare openDelay: number;
  declare closeDelay: number;
  declare disabled: boolean;
  declare arrow: boolean;

  private readonly machineCtl: ZagController<TooltipSchema, TooltipApi>;
  private boundary?: NativePopover;
  /** Stable machine id — the tooltip machine requires one (global open store). */
  private readonly machineId = `lab-tooltip-${++tooltipInstanceSeq}`;

  constructor() {
    super();
    this.open = null;
    this.defaultOpen = false;
    this.placement = 'bottom';
    this.size = 'm';
    this.type = 'inverted';
    this.tail = 'chevron';
    this.resolvedDirection = 'ltr';
    this.content = '';
    this.openDelay = 400;
    this.closeDelay = 150;
    this.disabled = false;
    this.arrow = true;
    // Wire the Zag tooltip behavior. `strategy: 'fixed'` is the overlay canon —
    // the positioner is viewport-relative so it escapes clipping/stacking
    // ancestors with the content staying inside the shadow root (no portal).
    this.machineCtl = this.runMachine(tooltipModule, () => ({
      id: this.machineId,
      dir: this.resolvedDirection,
      open: this.open ?? undefined,
      defaultOpen: this.open === null ? (this.resumeOpen ?? this.defaultOpen) : undefined,
      interactive: true,
      // Keyboard focus may scroll the trigger into view; keep that description open.
      closeOnScroll: false,
      openDelay: this.openDelay,
      closeDelay: this.closeDelay,
      disabled: this.disabled,
      positioning: {
        placement: this.placement,
        strategy: 'fixed',
        gutter: tooltipGutter(this.arrow, this.tail),
        arrowPadding: tooltipProfile.tailPadding,
        getAnchorElement: () => this.triggerBinding.target,
      },
      onOpenChange: (details: tooltipMachine.OpenChangeDetails) => {
        this.dispatchEvent(
          new CustomEvent<tooltipMachine.OpenChangeDetails>('open-change', {
            detail: details,
            bubbles: true,
            composed: true,
          }),
        );
      },
    }));
  }

  private readonly triggerBinding = new OverlayTrigger(this, {
    content: () => this.renderRoot.querySelector('.content'),
    props: () => this.machineCtl.api.getTriggerProps(),
    description: () => {
      const slot = this.renderRoot.querySelector<HTMLSlotElement>('slot[name="content"]');
      return (
        slot
          ?.assignedNodes({ flatten: true })
          .map((node) => node.textContent ?? '')
          .join(' ') || this.content
      );
    },
  });

  get currentOpen(): boolean {
    if (!this.isConnected) return this.open ?? this.resumeOpen ?? this.defaultOpen;
    try {
      return this.machineCtl.api.open;
    } catch {
      return this.open ?? this.defaultOpen;
    }
  }
  override connectedCallback(): void {
    super.connectedCallback();
    this.stopDirection = watchTooltipDirection(this, (direction) => {
      this.resolvedDirection = direction;
    });
  }
  override disconnectedCallback(): void {
    this.stopDirection?.();
    this.stopDirection = undefined;
    if (this.open === null) this.resumeOpen = this.machineCtl.api.open;
    this.boundary?.dispose();
    this.boundary = undefined;
    super.disconnectedCallback();
  }

  static override styles = [
    css`:host { display: inline-flex; vertical-align: middle; }`,
    unsafeCSS(tooltipCss),
  ];

  override updated(): void {
    // Retain the machine's positioning diff while the shared native boundary
    // owns top-layer presence and Escape ordering with surrounding dialogs.
    const api = this.machineCtl.api;
    const root = this.renderRoot;
    const positioner = root.querySelector<HTMLElement>('.positioner');
    const content = root.querySelector<HTMLElement>('.content');
    const arrow = root.querySelector<HTMLElement>('.arrow');
    const arrowTip = root.querySelector<HTMLElement>('.arrow-tip');
    this.triggerBinding.update();
    if (positioner) this.machineCtl.spread(positioner, api.getPositionerProps());
    if (content) this.machineCtl.spread(content, api.getContentProps());
    if (this.arrow && arrow) this.machineCtl.spread(arrow, api.getArrowProps());
    if (this.arrow && arrowTip) {
      this.machineCtl.spread(arrowTip, api.getArrowTipProps());
      Object.assign(arrowTip.style, tooltipArrowTipStyle);
    }
    if (positioner && this.isConnected) {
      this.boundary ??= mountNativePopover(positioner, () => this.machineCtl.api.setOpen(false));
      this.boundary.update(api.open);
    }
  }

  override render(): TemplateResult {
    // Structure only; behaviour (open state, role=tooltip, aria-describedby,
    // hover/focus, Escape, positioning) is spread in updated() from the machine.
    return html`
      <slot name="trigger" @slotchange=${() => this.triggerBinding.update()}>
        <button class="trigger lab-tooltip-trigger" type="button" part="trigger"><slot></slot></button>
      </slot>
      <div class="positioner lab-tooltip-positioner" part="positioner" popover="manual">
        <div class="content lab-tooltip-content" part="content" data-size=${this.size} data-type=${this.type} data-tail=${this.tail} hidden>
          <slot name="content">${this.content}</slot>
          ${
            this.arrow
              ? html`<span class="arrow lab-tooltip-arrow" part="arrow" aria-hidden="true"><span class="arrow-tip lab-tooltip-arrow-tip" part="arrow-tip"></span></span>`
              : null
          }
        </div>
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'lab-tooltip': LabTooltip;
  }
}

// Idempotent registration — safe across Lit SSR and client module instances.
if (typeof customElements !== 'undefined' && !customElements.get('lab-tooltip')) {
  customElements.define('lab-tooltip', LabTooltip);
}
