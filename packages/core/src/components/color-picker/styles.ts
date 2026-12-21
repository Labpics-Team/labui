import { colorPickerProfile as p } from '@labpics/ui-tokens';
const rem = (px: number) => `${px / 16}rem`;
const glyph = (svg: string) => `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
export const colorPickerCss = [
  `
[data-lab-color-picker] { margin: 0; border: 0; min-inline-size: 0; position: relative; isolation: isolate; box-sizing: border-box; display: grid; grid-template-columns: minmax(0, 1fr); container-type: inline-size; gap: ${rem(p.gap)}; inline-size: ${rem(p.width)}; max-inline-size: 100%; padding: ${rem(p.padding)}; border-radius: ${rem(p.radius)}; color: var(--lab-${p.roles.label}); font-family: var(--lab-font-family); font-size: ${rem(p.fontSize)}; line-height: ${p.lineHeight / p.fontSize}; font-weight: ${p.fontWeight}; }
.lab-color-surface { position: absolute; inset: 0; border-radius: inherit; pointer-events: none; }
.lab-color-surface ~ * { position: relative; }
.lab-color-header { display: grid; grid-template-columns: ${rem(p.icon)} 1fr ${rem(p.icon)}; align-items: center; gap: ${rem(p.gap)}; min-block-size: ${rem(p.header)}; }
.lab-color-title { margin: 0; text-align: center; font: inherit; }
.lab-color-icon { display: flex; align-items: center; justify-content: center; inline-size: ${rem(p.icon)}; block-size: ${rem(p.icon)}; border: 0; border-radius: ${rem(p.areaRadius)}; background: transparent; color: var(--lab-${p.roles.secondary}); padding: 0; cursor: pointer; }
.lab-color-icon::before { content: ''; inline-size: 100%; block-size: 100%; background: currentColor; mask: var(--_color-icon) center / contain no-repeat; }
.lab-color-eye { --_color-icon: ${glyph(p.glyphs.eyedrop.svg)}; color: var(--lab-${p.roles.action}); }
.lab-color-close { --_color-icon: ${glyph(p.glyphs.close.svg)}; }
.lab-color-icon:disabled { color: var(--lab-label-tertiary); cursor: default; }
.lab-color-area { position: relative; aspect-ratio: 1; border-radius: ${rem(p.areaRadius)}; outline: ${rem(p.stroke)} solid var(--lab-${p.roles.border}); outline-offset: -${rem(p.stroke)}; touch-action: none; forced-color-adjust: none; }
.lab-color-area-bg { position: absolute !important; inset: 0; border-radius: inherit; }
.lab-color-thumb { box-sizing: border-box; position: absolute; inline-size: ${rem(p.thumb)}; block-size: ${rem(p.thumb)}; border: ${rem(p.thumbStroke)} solid var(--lab-${p.roles.thumb}); border-radius: 50%; outline: ${rem(p.stroke)} solid var(--lab-${p.roles.border}); transform: translate(-50%, -50%); touch-action: none; forced-color-adjust: none; }
.lab-color-grid { margin: 0; padding: 0; border: 0; min-inline-size: 0; display: grid; grid-template-columns: repeat(${p.columns}, minmax(0, 1fr)); border-radius: ${rem(p.areaRadius)}; overflow: clip; }
.lab-color-swatch { position: relative; aspect-ratio: 1; padding: 0; border: 0; background: var(--_color-swatch); cursor: pointer; forced-color-adjust: none; }
.lab-color-swatch[aria-pressed="true"] { border: ${rem(p.thumbStroke)} solid var(--lab-${p.roles.thumb}); border-radius: ${rem(p.areaRadius)}; outline: ${rem(p.stroke)} solid var(--lab-${p.roles.border}); outline-offset: -${rem(p.stroke)}; }
.lab-color-sliders { display: grid; gap: ${rem(p.gap)}; }
.lab-color-slider { display: grid; gap: ${rem(p.labelGap)}; }
.lab-color-slider-label { font-size: ${rem(p.labelFontSize)}; line-height: ${p.labelLineHeight / p.labelFontSize}; }
.lab-color-slider-row { display: grid; grid-template-columns: minmax(0, 1fr) ${rem(p.valueWidth)}; gap: ${rem(p.sliderGap)}; align-items: center; }
.lab-color-range { appearance: none; box-sizing: border-box; margin: 0; inline-size: 100%; min-inline-size: 0; block-size: ${rem(p.track)}; border: ${rem(p.stroke)} solid var(--lab-${p.roles.border}); border-radius: 9999px; background: var(--_color-gradient); cursor: pointer; touch-action: pan-y; forced-color-adjust: none; }
.lab-color-range::-webkit-slider-thumb { appearance: none; box-sizing: border-box; inline-size: ${rem(p.thumb)}; block-size: ${rem(p.thumb)}; border: ${rem(p.thumbStroke)} solid var(--lab-${p.roles.thumb}); border-radius: 50%; background: var(--_color-value); outline: ${rem(p.stroke)} solid var(--lab-${p.roles.border}); }
.lab-color-range::-moz-range-thumb { box-sizing: border-box; inline-size: ${rem(p.thumb)}; block-size: ${rem(p.thumb)}; border: ${rem(p.thumbStroke)} solid var(--lab-${p.roles.thumb}); border-radius: 50%; background: var(--_color-value); outline: ${rem(p.stroke)} solid var(--lab-${p.roles.border}); }
.lab-color-range:disabled { cursor: default; }
.lab-color-field,.lab-color-model { box-sizing: border-box; inline-size: 100%; min-inline-size: 0; block-size: ${rem(p.track)}; border: 0; border-radius: ${rem(p.valueRadius)}; padding-inline: ${rem(p.fieldGap)}; background: var(--lab-${p.roles.field}); color: inherit; font: inherit; text-align: center; }
.lab-color-fields { display: flex; flex-wrap: wrap; align-items: center; gap: ${rem(p.fieldGap)}; border-block-start: ${rem(p.stroke)} solid var(--lab-${p.roles.border}); padding-block-start: ${rem(p.gap)}; }
.lab-color-model { flex: 0 0 ${rem(p.modelWidth)}; text-align: start; }
.lab-color-fields .lab-color-field { block-size: ${rem(p.fieldHeight)}; border-radius: ${rem(p.fieldRadius)}; }
.lab-color-fields label { box-sizing: border-box; display: grid; flex: 1; grid-template-rows: 1fr 2fr; min-inline-size: min-content; block-size: ${rem(p.fieldHeight)}; padding-block: .25rem; text-align: center; font-size: .625rem; line-height: 1.2; border-radius: ${rem(p.fieldRadius)}; background: var(--lab-${p.roles.field}); }
.lab-color-fields label .lab-color-field { block-size: 100%; padding: 0; font-size: ${rem(p.fontSize)}; background: transparent; }
.lab-color-css { flex: 1 1 min(100%, 8rem); }
.lab-color-css[data-exact-css] { text-align: left; }
@container (inline-size < ${rem(p.area)}) {
  .lab-color-fields:has(label) { display: grid; grid-template-columns: 1fr 1fr; }
}
.lab-color-planes { display: grid; gap: ${rem(p.graphGap)}; aspect-ratio: 1; }
.lab-color-plane { position: relative; min-block-size: 0; border-radius: ${rem(p.areaRadius)}; background: var(--lab-bg-static-light); outline: ${rem(p.stroke)} solid var(--lab-${p.roles.border}); outline-offset: -${rem(p.stroke)}; touch-action: none; }
.lab-color-plane canvas { display: block; position: absolute; inline-size: 100%; block-size: 100%; border-radius: inherit; }
.lab-color-gamuts { display: grid; gap: ${rem(p.gap)}; border-block-start: ${rem(p.stroke)} solid var(--lab-${p.roles.border}); padding-block-start: ${rem(p.gap)}; }
.lab-color-message { margin: 0; font-size: ${rem(p.labelFontSize)}; color: var(--lab-${p.roles.secondary}); }
.lab-color-error { color: var(--lab-label-danger); }
.lab-color-validation { position: absolute; inline-size: 1px; block-size: 1px; overflow: hidden; clip-path: inset(50%); }
[data-lab-color-picker] :is(button,input,select,[role="slider"]):focus-visible { outline: var(--lab-focus-ring-width) solid var(--lab-${p.roles.focus}); outline-offset: var(--lab-focus-ring-offset); }
.lab-color-field[aria-invalid="true"] { outline: var(--lab-stroke-input) solid var(--lab-border-danger); }
`,
  `
@media (forced-colors: active) { [data-lab-color-picker] { outline: 1px solid CanvasText; background: Canvas; } .lab-color-field,.lab-color-model { border: 1px solid ButtonText; } }
`,
].join('');
