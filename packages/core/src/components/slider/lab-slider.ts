import { sliderProfile } from '@labpics/ui-tokens';
/** Author Slider family. Zag owns values, bounds, keyboard, ARIA and native forms. */
import * as sliderMachine from '@zag-js/slider';
import { normalizeProps } from '@zag-js/vanilla';
import { type PropertyValues, type TemplateResult, css, html, nothing, svg, unsafeCSS } from 'lit';
import { styleMap } from 'lit/directives/style-map.js';
import { rendererOwnedForm } from '../../behaviors/native-form.js';
import type { MachineModule, SchemaOf } from '../../behaviors/types.js';
import { LabFormElement } from '../../lit/lab-form-element.js';
import type { ZagController } from '../../lit/zag-controller.js';
import {
  type FieldA11yInput,
  fieldControlAria,
  fieldErrorIsActive,
  fieldPartIds,
} from '../field/field-a11y.js';
import {
  type LabSliderOrientation,
  type LabSliderSize,
  type LabSliderVariant,
  circularSliderArc,
  circularSliderPoint,
  sliderPercent,
  sliderThumbStyle,
} from './contract.js';
import { bindSliderPointer } from './runtime.js';
import { sliderCss } from './styles.js';

export type { LabSliderSize, LabSliderOrientation, LabSliderVariant } from './contract.js';

type SliderSchema = SchemaOf<sliderMachine.Service>;
type SliderApi = sliderMachine.Api;

/**
 * The `@zag-js/slider` package seen through the renderer-agnostic seam — the SAME
 * `MachineModule` shape the Lit base binds for every machine-driven component, no
 * casts. The namespace already matches `MachineModule` structurally.
 */
const sliderModule: MachineModule<SliderSchema, SliderApi> = rendererOwnedForm(sliderMachine);

/** Per-instance machine id source — keeps the root/thumb/label ids deterministic
 * and the derived helper/error ids collision-free. */
let sliderSeq = 0;

export class LabSlider extends LabFormElement {
  static override properties = {
    size: { reflect: true },
    variant: { reflect: true },
    dir: { reflect: true },
    orientation: { reflect: true },
    /** Visible group label text. Rendered as the machine's label part (the thumbs'
     * accessible name) and carries the field's required mark. */
    label: {},
    /** When set, the label is clipped (kept in the a11y tree, visually hidden). */
    labelHidden: { type: Boolean, attribute: 'label-hidden', reflect: true },
    /** Helper / description text shown below the control and linked via describedby. */
    helper: {},
    /** Error message; announced (role="alert") and linked only when `invalid`. */
    error: {},
    /**
     * Controlled value(s). A custom element can't carry an array in a plain
     * attribute, so this is primarily a JS PROPERTY; a JSON / comma string attribute
     * (`value="40"` or `value="20,80"`) is parsed for pure-HTML/SSR use.
     */
    value: {
      attribute: 'value',
      converter: {
        fromAttribute: (raw: string | null): number[] | null =>
          raw === null ? null : parseValues(raw),
      },
    },
    /** Uncontrolled initial value(s) — read once by the machine at init. */
    defaultValue: {
      attribute: 'default-value',
      converter: { fromAttribute: (raw: string | null): number[] => parseValues(raw) },
    },
    /** Minimum value. */
    min: { type: Number },
    /** Maximum value. */
    max: { type: Number },
    /** Step the drag and Arrow keys move by. */
    step: { type: Number },
    /** Show value markers along the track. */
    marks: {
      attribute: 'marks',
      converter: { fromAttribute: (raw: string | null): number[] => parseValues(raw) },
    },
    /** Show the live value text above the control. */
    showValue: { type: Boolean, attribute: 'show-value', reflect: true },
    /** Non-editable: reads its value but cannot be changed. */
    readonly: { type: Boolean, reflect: true },
    /** Non-interactive and dimmed. */
    disabled: { type: Boolean, reflect: true },
    /** Invalid — drives aria-invalid / aria-errormessage and the danger styling. */
    invalid: { type: Boolean, reflect: true },
    /** Native form field name for the hidden input(s). */
    name: { reflect: true },
  };

  declare size: LabSliderSize;
  declare variant: LabSliderVariant;
  declare orientation: LabSliderOrientation;
  declare label: string;
  declare labelHidden: boolean;
  declare helper: string;
  declare error: string;
  declare value: number[] | null;
  declare defaultValue: number[];
  declare min: number;
  declare max: number;
  declare step: number;
  declare marks: number[];
  declare showValue: boolean;
  declare readonly: boolean;
  declare disabled: boolean;
  declare invalid: boolean;
  declare name: string;

  private readonly machineCtl: ZagController<SliderSchema, SliderApi>;
  /** Stable machine id — the root/thumb/label ids and the derived helper/error ids
   * all key off this, so nothing collides across instances. */
  private fieldId = `lab-slider-${++sliderSeq}`;

  private initialValue?: number[];
  private pointerControl?: HTMLElement;
  private unbindPointer?: () => void;
  private resumeValue?: number[];

  constructor() {
    super();
    this.size = 'm';
    this.variant = 'linear';
    this.orientation = 'horizontal';
    this.label = '';
    this.labelHidden = false;
    this.helper = '';
    this.error = '';
    this.value = null;
    this.defaultValue = [50];
    this.min = 0;
    this.max = 100;
    this.step = 1;
    this.marks = [];
    this.showValue = false;
    this.readonly = false;
    this.disabled = false;
    this.invalid = false;
    this.name = '';
    // Wire the Zag slider behavior. `value` is passed only when the consumer set the
    // non-null value (controlled); otherwise the machine owns it from `defaultValue`
    // (uncontrolled) — the same honest two-mode contract as the other controls. The
    // machine owns the slider role, value ARIA, keyboard, drag, collision and the
    // hidden inputs; the element only paints.
    this.machineCtl = this.runMachine(sliderModule, () => ({
      id: this.fieldId,
      ids: { label: fieldPartIds(this.fieldId).label },
      value: this.value ?? undefined,
      defaultValue: this.resumeValue ?? this.defaultValue,
      min: this.min,
      max: this.max,
      step: this.step,
      orientation: this.orientation,
      dir: this.dir === 'rtl' ? 'rtl' : 'ltr',
      // Centre the thumb on the value point (our CSS translates -50%): the standard
      // slider look, and — unlike the "contain" default — it does NOT hide the thumb
      // behind a thumb-size measurement, which is brittle inside a shadow root. The
      // `.control` reserves half-a-thumb of padding so a centred thumb never clips.
      thumbAlignment: 'center',
      disabled: this.disabled || this.disabledByForm,
      readOnly: this.readonly,
      invalid: this.invalid,
      name: this.name || undefined,
      onValueChange: (details: sliderMachine.ValueChangeDetails) => {
        if (this.restoringForm) return;
        // A consumer may submit the form synchronously in this event.
        if (this.value === null) this.syncFormValue(details.value);
        this.requestUpdate();
        this.dispatchEvent(
          new CustomEvent<sliderMachine.ValueChangeDetails>('value-change', {
            detail: details,
            bubbles: true,
            composed: true,
          }),
        );
      },
      onValueChangeEnd: (details: sliderMachine.ValueChangeDetails) => {
        if (this.restoringForm) return;
        this.dispatchEvent(
          new CustomEvent<sliderMachine.ValueChangeDetails>('value-change-end', {
            detail: details,
            bubbles: true,
            composed: true,
          }),
        );
      },
    }));
  }

  override connectedCallback(): void {
    this.initialValue ??= [...this.defaultValue];
    const existing = this.shadowRoot?.querySelector<HTMLElement>('[data-lab-field-id]');
    if (!this.hasUpdated && existing?.dataset.labFieldId)
      this.fieldId = existing.dataset.labFieldId;
    super.connectedCallback();
  }

  override disconnectedCallback(): void {
    this.unbindPointer?.();
    this.unbindPointer = undefined;
    this.pointerControl = undefined;
    if (this.value === null) this.resumeValue = [...this.machineCtl.api.value];
    super.disconnectedCallback();
  }

  protected restoreFormState(state: string | undefined): void {
    if (this.value === null)
      this.machineCtl.api.setValue(
        state === undefined ? (this.initialValue ?? [50]) : parseValues(state),
      );
  }

  /** Accepted state; value is the optional controlled input. */
  get currentValue(): number[] {
    if (!this.isConnected) return this.value ?? this.resumeValue ?? this.defaultValue;
    try {
      return this.machineCtl.api.value;
    } catch {
      return this.value ?? this.defaultValue;
    }
  }

  static override styles = [css`:host { display: block; }`, unsafeCSS(sliderCss)];

  /** The semantic inputs the shared a11y helper resolves the helper/error contract
   * from. The base id is the machine id, so the derived helper/error ids sit in the
   * same namespace as the machine's root/thumb/label ids without colliding. */
  private a11yInput(): FieldA11yInput {
    return {
      id: this.fieldId,
      invalid: this.invalid,
      // A slider has no native `required` (no empty state), so required is never set;
      // kept false so the field helper never emits aria-required on a group.
      required: false,
      hasHelper: this.helper.length > 0,
      hasError: this.error.length > 0,
    };
  }

  /** The declared value(s) the machine will start from — SSR-shell substitute for
   * `api.value` (Lit SSR runs render() before hostConnected starts the machine,
   * so the api getter throws there; the client upgrade re-renders live). */
  private declaredValue(): number[] {
    return this.value ?? this.resumeValue ?? this.defaultValue;
  }

  /** The number of thumbs the machine is driving this render — one per value entry. */
  private thumbCount(): number {
    try {
      const count = this.machineCtl.api.value.length;
      return count;
    } catch {
      const count = this.declaredValue().length;
      return count;
    }
  }

  /** The live value readout text — the machine's current value(s) joined for display.
   * The Zag `getValueTextProps()` carries only the id + data-attrs, so the renderer
   * must write the text; this mirrors the React twin's `api.value.join(' – ')` exactly
   * so the visible readout is identical across renderers (ADR-0001 parity). */
  private valueText(): string {
    try {
      return this.machineCtl.api.value.join(' – ');
    } catch {
      return this.declaredValue().join(' – ');
    }
  }

  override updated(_changed: PropertyValues): void {
    // Spread the machine's connect props onto the real shadow nodes: group-level
    // (root, label, valueText, control, track, range, marker group) and the per-thumb
    // getters keyed by data-index. We do NOT clearSpreads() between renders — the
    // thumb getters set/clear data-focus/data-dragging as the active thumb changes,
    // and spreadProps' per-node diff removes attributes that drop out; clearing it
    // each render would leave a stale data-focus on the previously-active thumb (the
    // select/tabs canon).
    const api = this.machineCtl.api;
    const root = this.renderRoot;

    const rootEl = root.querySelector<HTMLElement>('.field');
    if (rootEl) this.machineCtl.spread(rootEl, api.getRootProps());

    const labelEl = root.querySelector<HTMLElement>('.label');
    if (labelEl) this.machineCtl.spread(labelEl, api.getLabelProps());

    // getValueTextProps() carries only the id + data-attrs (no text). The visible
    // value text is written reactively in render() via valueText(), mirroring the React
    // twin — here we only spread the machine's id/data-attrs onto the same span.
    const valueTextEl = root.querySelector<HTMLElement>('.value-text');
    if (valueTextEl) this.machineCtl.spread(valueTextEl, api.getValueTextProps());

    const controlEl = root.querySelector<HTMLElement>('.control');
    if (controlEl) {
      this.machineCtl.spread(controlEl, api.getControlProps());
      if (controlEl !== this.pointerControl) {
        this.unbindPointer?.();
        this.pointerControl = controlEl;
        this.unbindPointer = bindSliderPointer(controlEl, () => ({
          api: this.machineCtl.api,
          variant: this.variant,
          orientation: this.orientation,
          size: this.size,
          interactive: !this.disabled && !this.disabledByForm && !this.readonly,
          onEnd: () =>
            this.dispatchEvent(
              new CustomEvent<sliderMachine.ValueChangeDetails>('value-change-end', {
                detail: { value: [...this.machineCtl.api.value] },
                bubbles: true,
                composed: true,
              }),
            ),
        }));
      }
    }

    const trackEl = root.querySelector<HTMLElement>('.track');
    if (trackEl) this.machineCtl.spread(trackEl, api.getTrackProps());

    const rangeEl = root.querySelector<HTMLElement>('.range');
    if (rangeEl) this.machineCtl.spread(rangeEl, api.getRangeProps());

    // The FIELD a11y contract — the description (helper) / errormessage wiring. The
    // machine's getThumbProps() emits the thumb's slider role + value ARIA +
    // aria-labelledby (its NAME), but NOT aria-describedby/aria-errormessage. So the
    // field's description must be applied to the THUMB itself — the focusable
    // role="slider" element a reader actually lands on — exactly as the sibling
    // number-input spreads field ARIA onto its focusable <input>. On the inert group
    // <label> it would never be announced (the label never receives focus).
    const fieldAria = fieldControlAria(this.a11yInput());

    // Per-thumb getters, keyed by the STABLE thumb index — never a positional DOM
    // query. Each thumb carries data-index; the machine keys its getters by index and
    // the id it puts on the thumb is what aria-labelledby/roving target. A hidden
    // input rides inside each thumb for form submission.
    const thumbs = root.querySelectorAll<HTMLElement>('.thumb');
    for (const thumbEl of thumbs) {
      const index = Number(thumbEl.dataset.index);
      if (Number.isNaN(index)) continue;
      const props = api.getThumbProps({ index });
      this.machineCtl.spread(thumbEl, {
        ...props,
        ...normalizeProps.element({
          style: sliderThumbStyle(
            api.getThumbPercent(index),
            this.variant,
            this.orientation,
            this.size,
          ),
        }),
        'aria-readonly': this.readonly ? 'true' : undefined,
      });
      // Apply the field description AFTER the machine spread (so it cannot be clobbered):
      // every focusable thumb announces the helper/error wherever roving focus lands.
      setOrRemove(thumbEl, 'aria-describedby', fieldAria['aria-describedby']);
      setOrRemove(thumbEl, 'aria-errormessage', fieldAria['aria-errormessage']);
      const hiddenInput = thumbEl.querySelector<HTMLInputElement>('input');
      if (hiddenInput) {
        this.machineCtl.spread(hiddenInput, {
          ...api.getHiddenInputProps({ index }),
          disabled: this.disabled || this.disabledByForm,
        });
        hiddenInput.value = String(api.value[index] ?? '');
      }
    }

    // Markers, keyed by their value (the machine keys getMarkerProps by value).
    const markerGroup = root.querySelector<HTMLElement>('.marker-group');
    if (markerGroup) this.machineCtl.spread(markerGroup, api.getMarkerGroupProps());
    const markerEls = root.querySelectorAll<HTMLElement>('.marker');
    for (const markerEl of markerEls) {
      const value = Number(markerEl.dataset.value);
      if (Number.isNaN(value)) continue;
      const props = api.getMarkerProps({ value });
      const point = circularSliderPoint(sliderPercent(value, this.min, this.max));
      this.machineCtl.spread(
        markerEl,
        this.variant === 'circular'
          ? {
              ...props,
              ...normalizeProps.element({
                style: {
                  position: 'absolute',
                  left: `${(point.x / sliderProfile.circular.diameter) * 100}%`,
                  top: `${(point.y / sliderProfile.circular.diameter) * 100}%`,
                  transform: 'translate(-50%, -50%)',
                },
              }),
            }
          : props,
      );
    }
    this.syncFormValue(api.value);
    const anchor = root.querySelector<HTMLElement>('.thumb');
    this.internals?.setValidity(
      this.invalid ? { customError: true } : {},
      this.invalid ? this.error || 'Invalid value.' : '',
      anchor ?? undefined,
    );
  }

  private syncFormValue(values: number[]): void {
    const data = new FormData();
    this.renderRoot.querySelectorAll<HTMLInputElement>('.thumb input').forEach((input, index) => {
      if (input.name && !input.disabled) data.append(input.name, String(values[index] ?? ''));
    });
    this.internals?.setFormValue(
      this.disabled || this.disabledByForm ? null : data,
      JSON.stringify(values),
    );
  }

  override render(): TemplateResult {
    const ids = fieldPartIds(this.fieldId);
    const showError = fieldErrorIsActive(this.a11yInput());
    const thumbIndices = Array.from({ length: this.thumbCount() }, (_unused, i) => i);
    // Structure only; behaviour (slider role, value ARIA, keyboard, drag, positioning,
    // form value) is spread in updated() from the machine. The group label / helper /
    // error association is the shared field-a11y contract. SSR emits this real markup
    // so first paint is meaningful before any JS upgrades the element.
    const arc = circularSliderArc(this.currentValue, this.min, this.max);
    const circle = sliderProfile.circular;
    return html`
      <div class="field lab-slider" part="field" data-lab-field-id=${this.fieldId}
        data-variant=${this.variant} data-size=${this.size} data-orientation=${this.orientation}
        ?data-multiple=${this.currentValue.length > 1} ?data-label-hidden=${this.labelHidden}
        ?data-disabled=${this.disabled || this.disabledByForm} ?data-readonly=${this.readonly} ?data-invalid=${this.invalid}
        style=${styleMap({ '--slider-range-start': `${arc.start * 100}%`, '--slider-range-end': `${(1 - arc.end) * 100}%` })}>
        <div class="label-row lab-slider-label-row">
          <label id=${ids.label} class="label lab-slider-label" part="label">${this.label}</label>
          ${
            this.showValue
              ? html`<span class="value-text lab-slider-value-text" part="value-text">${this.valueText()}</span>`
              : nothing
          }
        </div>
        <div class="control lab-slider-control" part="control">
          <div class="track lab-slider-track" part="track">
            ${
              this.variant === 'circular'
                ? html`
              <svg class="lab-slider-ring" viewBox=${`0 0 ${circle.diameter} ${circle.diameter}`} aria-hidden="true">
                ${svg`<circle class="lab-slider-ring-track" cx=${circle.diameter / 2} cy=${circle.diameter / 2} r=${(circle.diameter - circle.track) / 2} />
                <circle class="lab-slider-ring-range" cx=${circle.diameter / 2} cy=${circle.diameter / 2} r=${(circle.diameter - circle.track) / 2}
                  stroke-dasharray=${`${arc.length} ${arc.circumference}`} stroke-dashoffset=${-arc.start * arc.circumference} />`}
              </svg>
              ${this.currentValue.length === 1 ? html`<span class="lab-slider-origin" aria-hidden="true"></span>` : nothing}
            `
                : nothing
            }
            ${this.variant === 'large' ? html`<span class="lab-slider-track-label" aria-hidden="true">${this.label}</span>` : nothing}
            <div class="range lab-slider-range" part="range">
              ${this.variant === 'large' ? html`<span class="lab-slider-track-label" aria-hidden="true">${this.label}</span>` : nothing}
            </div>
            ${
              (this.marks ?? []).length
                ? html`<div class="marker-group lab-slider-marker-group" part="marker-group">
                    ${(this.marks ?? []).map(
                      (markValue) =>
                        html`<span class="marker lab-slider-marker" part="marker" data-value="${markValue}"></span>`,
                    )}
                  </div>`
                : nothing
            }
            ${thumbIndices.map(
              (index) => html`
                <div class="thumb lab-slider-thumb" part="thumb" data-index="${index}" ?data-at-min=${(this.currentValue[index] ?? this.min) <= this.min} role="slider"
                  style=${styleMap(sliderThumbStyle(sliderPercent(this.currentValue[index] ?? this.min, this.min, this.max), this.variant, this.orientation, this.size))}
                  aria-labelledby=${ids.label} aria-valuenow=${this.currentValue[index] ?? this.min}
                  aria-valuemin=${this.min} aria-valuemax=${this.max} aria-orientation=${this.orientation}
                  aria-disabled=${this.disabled || this.disabledByForm ? 'true' : nothing}
                  aria-readonly=${this.readonly ? 'true' : nothing} tabindex=${this.disabled || this.disabledByForm ? -1 : 0}>
                  <input hidden .value=${String(this.currentValue[index] ?? this.min)}
                    name=${this.name ? `${this.name}${this.currentValue.length > 1 ? '[]' : ''}` : nothing}
                    ?disabled=${this.disabled || this.disabledByForm} />
                </div>
              `,
            )}
          </div>
        </div>
        ${
          this.helper
            ? html`<span id=${ids.helper} class="helper lab-slider-helper" part="helper">${this.helper}</span>`
            : nothing
        }
        ${
          showError
            ? html`<span id=${ids.error} class="error lab-slider-error" part="error" role="alert">${this.error}</span>`
            : nothing
        }
      </div>
    `;
  }
}

/** Parse the `value` / `default-value` / `marks` attribute into a number[]. Accepts
 * JSON (`[20,80]`) or a comma/space list (`20,80`); a single number is one entry;
 * malformed or empty input is an empty list. */
function parseValues(raw: string | null): number[] {
  if (raw === null) return [];
  const trimmed = raw.trim();
  if (trimmed === '') return [];
  try {
    const parsed: unknown = JSON.parse(trimmed);
    if (Array.isArray(parsed)) {
      return parsed.filter((v): v is number => typeof v === 'number' && !Number.isNaN(v));
    }
    if (typeof parsed === 'number' && !Number.isNaN(parsed)) return [parsed];
  } catch {
    // Not JSON — fall through to the comma/space list parse.
  }
  return trimmed
    .split(/[\s,]+/)
    .map((part) => Number(part))
    .filter((value) => !Number.isNaN(value));
}

/** Set an attribute when the value is defined, otherwise remove it. */
function setOrRemove(el: Element, name: string, value: string | undefined): void {
  if (value === undefined) el.removeAttribute(name);
  else el.setAttribute(name, value);
}

declare global {
  interface HTMLElementTagNameMap {
    'lab-slider': LabSlider;
  }
}

// Idempotent registration — safe across Lit SSR and client module instances.
if (typeof customElements !== 'undefined' && !customElements.get('lab-slider')) {
  customElements.define('lab-slider', LabSlider);
}
