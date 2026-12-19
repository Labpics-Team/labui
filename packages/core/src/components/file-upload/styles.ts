import { fileUploadProfile as p } from '@labpics/ui-tokens';
const rem = (px: number) => `${px / 16}rem`;
const forcedColors =
  '@media (forced-colors: active) { .lab-file-zone { outline-color: CanvasText; } .lab-file-drop-border { color: Highlight; } .lab-file-art { display: none; } }';
export const fileUploadCss = `
[data-lab-file-upload] { display: grid; gap: var(--lab-space-card-gap); color: var(--lab-${p.roles.label}); font-family: var(--lab-font-family); min-inline-size: 0; }
.lab-file-group { margin: 0; padding: 0; border: 0; min-inline-size: 0; }
.lab-file-zone { box-sizing: border-box; margin: 0; border: 0; min-inline-size: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: ${rem(p.zone.gap)}; min-block-size: ${rem(p.zone.minHeight)}; padding: ${rem(p.zone.paddingY)} min(${rem(p.zone.paddingX)}, 8%); outline: ${rem(p.stroke)} solid var(--lab-${p.roles.border}); outline-offset: -${rem(p.stroke)}; border-radius: ${rem(p.zone.radius)}; background: var(--lab-${p.roles.surface}); text-align: center; }
.lab-file-label { margin: 0; max-inline-size: 100%; overflow-wrap: anywhere; font-size: ${rem(p.zone.title.fontSize)}; line-height: ${rem(p.zone.title.lineHeight)}; font-weight: ${p.zone.title.fontWeight}; letter-spacing: ${rem(p.zone.title.letterSpacing)}; }
.lab-file-or { margin: 0; color: var(--lab-${p.roles.secondary}); font-size: ${rem(p.zone.caption.fontSize)}; line-height: ${rem(p.zone.caption.lineHeight)}; font-weight: ${p.zone.caption.fontWeight}; }
.lab-file-selected { display: flex; flex-direction: column; align-items: center; gap: ${rem(p.zone.gap)}; min-inline-size: 0; max-inline-size: 100%; margin: 0; padding: 0; border: 0; background: transparent; color: inherit; font: inherit; cursor: pointer; }
.lab-file-selected:disabled,.lab-file-compact:disabled { cursor: default; }
.lab-file-art { display: block; inline-size: ${rem(p.illustration.width)}; max-inline-size: 100%; block-size: auto; aspect-ratio: ${p.illustration.width} / ${p.illustration.height}; overflow: visible; }
.lab-file-list:empty,.lab-file-errors:empty { display: none; }
.lab-file-art-state { display: none; }
.lab-file-art-state[data-art-state="rest"] { display: inline; }
.lab-file-zone:not([aria-disabled="true"]):not([data-has-files]):not([data-dragging]):hover .lab-file-art-state { display: none; }
.lab-file-zone:not([aria-disabled="true"]):not([data-has-files]):not([data-dragging]):hover .lab-file-art-state[data-art-state="hover"] { display: inline; }
.lab-file-zone[data-has-files] .lab-file-art-state { display: none; }
.lab-file-zone[data-has-files] .lab-file-art-state[data-art-state="active"] { display: inline; }
.lab-file-zone { position: relative; }
.lab-file-drop-border { display: none; position: absolute; inset: 0; inline-size: 100%; block-size: 100%; pointer-events: none; color: var(--lab-${p.roles.dragBorder}); }
.lab-file-drop-border rect { x: ${rem(p.dragStroke / 2)}; y: ${rem(p.dragStroke / 2)}; width: calc(100% - ${rem(p.dragStroke)}); height: calc(100% - ${rem(p.dragStroke)}); rx: ${rem(p.zone.radius)}; fill: none; stroke: currentColor; stroke-width: ${rem(p.dragStroke)}; stroke-dasharray: ${rem(p.dragDot)} ${rem(p.zone.dragDash)}; stroke-linecap: round; }
.lab-file-zone[data-dragging] { outline: none; background: repeating-linear-gradient(135deg,transparent 0 ${rem(p.zone.stripePitch - p.stroke)},var(--lab-${p.roles.border}) ${rem(p.zone.stripePitch - p.stroke)} ${rem(p.zone.stripePitch)}); }
.lab-file-zone[data-dragging] .lab-file-drop-border { display: block; }
[data-lab-file-upload][data-variant="input"] .lab-file-drop-border rect { rx: var(--_lab-file-radius); stroke-dasharray: ${rem(p.dragDot)} ${rem(p.input.dragDash)}; }
.lab-file-zone[data-dragging] .lab-file-art { inline-size: ${rem(p.illustration.dragWidth)}; }
.lab-file-zone[data-dragging] .lab-file-art-state { display: none; }
.lab-file-zone[data-dragging] .lab-file-art-state[data-art-state="drag"] { display: inline; }
.lab-file-zone[data-dragging] :is(.lab-file-or,.lab-file-browse) { display: none; }
.lab-file-zone[data-invalid] { outline-color: var(--lab-${p.roles.error}); }
.lab-file-zone[data-disabled] { color: var(--lab-${p.roles.disabled}); }
.lab-file-zone[data-disabled] .lab-file-art { display: none; }
.lab-file-zone[data-disabled] .lab-file-or { color: inherit; }
[data-lab-file-upload][data-variant="input"] .lab-file-zone { display: block; min-block-size: 0; padding: 0; background: transparent; border-radius: var(--_lab-file-radius); }
.lab-file-compact { box-sizing: border-box; display: flex; justify-content: center; align-items: center; gap: ${rem(p.input.gap)}; inline-size: 100%; min-inline-size: 0; min-block-size: var(--_lab-file-height); border: 0; border-radius: inherit; padding: var(--_lab-file-padding-y) ${rem(p.input.paddingX)}; background: transparent; color: inherit; font-family: inherit; font-size: ${rem(p.input.text.fontSize)}; line-height: ${rem(p.input.text.lineHeight)}; font-weight: ${p.input.text.fontWeight}; letter-spacing: ${rem(p.input.text.letterSpacing)}; cursor: pointer; }
.lab-file-zone:not([data-dragging]) .lab-file-compact:not(:disabled):hover { background: var(--lab-${p.roles.hover}); }
.lab-file-choice { flex: 0 0 auto; }
.lab-file-summary { min-inline-size: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--lab-${p.roles.secondary}); }
.lab-file-zone[data-has-files] .lab-file-summary { color: inherit; }
.lab-file-zone[data-disabled] .lab-file-summary { color: inherit; }
.lab-file-icon { flex: 0 0 auto; inline-size: ${rem(p.input.icon)}; block-size: ${rem(p.input.icon)}; color: var(--lab-${p.roles.secondary}); }
.lab-file-zone[data-disabled] .lab-file-icon { color: inherit; }
[data-lab-file-upload][data-variant="input"] .lab-file-zone[data-dragging] { background: color-mix(in srgb, var(--lab-${p.roles.drag}) ${p.dragOpacity * 100}%, transparent); }
.lab-file-rejection { display: block; }
.lab-file-description { margin: 0; color: var(--lab-label-secondary); font-size: var(--lab-font-size-card-description); line-height: var(--lab-line-height-card-description); }
.lab-file-size,.lab-file-empty { margin: 0; color: var(--lab-label-secondary); font-size: var(--lab-font-size-card-caption); line-height: var(--lab-line-height-card-caption); }
.lab-file-list { display: grid; gap: var(--lab-space-card-gap); list-style: none; padding: 0; margin: 0; }
.lab-file-item { display: flex; align-items: center; gap: var(--lab-space-card-gap); border: var(--lab-stroke-card) solid var(--lab-border-base); border-radius: var(--lab-radius-input-m); padding: var(--lab-space-sm); }
.lab-file-info { flex: 1; min-inline-size: 0; display: grid; gap: var(--lab-space-card-text-gap); }
.lab-file-name { overflow-wrap: anywhere; font-size: var(--lab-font-size-card-description); line-height: var(--lab-line-height-card-description); }
.lab-file-errors { margin: 0; padding: 0; list-style: none; color: var(--lab-label-primary); font-size: var(--lab-font-size-card-description); line-height: var(--lab-line-height-card-description); }
.lab-file-input,.lab-file-a11y { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
:is(.lab-file-compact,.lab-file-selected,[data-file-focus-fallback]):focus-visible { outline: var(--lab-focus-ring-width) solid var(--lab-border-focus); outline-offset: var(--lab-focus-ring-offset); }
[data-lab-file-upload][data-disabled] { color: var(--lab-label-tertiary); }
${Object.entries(p.sizes)
  .map(
    ([size, m]) =>
      `[data-lab-file-upload][data-size="${size}"] { --_lab-file-height: ${rem(m.height)}; --_lab-file-padding-y: ${rem(m.paddingY)}; --_lab-file-radius: ${rem(m.radius)}; }`,
  )
  .join('\n')}
${forcedColors}
`;
