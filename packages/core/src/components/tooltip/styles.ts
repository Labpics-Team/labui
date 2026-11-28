import { tooltipProfile as p } from '@labpics/ui-tokens';
const rem = (value: number) => `${value / 16}rem`;
const tailMask = (path: typeof p.tail.chevron) =>
  `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${p.tail.width} ${p.tail.width / 2 + p.tail.bubbleDepth}"><path transform="translate(${path.x} ${path.y + p.tail.width / 2})" d="${path.data}"/></svg>`)}")`;
export const tooltipCss = [
  `
.lab-tooltip-trigger { display: inline-flex; align-items: center; gap: var(--lab-space-xs); margin: 0; padding: 0; border: 0; background: none; font: inherit; color: inherit; cursor: default; }
.lab-tooltip-trigger:focus-visible { outline: var(--lab-focus-ring-width) solid var(--lab-border-focus); outline-offset: var(--lab-focus-ring-offset); border-radius: var(--lab-radius-xs); }
.lab-tooltip-positioner { inset: auto; margin: 0; padding: 0; border: 0; background: transparent; overflow: visible; color: inherit; width: max-content; }
.lab-tooltip-content { --_lab-tooltip-radius: ${rem(p.radius)}; --arrow-size: ${rem(p.tail.width)}; --arrow-background: var(--_lab-tooltip-surface); --_lab-tooltip-tail-rotation: rotate(0deg); box-sizing: border-box; min-inline-size: ${rem(p.tail.width)}; padding: ${rem(p.sizes.m.padding)}; max-inline-size: min(${rem(p.sizes.m.maxWidth)}, calc(100vw - ${rem(p.gap * 2)})); border-radius: var(--_lab-tooltip-radius); color: var(--_lab-tooltip-label); background: var(--_lab-tooltip-surface); font-family: var(--lab-font-family); font-size: ${rem(p.sizes.m.fontSize)}; line-height: ${rem(p.sizes.m.lineHeight)}; font-weight: ${p.body.fontWeight}; letter-spacing: ${rem(p.body.letterSpacing)}; overflow-wrap: anywhere; box-shadow: var(--lab-elevation-overlay); z-index: var(--lab-z-tooltip); }
${Object.entries(p.roles)
  .map(
    ([type, roles]) =>
      `.lab-tooltip-content[data-type="${type}"] { --_lab-tooltip-surface: var(--lab-${roles.surface}); --_lab-tooltip-label: var(--lab-${roles.label}); }`,
  )
  .join('\n')}
${Object.entries(p.sizes)
  .map(
    ([size, m]) =>
      `.lab-tooltip-content[data-size="${size}"] { padding: ${rem(m.padding)}; max-inline-size: min(${rem(m.maxWidth)}, calc(100vw - ${rem(p.gap * 2)})); font-size: ${rem(m.fontSize)}; line-height: ${rem(m.lineHeight)}; }`,
  )
  .join('\n')}
.lab-tooltip-content[hidden] { display: none; }
.lab-tooltip-content[data-side="bottom"] { --_lab-tooltip-tail-rotation: rotate(180deg); }
.lab-tooltip-content[data-side="left"] { --_lab-tooltip-tail-rotation: rotate(-90deg); }
.lab-tooltip-content[data-side="right"] { --_lab-tooltip-tail-rotation: rotate(90deg); }
.lab-tooltip-arrow { pointer-events: none; }
.lab-tooltip-arrow-tip { mask: ${tailMask(p.tail.chevron)} center / 100% 100% no-repeat; }
.lab-tooltip-content[data-tail="bubble"] .lab-tooltip-arrow-tip { mask-image: ${tailMask(p.tail.bubble)}; }
`,
  `
@media (forced-colors: active) { .lab-tooltip-content { --_lab-tooltip-surface: Canvas; --_lab-tooltip-label: CanvasText; outline: 1px solid CanvasText; } .lab-tooltip-arrow-tip { background: CanvasText; } }
`,
].join('');
