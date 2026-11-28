import { timelineProfile as p } from '@labpics/ui-tokens';
const rem = (value: number) => `${value / 16}rem`;
export const timelineCss = [
  `
[data-lab-timeline] { list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; color: var(--lab-${p.roles.label}); font-family: var(--lab-font-family); min-inline-size: 0; }
.lab-timeline-item { display: grid; grid-template-columns: ${rem(p.dotSize)} minmax(0, 1fr); column-gap: ${rem(p.contentGap)}; min-inline-size: 0; }
.lab-timeline-track { display: flex; flex-direction: column; align-items: center; gap: ${rem(p.trackGap)}; padding-block-start: ${rem(p.dotOffset)}; }
.lab-timeline-dot { flex: none; inline-size: ${rem(p.dotSize)}; block-size: ${rem(p.dotSize)}; border-radius: var(--lab-radius-full); background: var(--lab-${p.roles.inactive}); }
.lab-timeline-line { flex: 1; inline-size: ${rem(p.stroke)}; min-block-size: ${rem(p.itemPadding)}; background: var(--lab-${p.roles.inactive}); }
.lab-timeline-item:last-child .lab-timeline-line { visibility: hidden; }
.lab-timeline-item:is([data-status="complete"], [data-status="current"]) .lab-timeline-dot { background: var(--lab-${p.roles.active}); }
.lab-timeline-item[data-status="complete"] .lab-timeline-line { background: var(--lab-${p.roles.active}); inline-size: ${rem(p.activeStroke)}; }
.lab-timeline-content { display: flex; flex-direction: column; gap: ${rem(p.textGap)}; padding-block-end: ${rem(p.itemPadding)}; overflow-wrap: anywhere; min-inline-size: 0; }
.lab-timeline-item:last-child .lab-timeline-content { padding-block-end: 0; }
.lab-timeline-title, .lab-timeline-description, .lab-timeline-caption { margin: 0; }
.lab-timeline-title { font-size: ${rem(p.title.fontSize)}; line-height: ${p.title.lineHeight / p.title.fontSize}; font-weight: ${p.title.fontWeight}; letter-spacing: ${rem(p.title.letterSpacing)}; }
.lab-timeline-description { font-size: ${rem(p.description.fontSize)}; line-height: ${p.description.lineHeight / p.description.fontSize}; font-weight: ${p.description.fontWeight}; letter-spacing: ${rem(p.description.letterSpacing)}; color: var(--lab-${p.roles.description}); }
.lab-timeline-caption { font-size: ${rem(p.caption.fontSize)}; line-height: ${p.caption.lineHeight / p.caption.fontSize}; font-weight: ${p.caption.fontWeight}; letter-spacing: ${rem(p.caption.letterSpacing)}; color: var(--lab-${p.roles.description}); }
[data-lab-timeline][data-orientation="horizontal"] { flex-direction: row; gap: ${rem(p.horizontalGap)}; }
[data-orientation="horizontal"] .lab-timeline-item { display: flex; flex-direction: column; flex: 1 1 0; min-inline-size: ${rem(p.dotSize + p.dotOffset)}; }
[data-orientation="horizontal"] .lab-timeline-item:last-child { flex: 0 0 ${rem(p.dotSize + p.dotOffset)}; }
[data-orientation="horizontal"] .lab-timeline-track { flex-direction: row; padding-block-start: 0; padding-inline-start: ${rem(p.dotOffset)}; }
[data-orientation="horizontal"] .lab-timeline-line { min-block-size: 0; block-size: ${rem(p.stroke)}; inline-size: auto; }
[data-orientation="horizontal"] .lab-timeline-item[data-status="complete"] .lab-timeline-line { block-size: ${rem(p.activeStroke)}; inline-size: auto; }
[data-orientation="horizontal"] .lab-timeline-content { position: absolute; inline-size: 1px; block-size: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; padding: 0; }
[data-lab-timeline]:focus-visible { outline: var(--lab-focus-ring-width) solid var(--lab-border-focus); outline-offset: var(--lab-focus-ring-offset); }
`,
  `
@media (forced-colors: active) {
 .lab-timeline-dot { border: 1px solid CanvasText; }
 .lab-timeline-item[aria-current="step"] .lab-timeline-dot { outline: 2px solid Highlight; outline-offset: 2px; }
 .lab-timeline-line { border-inline-start: 1px solid CanvasText; }
}
`,
].join('');
