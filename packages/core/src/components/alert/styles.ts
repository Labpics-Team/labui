import { alertProfile as p } from '@labpics/ui-tokens';
const rem = (value: number) => `${value / 16}rem`;
const glyph = (source: typeof p.icon) =>
  `url("data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${source.viewBox} ${source.viewBox}"><path fill-rule="evenodd" transform="translate(${source.x} ${source.y})" d="${source.data}"/></svg>`,
  )}")`;

export const alertCss = [
  `
[data-lab-alert] { --_alert-stroke: ${rem(p.strokeWidth)}; display: flex; flex-direction: column; min-inline-size: 0; max-inline-size: 100%; color: var(--lab-${p.roles.label}); font-family: var(--lab-font-family); }
[data-lab-alert][hidden] { display: none; }
.lab-alert-surface {
  box-sizing: border-box; position: relative; isolation: isolate;
  display: flex; align-items: flex-start; gap: ${rem(p.closeGap)};
  padding: ${rem(p.padding)}; border-radius: ${rem(p.radius)};
  --lab-surface-stroke-width: var(--_alert-stroke); --lab-surface-stroke-color: var(--lab-${p.roles.border});
}
.lab-alert-body { display: flex; align-items: flex-start; gap: ${rem(p.gap)}; min-inline-size: 0; flex: 1; }
.lab-alert-icon { display: inline-flex; align-items: center; justify-content: center; flex: none; inline-size: ${rem(p.iconSize)}; block-size: ${rem(p.iconSize)}; color: inherit; }
.lab-alert-icon > *, .lab-alert-icon::slotted(*) { inline-size: 100%; block-size: 100%; }
[data-lab-alert][data-tone="danger"] .lab-alert-icon { color: var(--lab-${p.roles.danger}); }
.lab-alert-default-icon { display: block; inline-size: 100%; block-size: 100%; background: currentColor; mask: ${glyph(p.icon)} center / contain no-repeat; }
.lab-alert-text { min-inline-size: 0; flex: 1; overflow-wrap: anywhere; }
.lab-alert-title, .lab-alert-description { margin: 0; }
.lab-alert-title { font-size: ${rem(p.title.fontSize)}; line-height: ${p.title.lineHeight / p.title.fontSize}; font-weight: ${p.title.fontWeight}; letter-spacing: ${rem(p.title.letterSpacing)}; }
.lab-alert-description { font-size: ${rem(p.description.fontSize)}; line-height: ${p.description.lineHeight / p.description.fontSize}; font-weight: ${p.description.fontWeight}; letter-spacing: ${rem(p.description.letterSpacing)}; color: var(--lab-${p.roles.description}); }
.lab-alert-dismiss { box-sizing: border-box; display: inline-flex; position: relative; align-items: center; justify-content: center; flex: none; inline-size: ${rem(p.iconSize)}; block-size: ${rem(p.iconSize)}; padding: 0; border: 0; border-radius: var(--lab-radius-sm); background: transparent; color: var(--lab-${p.roles.description}); cursor: pointer; }
.lab-alert-dismiss::before { content: ""; inline-size: 100%; block-size: 100%; background: currentColor; mask: ${glyph(p.close)} center / contain no-repeat; }
.lab-alert-dismiss::after { content: ""; position: absolute; inset: -.5rem; }
.lab-alert-dismiss:hover { color: var(--lab-${p.roles.label}); }
.lab-alert-dismiss:focus-visible { outline: var(--lab-focus-ring-width) solid var(--lab-border-focus); outline-offset: var(--lab-focus-ring-offset); }
.lab-alert-stack { box-sizing: border-box; block-size: ${rem(p.stackHeight)}; margin-inline: ${rem(p.stackInset)}; border-radius: 0 0 ${rem(p.radius)} ${rem(p.radius)}; border: var(--_alert-stroke) solid var(--lab-${p.roles.border}); border-block-start: 0; background: var(--lab-bg-primary); }
.lab-alert-stack + .lab-alert-stack { margin-inline: ${rem(2 * p.stackInset)}; }
`,
  `
@media (forced-colors: active) {
 .lab-alert-surface, .lab-alert-stack { border: var(--_alert-stroke) solid CanvasText; }
 .lab-alert-default-icon, .lab-alert-dismiss::before { forced-color-adjust: none; background: CanvasText; }
}
`,
].join('');
