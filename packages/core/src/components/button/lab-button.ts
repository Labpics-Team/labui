/**
 * `<lab-button>` — the first production LabUI component and the EXEMPLAR every
 * other one is cloned from.
 *
 * Axes (the Figma model, 1:1 onto attributes — see core-CONTRACT §3):
 *   - type:  accent | neutral | danger      (semantic intent of the action)
 *   - kind:  fill | tinted | border | ghost   (surface treatment)
 *   - size:  s | m | l
 *   - icon:  square, icon-only mode (boolean)
 *   - loading: spinner shown without collapsing layout (boolean)
 *   - disabled: non-interactive (boolean)
 *   - htmlType: native button type — button | submit | reset
 *
 * State axes (default / hover / pressed / focus / loading / disabled) are NOT
 * consumer-set: hover/active/focus-visible are native CSS pseudo-states on the
 * real `<button>`; loading/disabled are the two reflected inputs above.
 *
 * Behaviors seam — a deliberate, documented exception to core-CONTRACT §1:
 * a Button has NO interaction state a state machine would own (no open/value/
 * pressed lifecycle, no roving focus, no typeahead). A native `<button>` already
 * carries the correct role, keyboard activation (Enter/Space), and focus. Wiring
 * a Zag machine here would add a dependency and a render cycle to reflect state
 * the platform already owns — machinery for a checkbox the platform ships. So
 * this element extends `LabFormElement` (for `delegatesFocus` + the shared base
 * conventions) but does NOT call `runMachine`. The seam stays available for
 * components that need it; Button honestly opts out. (craft-arch: do not build
 * an onion for a button.)
 *
 * Token contract (core-CONTRACT §2): the element consumes ONLY semantic --lab-*
 * roles + dimension tokens through `litVar`. No hex, no primitive, no colour
 * fallback. A theme is a different binding of those roles on an ancestor — the
 * element never knows which theme is active.
 *
 * SSR (core-CONTRACT §7): the spinner is ALWAYS present (hidden by CSS when not
 * loading), and optional attributes use `ifDefined`, so `@lit-labs/ssr` emits a
 * meaningful, styled `<button>` in the declarative shadow DOM before any JS.
 */
import { type TemplateResult, css, html } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { litVar } from '../../css.js';
import { LabFormElement } from '../../lit/lab-form-element.js';
import { registerButtonIcon } from './button-icon.js';

/** Semantic intent of the action. */
export type LabButtonType = 'accent' | 'neutral' | 'danger';
/** Surface treatment; the border kind paints a stroke without affecting layout. */
export type LabButtonKind = 'fill' | 'tinted' | 'border' | 'ghost';
/** Control size. */
export type LabButtonSize = 's' | 'm' | 'l';
/** HTML type of the internal button in Shadow DOM. */
export type LabButtonHtmlType = 'button' | 'submit' | 'reset';

interface LabButtonInteractionTarget {
  readonly current: HTMLButtonElement | null;
  readonly subscribe: (listener: (target: HTMLButtonElement | null) => void) => () => void;
}

interface FormActivation {
  click: MouseEvent;
  form: HTMLFormElement;
  type: 'submit' | 'reset';
  enclosing?: FormActivation;
}

export class LabButton extends LabFormElement {
  /** Adapter-created icon containers use the same Core box on client and SSR. */
  static readonly slotWrappers = {
    icon: 'lab-button-icon',
    'icon-end': 'lab-button-icon',
  } as const;

  static override properties = {
    type: { reflect: true },
    kind: { reflect: true },
    size: { reflect: true },
    icon: { type: Boolean, reflect: true },
    loading: { type: Boolean, reflect: true },
    disabled: { type: Boolean, reflect: true },
    htmlType: { attribute: 'html-type' },
    name: {},
    value: {},
    formAction: { attribute: 'formaction' },
    formMethod: { attribute: 'formmethod' },
    formEnctype: { attribute: 'formenctype' },
    formTarget: { attribute: 'formtarget' },
    formNoValidate: { type: Boolean, attribute: 'formnovalidate' },
    /**
     * A consumer's `aria-label` does not cross the shadow boundary. Forward it
     * to the native button, where the platform applies its usual precedence
     * over the caption. Use it for icon buttons without a caption.
     * Not reflected: reflecting it would duplicate the inner button's name
     * onto the host.
     * Parity with the React twin, whose `aria-label` reaches the native button
     * via `{...rest}` (ADR-0001 — one prop, both renderers).
     */
    ariaLabel: { attribute: 'aria-label' },
  };

  declare type: LabButtonType;
  declare kind: LabButtonKind;
  declare size: LabButtonSize;
  declare icon: boolean;
  declare loading: boolean;
  declare disabled: boolean;
  declare htmlType: LabButtonHtmlType;
  declare name: string;
  declare value: string;
  declare formAction: string;
  declare formMethod: string;
  declare formEnctype: string;
  declare formTarget: string;
  declare formNoValidate: boolean;
  declare ariaLabel: string | null;

  private nativeTarget: HTMLButtonElement | null = null;
  private activationForm?: HTMLFormElement;
  private activation?: FormActivation;
  private submitter?: HTMLButtonElement;
  private submitterContents?: MutationObserver;
  private readonly targetListeners = new Set<(target: HTMLButtonElement | null) => void>();
  /** Компоненты используют настоящий control без знания устройства Shadow DOM. */
  readonly interactionTarget: LabButtonInteractionTarget;

  constructor() {
    super();
    this.type = 'accent';
    this.kind = 'fill';
    this.size = 'm';
    this.icon = false;
    this.loading = false;
    this.disabled = false;
    this.htmlType = 'button';
    this.name = '';
    this.value = '';
    this.formAction = '';
    this.formMethod = '';
    this.formEnctype = '';
    this.formTarget = '';
    this.formNoValidate = false;
    this.ariaLabel = null;
    const owner = this;
    this.interactionTarget = Object.freeze({
      get current(): HTMLButtonElement | null {
        return owner.nativeTarget;
      },
      subscribe(listener: (target: HTMLButtonElement | null) => void): () => void {
        owner.targetListeners.add(listener);
        try {
          listener(owner.nativeTarget);
        } catch (error) {
          owner.targetListeners.delete(listener);
          throw error;
        }
        return () => owner.targetListeners.delete(listener);
      },
    });
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.requestUpdate();
  }
  override updated(): void {
    if (!this.isConnected) return;
    const button = this.renderRoot.querySelector('button');
    this.syncActivationForm(button);
    this.publishInteractionTarget(button);
    this.syncSubmitter();
  }
  formAssociatedCallback(): void {
    this.syncActivationForm(this.nativeTarget);
    this.syncSubmitter();
  }
  override formDisabledCallback(disabled: boolean): void {
    super.formDisabledCallback(disabled);
    this.syncSubmitter();
  }
  override disconnectedCallback(): void {
    try {
      this.activation = undefined;
      this.activationForm?.remove();
      this.activationForm = undefined;
      this.removeSubmitter();
      this.publishInteractionTarget(null);
    } finally {
      super.disconnectedCallback();
    }
  }
  protected override restoreFormState(): void {
    // A button contributes its value only when it is the submitter.
  }
  override click(): void {
    this.nativeTarget?.click();
  }
  private removeSubmitter(): void {
    this.submitterContents?.disconnect();
    this.submitterContents = undefined;
    this.submitter?.removeEventListener('click', this.activateSubmitter);
    this.submitter?.remove();
    this.submitter = undefined;
  }
  private configureSubmitter(submitter: HTMLButtonElement): void {
    submitter.name = this.name;
    submitter.value = this.value;
    submitter.formNoValidate = this.formNoValidate;
    for (const [attribute, value] of [
      ['formaction', this.formAction],
      ['formmethod', this.formMethod],
      ['formenctype', this.formEnctype],
      ['formtarget', this.formTarget],
    ] as const)
      if (value) submitter.setAttribute(attribute, value);
      else submitter.removeAttribute(attribute);
  }
  private readonly activateSubmitter = (event: MouseEvent): void => {
    const submitter = this.submitter;
    if (
      !submitter ||
      !this.form ||
      submitter.form !== this.form ||
      this.htmlType !== 'submit' ||
      this.disabled ||
      this.disabledByForm ||
      this.loading
    ) {
      event.preventDefault();
      return;
    }
    if (event.defaultPrevented) return;
    // This is the browser's default click. Let it bubble and submit once.
    this.configureSubmitter(submitter);
    setTimeout(() => {
      // The idle button must not mask named controls in form.elements.
      submitter.removeAttribute('name');
      submitter.removeAttribute('value');
    }, 0);
  };
  private syncSubmitter(): void {
    const form = this.form;
    if (!this.isConnected || !this.nativeTarget || this.htmlType !== 'submit' || !form) {
      this.removeSubmitter();
      return;
    }
    let submitter = this.submitter;
    if (!submitter) {
      submitter = this.ownerDocument.createElement('button');
      submitter.type = 'submit';
      submitter.hidden = true;
      submitter.tabIndex = -1;
      submitter.style.display = 'none';
      submitter.slot = 'lab-submit-proxy';
      submitter.addEventListener('click', this.activateSubmitter);
      this.submitter = submitter;
      const button = submitter;
      // The unassigned light-DOM button follows the host's tree order and
      // does not occupy a visible slot or its text.
      this.submitterContents = new MutationObserver(() => {
        if (button.parentNode !== this) this.append(button);
      });
      this.submitterContents.observe(this, { childList: true });
    }
    submitter.disabled = this.disabled || this.disabledByForm || this.loading;
    // A native child already shares the nearest form. Only an external owner
    // needs an explicit association, so removing form= on the host cannot stale it.
    if (this.closest('form') === form) submitter.removeAttribute('form');
    else submitter.setAttribute('form', form.id);
    if (submitter.parentNode !== this) this.append(submitter);
  }
  private syncActivationForm(button: HTMLButtonElement | null): void {
    if (!button || !this.isConnected || !this.form || this.htmlType === 'button') {
      button?.removeAttribute('form');
      return;
    }
    // A native button can only associate within its tree. Its private form
    // relays the browser's default action after the composed click settles.
    if (!this.activationForm) {
      const relay = this.ownerDocument.createElement('form');
      relay.id = 'lab-button-activation';
      relay.hidden = true;
      relay.addEventListener('submit', this.forwardFormAction);
      relay.addEventListener('reset', this.forwardFormAction);
      this.renderRoot.append(relay);
      this.activationForm = relay;
    }
    if (button.getAttribute('form') !== this.activationForm.id)
      button.setAttribute('form', this.activationForm.id);
  }
  private readonly armFormAction = (click: MouseEvent): void => {
    const form = this.form;
    const type = this.htmlType;
    if (!form || type === 'button') return;
    // Keep an enclosing click only while a consumer is dispatching another
    // click from it. A canceled or otherwise completed click owns no action.
    let enclosing = this.activation;
    while (enclosing?.click.eventPhase === Event.NONE) enclosing = enclosing.enclosing;
    this.activation = { click, form, type, enclosing };
  };
  private readonly forwardFormAction = (event: Event): void => {
    event.preventDefault();
    let action = this.activation;
    while (action?.click.defaultPrevented) action = action.enclosing;
    if (!action || action.click.eventPhase !== Event.NONE) return;
    this.activation = action.enclosing;
    const { form, type } = action;
    if (
      event.type !== type ||
      !this.isConnected ||
      this.form !== form ||
      this.htmlType !== type ||
      this.disabled ||
      this.disabledByForm ||
      this.loading
    )
      return;
    if (type === 'reset') {
      form.reset();
      return;
    }
    if ((event as SubmitEvent).submitter !== this.nativeTarget) return;
    const submitter = this.ownerDocument.createElement('button');
    submitter.type = 'submit';
    submitter.hidden = true;
    submitter.tabIndex = -1;
    this.configureSubmitter(submitter);
    form.append(submitter);
    try {
      form.requestSubmit(submitter);
    } finally {
      submitter.remove();
    }
  };
  private publishInteractionTarget(target: HTMLButtonElement | null): void {
    this.nativeTarget = target;
    const failures: unknown[] = [];
    for (const listener of [...this.targetListeners]) {
      if (!this.targetListeners.has(listener)) continue;
      try {
        listener(target);
      } catch (error) {
        failures.push(error);
      }
    }
    if (failures.length === 1) throw failures[0];
    if (failures.length) throw new AggregateError(failures, 'LabButton interaction target');
  }

  static override styles = css`
    :host {
      --_radius: ${litVar('--lab-radius-button-m')};
      --_font: ${litVar('--lab-font-size-button-m')};
      --_line: ${litVar('--lab-line-height-button-m')};
      --_tracking: ${litVar('--lab-letter-spacing-button-m')};
      --_pad-x: ${litVar('--lab-space-button-m-x')};
      --_pad-y: ${litVar('--lab-space-button-m-y')};
      --_min: ${litVar('--lab-size-button-m')};
      --_icon: ${litVar('--lab-size-button-m-icon')};
      --_description-weight: var(--lab-font-weight-button-m-description);
      --_description-tracking: var(--lab-letter-spacing-button-m-description);
      --_description-accent-plain: var(--lab-state-button-m-description-accent-plain-opacity);
      display: inline-flex;
      max-inline-size: 100%;
      vertical-align: middle;
    }

    :host([size='s']) {
      --_radius: ${litVar('--lab-radius-button-s')};
      --_font: ${litVar('--lab-font-size-button-s')};
      --_line: ${litVar('--lab-line-height-button-s')};
      --_tracking: ${litVar('--lab-letter-spacing-button-s')};
      --_pad-x: ${litVar('--lab-space-button-s-x')};
      --_pad-y: ${litVar('--lab-space-button-s-y')};
      --_min: ${litVar('--lab-size-button-s')};
      --_icon: ${litVar('--lab-size-button-s-icon')};
      --_description-weight: var(--lab-font-weight-button-s-description);
      --_description-tracking: var(--lab-letter-spacing-button-s-description);
      --_description-accent-plain: var(--lab-state-button-s-description-accent-plain-opacity);
    }

    :host([size='l']) {
      --_radius: ${litVar('--lab-radius-button-l')};
      --_font: ${litVar('--lab-font-size-button-l')};
      --_line: ${litVar('--lab-line-height-button-l')};
      --_tracking: ${litVar('--lab-letter-spacing-button-l')};
      --_pad-x: ${litVar('--lab-space-button-l-x')};
      --_pad-y: ${litVar('--lab-space-button-l-y')};
      --_min: ${litVar('--lab-size-button-l')};
      --_icon: ${litVar('--lab-size-button-l-icon')};
      --_description-weight: var(--lab-font-weight-button-l-description);
      --_description-tracking: var(--lab-letter-spacing-button-l-description);
      --_description-accent-plain: var(--lab-state-button-l-description-accent-plain-opacity);
    }

    button {
      box-sizing: border-box;
      position: relative;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: var(--lab-space-button-label-x);
      width: 100%;
      max-inline-size: 100%;
      --_lab-optical-height: max(var(--_min), calc(max(calc(var(--_font) * var(--_line)), var(--_icon)) + 2 * var(--_pad-y)));
      --_lab-optical-radius: var(--_radius);
      --_lab-optical-inset: calc(var(--_pad-x) + var(--lab-space-button-label-x));
      --_lab-optical-icon: var(--_icon);
      padding-block: var(--_pad-y);
      border: 0 solid transparent;
      font: inherit;
      font-size: var(--_font);
      line-height: var(--_line);
      letter-spacing: var(--_tracking);
      font-weight: ${litVar('--lab-font-weight-button')};
      overflow-wrap: anywhere;
      cursor: pointer;
      transition:
        background-color var(--lab-motion-transition-duration) var(--lab-motion-transition-easing),
        border-color var(--lab-motion-transition-duration) var(--lab-motion-transition-easing),
        color var(--lab-motion-transition-duration) var(--lab-motion-transition-easing);
      /* Base surface. The [type][kind] rules below set the longhands DIRECTLY
         (not via an intermediate --_bg custom property): a var()->var() chain
         across the shadow boundary fails to re-invalidate in Chromium when the
         theme role set is swapped, so the paint would go stale (proto-A note). */
      background-color: transparent;
      color: ${litVar('--lab-label-primary')};
      border-color: transparent;
    }

    /* The stroke is paint. Fractional border rounding cannot change the row
       height, icon centres or insets at 125% / 150% scale. */
    button::before {
      content: '';
      position: absolute;
      inset: 0;
      border: ${litVar('--lab-stroke-hairline')} solid;
      border-color: inherit;
      border-radius: inherit;
      pointer-events: none;
    }

    /* Icon-only: square, centred, no text padding asymmetry. */
    :host([icon]) button {
      display: inline-grid;
      grid-template: var(--_icon) / var(--_icon);
      grid-auto-flow: column;
      grid-auto-columns: 0;
      place-content: center;
      place-items: center;
      gap: 0;
      width: var(--_min);
      padding: 0;
      aspect-ratio: 1;
    }

    /* ── type=accent ───────────────────────────────────────────────────── */
    :host([type='accent'][kind='fill']) button {
      background-color: ${litVar('--lab-fill-accent')};
      color: ${litVar('--lab-label-on-accent')};
    }
    @supports (background-color: oklch(from white min(l, 0.5) c h)) {
      /* Keep the brand hue under the white label rather than washing it out with a white sheen. */
      :host([type='accent'][kind='fill']) button {
        background-color: oklch(from var(--lab-fill-accent) min(l, 0.525) c h);
      }
      :host([type='accent'][kind='fill']) button:not(:active) {
        --_light: var(--lab-fill-accent);
      }
    }
    :host([type='accent'][kind='tinted']) button {
      background-color: ${litVar('--lab-fill-accent-tinted')};
      color: ${litVar('--lab-label-accent')};
    }
    :host([type='accent'][kind='border']) button {
      color: ${litVar('--lab-label-accent')};
      border-color: ${litVar('--lab-border-accent')};
    }
    :host([type='accent'][kind='ghost']) button {
      color: ${litVar('--lab-label-accent')};
    }

    /* ── type=neutral ──────────────────────────────────────────────────── */
    :host([type='neutral'][kind='fill']) button {
      background-color: ${litVar('--lab-fill-neutral')};
      color: ${litVar('--lab-label-on-neutral')};
    }
    :host([type='neutral'][kind='tinted']) button {
      background-color: ${litVar('--lab-fill-primary')};
      color: ${litVar('--lab-label-primary')};
    }
    :host([type='neutral'][kind='border']) button {
      color: ${litVar('--lab-label-primary')};
      border-color: ${litVar('--lab-border-base')};
    }
    :host([type='neutral'][kind='ghost']) button {
      color: ${litVar('--lab-label-primary')};
    }

    /* ── type=danger ───────────────────────────────────────────────────── */
    :host([type='danger'][kind='fill']) button {
      background-color: ${litVar('--lab-fill-danger')};
      color: ${litVar('--lab-label-on-danger')};
    }
    :host([type='danger'][kind='tinted']) button {
      background-color: ${litVar('--lab-fill-danger-tinted')};
      color: ${litVar('--lab-label-danger')};
    }
    :host([type='danger'][kind='border']) button {
      color: ${litVar('--lab-label-danger')};
      border-color: ${litVar('--lab-border-danger')};
    }
    :host([type='danger'][kind='ghost']) button {
      color: ${litVar('--lab-label-danger')};
    }

    :host([kind='fill']) button {
      --_highlight: var(--lab-state-button-highlight);
      --_light: var(--lab-label-static-light-primary);
      background-image: linear-gradient(to bottom, color-mix(in srgb, var(--_light) var(--_highlight), transparent), transparent);
      box-shadow: inset var(--lab-space-button-inner-x) var(--lab-space-button-inner-y) var(--lab-space-button-inner-blur) var(--lab-fx-control-inner);
    }
    :host([kind='fill']) button:hover:not(:disabled) {
      --_highlight: var(--lab-state-button-hover-highlight);
    }
    :host([kind='fill']) button:active:not(:disabled) {
      --_light: var(--lab-label-static-dark-primary);
      --_highlight: var(--lab-state-button-pressed-shade);
    }

    .label {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: var(--lab-space-button-label-gap);
      min-height: var(--_icon);
      min-width: 0;
    }
    :host([icon]) .label {
      position: absolute;
      inline-size: 1px;
      block-size: 1px;
      min-height: 0;
      overflow: hidden;
      clip-path: inset(50%);
      white-space: nowrap;
    }
    :host([icon]) slot[name='description'] { display: none; }
    slot[name='description'] {
      color: color-mix(in srgb, currentColor var(--lab-state-button-description-opacity), transparent);
      font-weight: var(--_description-weight);
      letter-spacing: var(--_description-tracking);
    }
    :host([type='accent'][kind='border']) slot[name='description'],
    :host([type='accent'][kind='ghost']) slot[name='description'] {
      color: color-mix(in srgb, currentColor var(--_description-accent-plain), transparent);
    }
    ::slotted([slot='icon']) { margin-inline-start: var(--_lab-optical-icon-shift); }
    ::slotted([slot='icon-end']) { margin-inline-end: var(--_lab-optical-icon-shift); }
    :host([icon]) ::slotted([slot='icon']),
    :host([icon]) ::slotted([slot='icon-end']) { margin-inline: 0; }
    ::slotted([slot='icon']), ::slotted([slot='icon-end']) {
      width: var(--_icon);
      height: var(--_icon);
      flex: none;
    }
    :host([icon]) ::slotted([slot='icon']),
    :host([icon]) ::slotted([slot='icon-end']) {
      inline-size: 100%;
      min-inline-size: 0;
      max-inline-size: 100%;
      overflow: clip;
    }

:host([type='accent']) { --_hover-fill: var(--lab-fill-brand-tertiary); --_pressed-fill: var(--lab-fill-brand-primary); --_rest-border: var(--lab-border-brand-soft); --_pressed-border: var(--lab-border-brand-base); }
:host([type='neutral']) { --_hover-fill: var(--lab-fill-quaternary); --_pressed-fill: var(--lab-fill-tertiary); --_rest-border: var(--lab-border-soft); --_pressed-border: var(--lab-border-base); }
:host([type='danger']) { --_hover-fill: var(--lab-fill-danger-tertiary); --_pressed-fill: var(--lab-fill-danger-primary); --_rest-border: var(--lab-border-danger-soft); --_pressed-border: var(--lab-border-danger-base); }
:host([type][kind='border']) button { border-color: var(--_rest-border); }
:host([kind='tinted']) button:hover:not(:disabled),
:host([kind='border']) button:hover:not(:disabled),
:host([kind='ghost']) button:hover:not(:disabled) { background-color: var(--_hover-fill); }
:host([kind='tinted']) button:active:not(:disabled) { background-color: var(--_pressed-fill); }
:host([kind='border']) button:active:not(:disabled),
:host([kind='ghost']) button:active:not(:disabled) { background-color: transparent; }
:host([kind='border']) button:active:not(:disabled) { border-color: var(--_pressed-border); }
    button:focus-visible {
      outline: ${litVar('--lab-focus-ring-width')} solid ${litVar('--lab-border-focus')};
      outline-offset: ${litVar('--lab-focus-ring-offset')};
    }

    /* ── disabled ──────────────────────────────────────────────────────── */
    :host([type][kind]) button:disabled {
      cursor: not-allowed;
      background-color: var(--lab-fill-quaternary);
      background-image: none;
      box-shadow: none;
      color: var(--lab-label-quaternary);
      opacity: 1;
      filter: none;
    }


    :host([type][kind='border']) button:disabled,
    :host([type][kind='ghost']) button:disabled { background-color: transparent; }
    :host([type][kind='border']) button:disabled { border-color: var(--lab-border-soft); }
    :host([type='neutral']:not([kind='fill'])) slot[name='description'] { color: var(--lab-label-secondary); }
    :host([type][kind]) button:disabled slot[name='description'] { color: inherit; }
    :host([kind='fill']) button:active:not(:disabled) {
      box-shadow: inset var(--lab-space-button-inner-x) calc(-1 * var(--lab-space-button-inner-y)) var(--lab-space-button-inner-blur) var(--lab-fx-control-inner);
    }

    /* ── loading: spinner replaces the label without collapsing layout ──── */
    :host([loading]) button {
      cursor: progress;
    }
    :host([loading]:not([icon])) slot[name='icon'],
    :host([loading]) slot[name='icon-end'] {
      visibility: hidden;
    }
    :host([icon][loading]) ::slotted([slot='icon']) {
      /* Hide authored paint even when the glyph has its own clip.
         Keep its native name and grid cell under the spinner. */
      clip-path: inset(50%) !important;
    }
    .main { display: inline-flex; align-items: center; justify-content: center; position: relative; min-width: var(--_icon); }
    :host([loading]) .main {
      /* color: transparent — see button.css (React twin) for the full WCAG
         4.1.2 rationale: neither visibility:hidden NOR opacity:0 is safe here
         (WebKit drops opacity:0 content from its a11y tree too), so only a
         paint-level change (colour) may be used to visually hide the label
         while keeping it the button's accessible name on every engine. */
      color: transparent;
    }
    .spinner {
      display: none;
      position: absolute;
      width: var(--_icon);
      height: var(--_icon);
      color: var(--lab-label-quaternary);
      background: currentColor;
      mask: var(--lab-shape-loader) center / contain no-repeat;
      animation: spin var(--lab-motion-loader-period) var(--lab-motion-loader-steps) infinite;
    }
    :host([loading]) .spinner {
      display: block;
    }
    .icon-spinner { display: none !important; }
    :host([icon][loading]) .icon-spinner { display: block !important; }

    @media (prefers-reduced-motion: reduce) {
      .spinner {
        animation-duration: 0s;
      }
    }
    @keyframes spin {
      to {
        transform: rotate(360deg);
      }
    }
  `;

  override render(): TemplateResult {
    // Loading OR disabled blocks interaction. SSR-safe: ifDefined keeps absent
    // attributes out of the attribute position (no bare `nothing`), and the
    // spinner is always present (CSS hides it) so @lit-labs/ssr never sees a
    // conditional child template.
    const inactive = this.disabled || this.disabledByForm || this.loading;
    // Keep the caption in the native button's name even when icon mode
    // clips it out of the layout. No slot inspection or competing name source.
    return html`
      <button
        data-lab-optical
        type=${this.htmlType}
        @click=${this.armFormAction}
        ?disabled=${inactive}
        aria-label=${ifDefined(this.ariaLabel ?? undefined)}
        aria-busy=${ifDefined(this.loading ? 'true' : undefined)}
        aria-disabled=${ifDefined(this.disabled ? 'true' : undefined)}
      >
        <span class="spinner icon-spinner" aria-hidden="true"></span>
        <slot name="icon" aria-hidden="true"></slot>
        <span class="label">
          <span class="main"><slot></slot><span class="spinner" aria-hidden="true"></span></span>
          <slot name="description"></slot>
        </span>
        <slot name="icon-end" aria-hidden="true"></slot>
      </button>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'lab-button': LabButton;
  }
}

// The explicit dependency call keeps the private helper in the bundle without
// a separate side-effect import or a public entry. Both registrations are
// idempotent, so repeated client / SSR imports are safe.
registerButtonIcon();
if (typeof customElements !== 'undefined' && !customElements.get('lab-button')) {
  customElements.define('lab-button', LabButton);
}
