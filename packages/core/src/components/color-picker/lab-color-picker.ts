import { mountMaterialRuntime } from '@labpics/ui-materials';
import { materialCss } from '@labpics/ui-materials/css';
import { colorPickerProfile } from '@labpics/ui-tokens';
import * as colorPicker from '@zag-js/color-picker';
import { VanillaMachine, normalizeProps } from '@zag-js/vanilla';
import {
  type PropertyValues,
  type TemplateResult,
  css,
  html,
  isServer,
  nothing,
  unsafeCSS,
} from 'lit';
import { live } from 'lit/directives/live.js';
import { rendererOwnedForm } from '../../behaviors/native-form.js';
import type { SchemaOf } from '../../behaviors/types.js';
import { LabFormElement } from '../../lit/lab-form-element.js';
import type { ZagController } from '../../lit/zag-controller.js';
import '../segmented-control/index.js';
import '../switch/index.js';
import {
  type ColorState,
  type LabColorChangeDetails,
  type LabColorFormat,
  type LabColorPickerMessages,
  type LabColorView,
  clamp,
  colorAlphaChange,
  colorAlphaGradient,
  colorChannelChange,
  colorChannelGradient,
  colorChannels,
  colorEditorChange,
  colorEditorText,
  colorFormats,
  colorFromChannels,
  colorHex,
  colorInGamut,
  colorNumber,
  colorPickerMessages,
  colorViews,
  defaultColor,
  defaultColorState,
  readColor,
  requireColor,
} from './contract.js';
import {
  colorPlaneKey,
  colorPlanePointer,
  paintColorPlane,
  pickScreenColor,
  releaseColorFeedbackAfterFormAction,
  supportsColorEyeDropper,
} from './runtime.js';
import { colorPickerCss } from './styles.js';

const module = rendererOwnedForm(colorPicker);
type Schema = SchemaOf<colorPicker.Service>;
export class LabColorPicker extends LabFormElement {
  static override properties = {
    value: {},
    defaultValue: { attribute: 'default-value' },
    format: {},
    defaultFormat: { attribute: 'default-format' },
    view: {},
    defaultView: { attribute: 'default-view' },
    label: {},
    locale: {},
    messages: { type: Object },
    name: { reflect: true },
    disabled: { type: Boolean, reflect: true },
    readonly: { type: Boolean, reflect: true },
    required: { type: Boolean, reflect: true },
    invalid: { type: Boolean, reflect: true },
    dismissible: { type: Boolean },
    localValue: { state: true },
    localFormat: { state: true },
    localView: { state: true },
    showP3: { state: true },
    showRec2020: { state: true },
    eyeAvailable: { state: true },
    error: { state: true },
    notice: { state: true },
    cssDraft: { state: true },
    heldGamut: { state: true },
  };
  declare value: string | null;
  declare defaultValue: string;
  declare format: LabColorFormat | null;
  declare defaultFormat: LabColorFormat;
  declare view: LabColorView | null;
  declare defaultView: LabColorView;
  declare label: string;
  declare locale: string;
  declare messages: Partial<LabColorPickerMessages>;
  declare name: string;
  declare disabled: boolean;
  declare readonly: boolean;
  declare required: boolean;
  declare invalid: boolean;
  declare dismissible: boolean;
  private declare localValue: string | undefined;
  private declare localFormat: LabColorFormat | undefined;
  private declare localView: LabColorView | undefined;
  private declare showP3: boolean;
  private declare showRec2020: boolean;
  private declare eyeAvailable: boolean;
  private declare error: string;
  private declare notice: string;
  private declare cssDraft: string | undefined;
  private declare heldGamut: boolean;
  private cancelGamutHold?: () => void;
  private initialValue?: string;
  private parsedSource?: string;
  private parsed?: ColorState | null;
  private disposeMaterial?: () => void;
  private eyeRequest?: AbortController;
  private readonly controller: ZagController<Schema, colorPicker.Api>;
  constructor() {
    super();
    this.value = null;
    this.defaultValue = defaultColor;
    this.format = null;
    this.defaultFormat = 'hsb';
    this.view = null;
    this.defaultView = 'spectrum';
    this.label = '';
    this.locale = 'en-US';
    this.messages = {};
    this.name = '';
    this.disabled = false;
    this.readonly = false;
    this.required = false;
    this.invalid = false;
    this.dismissible = false;
    this.showP3 = false;
    this.showRec2020 = false;
    this.eyeAvailable = false;
    this.error = '';
    this.notice = '';
    this.heldGamut = false;
    this.controller = this.runMachine(module, () => this.machineProps());
  }
  static override styles = [
    css`:host { display: block; max-inline-size: 100%; }`,
    unsafeCSS(materialCss),
    unsafeCSS(colorPickerCss),
  ];
  get currentValue(): string {
    return this.value ?? this.localValue ?? this.initialValue ?? this.defaultValue;
  }
  private get currentFormat(): LabColorFormat {
    const value = this.format ?? this.localFormat ?? this.defaultFormat;
    return colorFormats.includes(value) ? value : 'hsb';
  }
  private get currentView(): LabColorView {
    const value = this.view ?? this.localView ?? this.defaultView;
    return colorViews.includes(value) ? value : 'spectrum';
  }
  private get text() {
    return colorPickerMessages(this.locale, this.messages);
  }
  private get effectiveDisabled() {
    return this.disabled || this.disabledByForm;
  }
  private get state(): ColorState {
    if (this.parsedSource !== this.currentValue) {
      this.parsedSource = this.currentValue;
      this.parsed = readColor(this.currentValue);
    }
    return this.parsed ?? defaultColorState;
  }
  private machineProps(): colorPicker.Props {
    const state = this.state;
    const hsl = this.currentFormat === 'hsl';
    const channels = hsl ? state.hsl : state.hsb;
    const color = colorPicker
      .parse(defaultColor)
      .toFormat(hsl ? 'hsla' : 'hsba')
      .withChannelValue('hue', clamp(channels[0], 0, 360))
      .withChannelValue('saturation', clamp(channels[1], 0, 100))
      .withChannelValue(hsl ? 'lightness' : 'brightness', clamp(channels[2], 0, 100))
      .withChannelValue('alpha', state.alpha);
    return {
      id: 'lab-color',
      inline: true,
      disabled: this.effectiveDisabled,
      readOnly: this.readonly,
      format: hsl ? 'hsla' : 'hsba',
      value: color,
      onValueChange: (detail) => {
        const next = detail.value.toFormat(hsl ? 'hsla' : 'hsba');
        this.change(
          colorFromChannels(
            hsl ? 'hsl' : 'hsb',
            [
              next.getChannelValue('hue'),
              next.getChannelValue('saturation'),
              next.getChannelValue(hsl ? 'lightness' : 'brightness'),
            ],
            next.getChannelValue('alpha'),
          ),
        );
      },
    };
  }
  private get api(): colorPicker.Api {
    return isServer || !this.isConnected
      ? colorPicker.connect(
          new VanillaMachine(module.machine, () => this.machineProps()).service,
          normalizeProps,
        )
      : this.controller.api;
  }
  protected override willUpdate(changed: PropertyValues): void {
    this.initialValue ??= this.defaultValue;
    if (changed.has('value') || changed.has('format') || changed.has('localFormat')) {
      this.cssDraft = undefined;
      this.error = '';
    }
  }
  protected override restoreFormState(state: string | undefined): void {
    if (this.value === null) this.localValue = state ?? this.initialValue ?? this.defaultValue;
    this.error = '';
    this.cssDraft = undefined;
    this.releaseGamutHold();
    this.requestUpdate();
  }
  override connectedCallback(): void {
    super.connectedCallback();
    this.eyeAvailable = supportsColorEyeDropper(this);
  }
  override disconnectedCallback(): void {
    this.releaseGamutHold();
    this.disposeMaterial?.();
    this.disposeMaterial = undefined;
    this.eyeRequest?.abort();
    super.disconnectedCallback();
  }
  private change(value: string | undefined): void {
    if (value === undefined || this.effectiveDisabled || this.readonly) return;
    const parsed = readColor(value);
    if (!parsed) {
      this.error = this.text.invalid;
      return;
    }
    this.error = '';
    this.notice = '';
    this.cssDraft = undefined;
    if (this.value === null) this.localValue = parsed.css;
    if (!this.restoringForm)
      this.dispatchEvent(
        new CustomEvent<LabColorChangeDetails>('value-change', {
          detail: { value: parsed.css },
          bubbles: true,
          composed: true,
        }),
      );
    this.requestUpdate();
  }
  private releaseGamutHold = (): void => {
    this.cancelGamutHold?.();
    this.cancelGamutHold = undefined;
    this.heldGamut = false;
  };
  private commitCss(state: ColorState, draft: string, original: string): void {
    if (this.effectiveDisabled || this.readonly) return;
    if (draft === original) {
      this.cssDraft = undefined;
      this.error = '';
      return;
    }
    const form = this.form;
    if (this.value !== null && form) {
      const proposed = readColor(draft);
      if (proposed && colorInGamut(state) !== colorInGamut(proposed)) {
        this.cancelGamutHold?.();
        this.heldGamut = true;
        this.cancelGamutHold = releaseColorFeedbackAfterFormAction(form, this.releaseGamutHold);
      }
    }
    this.change(colorEditorChange(state, draft));
  }
  private chooseView(event: CustomEvent<{ value: string }>): void {
    event.stopPropagation();
    if (this.view === null) this.localView = event.detail.value as LabColorView;
    this.dispatchEvent(
      new CustomEvent('view-change', {
        detail: { view: event.detail.value },
        bubbles: true,
        composed: true,
      }),
    );
  }
  private chooseFormat(event: Event): void {
    const format = (event.target as HTMLSelectElement).value as LabColorFormat;
    if (this.format === null) this.localFormat = format;
    this.dispatchEvent(
      new CustomEvent('format-change', { detail: { format }, bubbles: true, composed: true }),
    );
    this.requestUpdate();
  }
  private async eyedrop(): Promise<void> {
    this.eyeRequest?.abort();
    this.eyeRequest = new AbortController();
    try {
      this.change(await pickScreenColor(this, this.eyeRequest.signal));
    } catch {
      this.notice = this.text.eyedropUnavailable;
    }
  }
  private slider(
    key: keyof LabColorPickerMessages,
    value: number,
    max: number,
    step: number,
    gradient: string,
    change: (value: number) => void,
  ): TemplateResult {
    const label = this.text[key];
    const blocked = this.effectiveDisabled || this.readonly;
    return html`<div class="lab-color-slider"><span class="lab-color-slider-label">${label}</span><div class="lab-color-slider-row">
      <input class="lab-color-range" type="range" aria-label=${label} min="0" max=${max} step=${step} .value=${live(String(clamp(value, 0, max)))}
        style=${`--_color-gradient:${gradient};--_color-value:${this.state.css}`} ?disabled=${blocked} @input=${(event: Event) => change(Number((event.target as HTMLInputElement).value))}>
      <input class="lab-color-field" type="number" aria-label=${`${label} ${this.currentFormat.toUpperCase()}`} min="0" max=${max} step=${step}
        .value=${live(colorNumber(value))} ?disabled=${this.effectiveDisabled} ?readonly=${this.readonly}
        @change=${(event: Event) => {
          const input = event.target as HTMLInputElement;
          if (input.value && input.validity.valid) change(input.valueAsNumber);
          else {
            input.value = colorNumber(value);
          }
        }}>
    </div></div>`;
  }
  private plane(plane: 'lightness' | 'hue'): TemplateResult {
    const state = this.state;
    const max = plane === 'lightness' ? 100 : 360;
    const x = state.lch[plane === 'lightness' ? 0 : 2];
    const label = `${this.text[plane]} / ${this.text.chroma}`;
    const pointer = (event: PointerEvent) => {
      if (!this.effectiveDisabled && !this.readonly)
        this.change(colorPlanePointer(event, this.state, plane));
    };
    return html`<div class="lab-color-plane" @pointerdown=${pointer} @pointermove=${pointer}>
      <canvas data-plane=${plane} aria-hidden="true"></canvas>
      <div class="lab-color-thumb" role="slider" tabindex=${this.effectiveDisabled ? -1 : 0} aria-label=${label} aria-roledescription="2d slider"
        aria-valuemin="0" aria-valuemax=${max} aria-valuenow=${x} aria-valuetext=${`${this.text[plane]} ${colorNumber(x)}, ${this.text.chroma} ${colorNumber(state.lch[1])}`}
        aria-disabled=${this.effectiveDisabled ? 'true' : nothing} aria-readonly=${this.readonly ? 'true' : nothing}
        style=${`left:${clamp(x / max) * 100}%;top:${(1 - clamp(state.lch[1] / 150)) * 100}%;background:${state.css}`}
        @keydown=${(event: KeyboardEvent) => {
          if (!this.effectiveDisabled && !this.readonly)
            this.change(colorPlaneKey(event, this.state, plane));
        }}></div>
    </div>`;
  }
  override render(): TemplateResult {
    const state = this.state;
    const text = this.text;
    const format = this.currentFormat;
    const view = this.currentView;
    const blocked = this.effectiveDisabled || this.readonly;
    const cssValue =
      format === 'hex' || format === 'lch'
        ? this.parsed
          ? colorEditorText(this.parsed, format)
          : this.currentValue
        : undefined;
    // The correction settles its feedback while the user types. Leaving the
    // field commits the color without moving the next action under the pointer.
    const preview =
      !blocked && this.cssDraft !== undefined && this.cssDraft !== cssValue
        ? readColor(this.cssDraft)
        : null;
    const error =
      preview || (this.cssDraft !== undefined && this.cssDraft === cssValue) ? '' : this.error;
    const feedbackColor = this.value === null ? (preview ?? state) : state;
    const gamutWarning = !colorInGamut(feedbackColor);
    const reserveGamut =
      this.heldGamut || (this.value !== null && preview && !colorInGamut(preview));
    const channels = colorChannels(state, format);
    const spectrumChannels = colorChannels(state, 'hsb');
    return html`<section data-lab-color-picker role="group" aria-label=${this.label || text.title}>
      <span class="lab-color-surface lab-material lab-material--elevated" aria-hidden="true"></span>
      <header class="lab-color-header"><button class="lab-color-icon lab-color-eye" type="button" aria-label=${text.eyedrop} title=${this.eyeAvailable ? text.eyedrop : text.eyedropUnavailable}
        ?disabled=${blocked || !this.eyeAvailable} @click=${() => this.eyedrop()}></button><h3 class="lab-color-title">${this.label || text.title}</h3>
        ${this.dismissible ? html`<button class="lab-color-icon lab-color-close" type="button" aria-label=${text.close} @click=${() => this.dispatchEvent(new CustomEvent('close', { bubbles: true, composed: true }))}></button>` : html`<span></span>`}</header>
      <lab-segmented-control .value=${view} .items=${colorViews.map((value) => ({ value, label: text[value] }))} .disabled=${this.effectiveDisabled} .label=${text.title} @value-change=${this.chooseView}></lab-segmented-control>
      ${
        view === 'grid'
          ? html`<div class="lab-color-grid" role="group" aria-label=${text.grid}>${colorPickerProfile.palette.map(
              (value) => html`<button type="button" class="lab-color-swatch"
        style=${`--_color-swatch:${value}`} aria-label=${value} aria-pressed=${colorHex(state, false).toLowerCase() === value} ?disabled=${blocked} @click=${() => this.change(colorAlphaChange(requireColor(value), state.alpha))}></button>`,
            )}</div>`
          : nothing
      }
      ${
        view === 'spectrum'
          ? format === 'lch'
            ? html`<div class="lab-color-planes">${this.plane('lightness')}${this.plane('hue')}</div>`
            : html`<div class="lab-color-area">
        <div class="lab-color-area-bg"></div><div class="lab-color-thumb" role="slider" tabindex=${this.effectiveDisabled ? -1 : 0}
          aria-label=${`${text.saturation} / ${format === 'hsl' ? text.lightness : text.brightness}`} aria-valuemin="0" aria-valuemax="100" aria-valuenow=${state.hsb[1]}
          aria-valuetext=${`${colorNumber(state.hsb[1])}, ${colorNumber(state.hsb[2])}`}></div></div>`
          : nothing
      }
      <div class="lab-color-sliders">${
        view === 'sliders'
          ? channels.map((channel) =>
              this.slider(
                channel.key,
                channel.value,
                channel.max,
                channel.step,
                colorChannelGradient(state, format, channel.index),
                (value) => this.change(colorChannelChange(state, format, channel.index, value)),
              ),
            )
          : view === 'spectrum'
            ? this.slider(
                'hue',
                format === 'lch' ? state.lch[2] : state.hsb[0],
                360,
                1,
                colorChannelGradient(
                  state,
                  format === 'lch' ? 'lch' : 'hsb',
                  format === 'lch' ? 2 : 0,
                ),
                (value) =>
                  this.change(
                    colorChannelChange(
                      state,
                      format === 'lch' ? 'lch' : 'hsb',
                      format === 'lch' ? 2 : spectrumChannels[0].index,
                      value,
                    ),
                  ),
              )
            : nothing
      }
        ${this.slider('alpha', state.alpha * 100, 100, 1, colorAlphaGradient(state), (value) => this.change(colorAlphaChange(state, value / 100)))}
      </div>
      <div class="lab-color-fields"><select class="lab-color-model" aria-label=${text.model} .value=${live(format)} ?disabled=${this.effectiveDisabled} @change=${this.chooseFormat}>
        ${colorFormats.map((value) => html`<option value=${value} ?selected=${value === format}>${value.toUpperCase()}</option>`)}</select>
        ${
          format === 'hex' || format === 'lch'
            ? html`<input class="lab-color-field lab-color-css" aria-label=${format.toUpperCase()} .value=${live(this.cssDraft ?? cssValue ?? '')}
          ?disabled=${this.effectiveDisabled} ?readonly=${this.readonly} aria-invalid=${error ? 'true' : nothing} aria-describedby=${error ? 'color-error' : nothing}
          @input=${(event: Event) => {
            this.cssDraft = (event.target as HTMLInputElement).value;
          }}
          @change=${(event: Event) => this.commitCss(state, (event.target as HTMLInputElement).value, cssValue ?? '')}>`
            : channels.map(
                (channel) => html`<label>${text[channel.key]}
          <input class="lab-color-field" type="number" min="0" max=${channel.max} step=${channel.step} .value=${live(colorNumber(channel.value))} ?disabled=${this.effectiveDisabled} ?readonly=${this.readonly}
            @change=${(event: Event) => {
              const input = event.target as HTMLInputElement;
              if (input.value && input.validity.valid)
                this.change(colorChannelChange(state, format, channel.index, input.valueAsNumber));
              else input.value = colorNumber(channel.value);
            }}></label>`,
              )
        }</div>
      ${
        format === 'lch'
          ? html`<div class="lab-color-gamuts"><lab-switch .checked=${this.showP3} .controlled=${true} .disabled=${this.effectiveDisabled} @checked-change=${(
              event: CustomEvent<{ checked: boolean }>,
            ) => {
              event.stopPropagation();
              this.showP3 = event.detail.checked;
            }}>${text.p3}</lab-switch>
        <lab-switch .checked=${this.showRec2020} .controlled=${true} .disabled=${this.effectiveDisabled} @checked-change=${(
          event: CustomEvent<{ checked: boolean }>,
        ) => {
          event.stopPropagation();
          this.showRec2020 = event.detail.checked;
        }}>${text.rec2020}</lab-switch></div>`
          : nothing
      }
      ${
        gamutWarning || reserveGamut
          ? html`<p class="lab-color-message" role="status"
        aria-hidden=${gamutWarning ? nothing : 'true'} style=${gamutWarning ? nothing : 'visibility:hidden'}>${text.outsideSrgb}</p>`
          : nothing
      }
      ${!preview && this.notice ? html`<p class="lab-color-message" role="status">${this.notice}</p>` : nothing}
      ${error || this.invalid || (this.currentValue && !readColor(this.currentValue)) ? html`<p id="color-error" class="lab-color-message lab-color-error" role="alert">${error || text.invalid}</p>` : nothing}
    </section>`;
  }
  override updated(): void {
    const api = this.api;
    const area = this.renderRoot.querySelector<HTMLElement>('.lab-color-area');
    if (area) {
      this.controller.spread(area, api.getAreaProps());
      const background = area.querySelector('.lab-color-area-bg');
      const thumb = area.querySelector('.lab-color-thumb');
      if (background) this.controller.spread(background, api.getAreaBackgroundProps());
      if (thumb)
        this.controller.spread(thumb, {
          ...api.getAreaThumbProps(),
          'aria-readonly': this.readonly || undefined,
        });
    }
    const surface = this.renderRoot.querySelector<HTMLElement>('.lab-color-surface');
    if (surface) this.disposeMaterial ??= mountMaterialRuntime(surface);
    for (const canvas of this.renderRoot.querySelectorAll<HTMLCanvasElement>('canvas[data-plane]'))
      paintColorPlane(
        canvas,
        this.state,
        canvas.dataset.plane as 'lightness' | 'hue',
        this.showP3,
        this.showRec2020,
      );
    const valid = readColor(this.currentValue);
    this.internals?.setFormValue(
      this.effectiveDisabled || !valid || !this.name ? null : valid.css,
      this.currentValue,
    );
    const error =
      this.invalid || this.error || (this.currentValue && !valid) || (this.required && !valid)
        ? this.error || this.text.invalid
        : '';
    this.internals?.setValidity(
      !this.effectiveDisabled && !this.readonly && error ? { customError: true } : {},
      error,
      this.renderRoot.querySelector<HTMLElement>('.lab-color-fields .lab-color-field') ?? undefined,
    );
  }
}
declare global {
  interface HTMLElementTagNameMap {
    'lab-color-picker': LabColorPicker;
  }
}
if (!customElements.get('lab-color-picker'))
  customElements.define('lab-color-picker', LabColorPicker);
