import { sliderProfile as p } from '@labpics/ui-tokens';
const rem = (value: number) => `${value / 16}rem`;
const role = (name: string) => `var(--lab-${name})`;
const largeFill = `linear-gradient(180deg, color-mix(in srgb, ${role(p.large.roles.highlight)} ${p.large.highlight * 100}%, transparent), transparent), var(--_slider-active)`;

const structuralCss = `
.lab-slider-control { isolation: isolate; }
.lab-slider-control .lab-slider-thumb:focus-visible { z-index: 2; }
`;

export const sliderCss = [
  `${structuralCss}
.lab-slider { --_slider-density: 1; --_slider-x: -50%; --_slider-active: ${role(p.roles.active)}; --_slider-track: ${role(p.roles.track)}; --_slider-thumb-fill: ${role(p.roles.thumb)};
  --_slider-thumb: calc(${rem(p.thumb)} * var(--_slider-density)); --_slider-rail: calc(${rem(p.track)} * var(--_slider-density));
  display: flex; flex-direction: column; gap: .25rem; min-inline-size: 0; font: inherit; }
.lab-slider[data-size="s"] { --_slider-density: .75; }
.lab-slider[data-size="l"] { --_slider-density: 1.25; }
.lab-slider[dir="rtl"] { --_slider-x: 50%; }
.lab-slider[data-invalid] { --_slider-active: ${role(p.roles.danger)}; }
.lab-slider[data-disabled] { --_slider-active: ${role(p.roles.disabledThumb)}; --_slider-track: ${role(p.roles.disabled)}; }
.lab-slider-label-row { display: flex; align-items: baseline; justify-content: space-between; gap: .5rem; }
.lab-slider-label, .lab-slider-value-text { font: 500 .875rem/1.25rem var(--lab-font-family); color: var(--lab-label-primary); }
.lab-slider-value-text { font-variant-numeric: tabular-nums; }
.lab-slider[data-label-hidden] .lab-slider-label { position:absolute; inline-size:1px; block-size:1px; padding:0; margin:-1px; overflow:hidden; clip-path:inset(50%); white-space:nowrap; }
.lab-slider-label-row:not(:has(.lab-slider-value-text)):has(.lab-slider-label:only-child) { min-block-size: 0; }
.lab-slider[data-label-hidden] .lab-slider-label-row:not(:has(.lab-slider-value-text)) { display: contents; }
.lab-slider-control { position:relative; display:flex; align-items:center; min-block-size:3rem; touch-action:none; user-select:none; }
.lab-slider-track { position:relative; flex:1 1 auto; inline-size:100%; block-size:var(--_slider-rail); border-radius:${rem(p.radius)}; background:var(--_slider-track); }
.lab-slider-range { position:absolute; inset-block:0; border-radius:inherit; background:var(--_slider-active); min-inline-size:var(--_slider-thumb); }
.lab-slider[data-multiple] .lab-slider-range { min-inline-size:0; }
.lab-slider-thumb, .lab-slider-origin { box-sizing:border-box; position:absolute; inline-size:var(--_slider-thumb); block-size:var(--_slider-thumb); border-radius:50%; border:calc(${rem(p.thumbStroke)} * var(--_slider-density)) solid var(--_slider-active); background:var(--_slider-thumb-fill); cursor:grab; isolation:isolate; }
.lab-slider-thumb::after { content:''; position:absolute; inset:-.75rem; }
.lab-slider-thumb:focus-visible { outline:var(--lab-focus-ring-width) solid var(--lab-border-focus); outline-offset:var(--lab-focus-ring-offset); }
.lab-slider[data-disabled] .lab-slider-thumb { cursor:default; }
.lab-slider-control[data-pointer-active], .lab-slider-control[data-pointer-active] .lab-slider-thumb { cursor:grabbing; }
.lab-slider-marker-group { position:absolute; inset:0; pointer-events:none; }
/* Zag supplies the percentages; Linear marks use the same inset rail as the thumb. */
.lab-slider[data-variant="linear"] .lab-slider-marker-group { position:absolute !important; inset-inline:calc(var(--_slider-thumb) / 2); }
.lab-slider[data-variant="linear"][data-orientation="vertical"] .lab-slider-marker-group { inset-inline:0; inset-block:calc(var(--_slider-thumb) / 2); }
.lab-slider-marker { position:absolute; inline-size:.125rem; block-size:.125rem; border-radius:50%; background:var(--lab-label-tertiary); top:50%; }
.lab-slider-helper, .lab-slider-error { font:400 .75rem/1rem var(--lab-font-family); color:var(--lab-label-secondary); }
.lab-slider-error { color:var(--lab-label-danger); }
.lab-slider[data-orientation="vertical"]:not([data-variant="circular"]) .lab-slider-control { inline-size:3rem; block-size:15rem; }
.lab-slider[data-orientation="vertical"]:not([data-variant="circular"]) .lab-slider-track { flex:none; inline-size:var(--_slider-rail); block-size:100%; margin-inline:auto; }
.lab-slider[data-orientation="vertical"] .lab-slider-range { inset-inline:0; min-inline-size:0; min-block-size:var(--_slider-thumb); }
.lab-slider[data-orientation="vertical"][data-multiple] .lab-slider-range { min-block-size:0; }
.lab-slider[data-orientation="vertical"] .lab-slider-marker { top:auto; left:50%; }
.lab-slider[data-variant="circular"] { --_slider-density:1; --_slider-thumb:${rem(p.circular.thumb)}; }
.lab-slider[data-variant="circular"] .lab-slider-control { display:block; flex:none; inline-size:${rem(p.circular.diameter)}; block-size:${rem(p.circular.diameter)}; margin:${rem((p.circular.thumb - p.circular.track) / 2)}; }
.lab-slider[data-variant="circular"] .lab-slider-track { inline-size:100%; block-size:100%; background:none; border-radius:50%; }
.lab-slider-ring { position:absolute; inset:0; overflow:visible; inline-size:100%; block-size:100%; fill:none; stroke-width:${p.circular.track}; pointer-events:none; }
.lab-slider-ring-track { stroke:var(--_slider-track); }
.lab-slider-ring-range { stroke:var(--_slider-active); transform:rotate(-90deg); transform-origin:center; }
.lab-slider[data-variant="circular"] .lab-slider-range { display:none; }
.lab-slider-origin { left:50%; top:${rem(p.circular.track / 2)}; transform:translate(-50%,-50%); cursor:inherit; pointer-events:none; }
.lab-slider[data-variant="large"] { --_slider-density:1; --_slider-track:${role(p.large.roles.track)}; }
.lab-slider[data-variant="large"][data-disabled] { --_slider-track:${role(p.roles.disabled)}; }
.lab-slider[data-variant="large"] .lab-slider-control { min-block-size:${rem(p.large.height)}; }
.lab-slider[data-variant="large"] .lab-slider-track { block-size:${rem(p.large.height)}; border-radius:${rem(p.large.radius)}; overflow:hidden; }
.lab-slider[data-variant="large"] .lab-slider-range { inset:0 !important; border-radius:0; min-inline-size:0; min-block-size:0; clip-path:inset(0 var(--slider-range-end) 0 var(--slider-range-start)); background:${largeFill}; }
.lab-slider[data-variant="large"][dir="rtl"] .lab-slider-range { clip-path:inset(0 var(--slider-range-start) 0 var(--slider-range-end)); }
.lab-slider-track-label { position:absolute; inset-inline:${rem(p.large.paddingStart)} ${rem(p.large.paddingEnd)}; top:50%; transform:translateY(-50%); font:${p.large.text.fontWeight} ${rem(p.large.text.fontSize)}/${rem(p.large.text.lineHeight)} var(--lab-font-family); letter-spacing:${rem(p.large.text.letterSpacing)}; color:${role(p.large.roles.label)}; pointer-events:none; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
.lab-slider-range .lab-slider-track-label { color:${role(p.large.roles.activeLabel)}; }
.lab-slider[data-label-hidden] .lab-slider-track-label { display:none; }
.lab-slider[data-variant="large"] .lab-slider-thumb { inline-size:${rem(p.large.indicatorWidth)}; block-size:${rem(p.large.indicatorHeight)}; background:none; border:0; }
.lab-slider[data-variant="large"] .lab-slider-thumb::after { inset:0; border-radius:inherit; background:${role(p.large.roles.activeLabel)}; }
.lab-slider[data-variant="large"] .lab-slider-thumb[data-at-min]::after { background:var(--_slider-active); }
.lab-slider[data-variant="large"] .lab-slider-thumb::before { content:''; position:absolute; inline-size:${rem(p.large.maskWidth)}; block-size:${rem(p.large.height)}; inset-inline-start:${rem(-(p.large.maskWidth - p.large.indicatorWidth) / 2)}; top:${rem(-(p.large.height - p.large.indicatorHeight) / 2)}; background:${largeFill}; filter:blur(${rem(p.large.maskBlur)}); }
.lab-slider[data-variant="large"] .lab-slider-thumb[data-at-min]::before { display:none; }
.lab-slider[data-variant="large"][data-orientation="vertical"] .lab-slider-control { inline-size:${rem(p.large.height)}; }
.lab-slider[data-variant="large"][data-orientation="vertical"] .lab-slider-track { inline-size:${rem(p.large.height)}; }
.lab-slider[data-variant="large"][data-orientation="vertical"] .lab-slider-range { clip-path:inset(var(--slider-range-end) 0 var(--slider-range-start) 0); }
.lab-slider[data-variant="large"][data-orientation="vertical"] .lab-slider-track-label { writing-mode:vertical-rl; transform:rotate(180deg); inset-block:${rem(p.large.paddingEnd)} ${rem(p.large.paddingStart)}; inset-inline:0; inline-size:100%; display:flex; align-items:center; }
.lab-slider[data-variant="large"][data-orientation="vertical"] .lab-slider-thumb { inline-size:${rem(p.large.indicatorHeight)}; block-size:${rem(p.large.indicatorWidth)}; }
.lab-slider[data-variant="large"][data-orientation="vertical"] .lab-slider-thumb::before { inline-size:${rem(p.large.height)}; block-size:${rem(p.large.maskWidth)}; inset-inline-start:${rem(-(p.large.height - p.large.indicatorHeight) / 2)}; top:${rem(-(p.large.maskWidth - p.large.indicatorWidth) / 2)}; }
`,
  `
@media (forced-colors: active) { .lab-slider { --_slider-active:Highlight; --_slider-track:GrayText; --_slider-thumb-fill:Canvas; } .lab-slider-track-label { color:CanvasText; } }
`,
].join('');
