import { dragButtonProfile as p } from '@labpics/ui-tokens';
const rem = (v: number) => `${v / 16}rem`;
const icon = `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${p.chevron.viewBox} ${p.chevron.viewBox}"><path transform="translate(${p.chevron.x} ${p.chevron.y})" d="${p.chevron.data}"/></svg>`)}")`;
export const dragButtonCss = [
  `
[data-lab-drag-button] { display: block; min-inline-size: ${rem(p.height)}; font-family: var(--lab-font-family); }
.lab-drag-track { box-sizing: border-box; position: relative; block-size: ${rem(p.height)}; padding: ${rem(p.padding)}; border-radius: ${rem(p.radius)}; background: var(--lab-${p.roles.track}); }
.lab-drag-label { position: absolute; inset: 0 ${rem(p.handle + p.padding * 2)}; display: flex; align-items: center; justify-content: center; pointer-events: none; color: var(--lab-${p.roles.label}); font-size: ${rem(p.label.fontSize)}; line-height: ${p.label.lineHeight / p.label.fontSize}; font-weight: ${p.label.fontWeight}; letter-spacing: ${rem(p.label.letterSpacing)}; opacity: calc(1 - var(--_lab-drag-progress, 0)); }
.lab-drag-label > span { overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
.lab-drag-handle { position: relative; display: block; inline-size: ${rem(p.handle)}; block-size: ${rem(p.handle)}; transform: translateX(var(--_lab-drag-offset, 0px)); touch-action: pan-y; user-select: none; }
.lab-drag-handle > * { inline-size: 100%; }
[data-lab-drag-button]:not([data-state="idle"]) .lab-drag-handle { inline-size: 100%; transform: none; }
[data-lab-drag-button]:not([data-state="idle"]) .lab-drag-label { display: none; }
.lab-drag-chevron { pointer-events: none; display: inline-block; inline-size: ${rem(p.chevron.viewBox)}; block-size: ${rem(p.chevron.viewBox)}; background: currentColor; mask: ${icon} center / contain no-repeat; }
[data-lab-drag-button]:dir(rtl) .lab-drag-chevron { transform: scaleX(-1); }
.lab-drag-status { position: absolute; inline-size: 1px; block-size: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
`,
  `
@media (forced-colors: active) { .lab-drag-track { outline: 1px solid CanvasText; } .lab-drag-chevron { forced-color-adjust: none; background: ButtonText; } }
`,
].join('');
