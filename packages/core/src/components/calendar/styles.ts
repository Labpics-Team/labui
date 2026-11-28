import { calendarProfile as p, paginationProfile } from '@labpics/ui-tokens';

const rem = (px: number) => `${px / 16}rem`;
// Calendar and Pagination share the authored Chevron-button icon.
const g = paginationProfile.glyphs.chevron;
const chevron = `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${g.viewBox} ${g.viewBox}"><path transform="translate(${g.x} ${g.y})" d="${g.data}"/></svg>`)}")`;
const metrics = (s: typeof p.sizes.s) => `
  --_cal-width: ${rem(s.width)}; --_cal-pad: ${rem(s.padding)}; --_cal-top: ${rem(s.top)};
  --_cal-header: ${rem(s.headerHeight)}; --_cal-control: ${rem(s.control)}; --_cal-control-radius: ${rem(s.controlRadius)};
  --_cal-cell-radius: ${rem(s.cellRadius)}; --_cal-font: ${rem(s.fontSize)}; --_cal-line: ${s.lineHeight / s.fontSize};
  --_cal-weekday-font: ${rem(s.weekdayFontSize)}; --_cal-weekday-line: ${s.weekdayLineHeight / s.weekdayFontSize};
  --_cal-title-font: ${rem(s.titleFontSize)}; --_cal-title-line: ${s.titleLineHeight / s.titleFontSize};
  --_cal-title-weight: ${s.titleFontWeight}; --_cal-title-tracking: ${rem(s.titleLetterSpacing)};`;

export const calendarCss = [
  `
[data-lab-calendar] {
  ${metrics(p.sizes.m)}
  position: relative; box-sizing: border-box; margin: 0; padding: 0; border: 0; min-inline-size: 0;
  inline-size: var(--_cal-width); max-inline-size: 100%; border-radius: ${rem(p.radius)};
  color: var(--lab-${p.roles.label}); font-family: var(--lab-font-family);
  outline: ${rem(p.stroke)} solid var(--lab-${p.roles.border}); outline-offset: -${rem(p.stroke)};
}
[data-lab-calendar][data-size="s"] { ${metrics(p.sizes.s)} }
.lab-calendar-surface { position: absolute; inset: 0; border-radius: inherit; pointer-events: none; }
.lab-calendar-header {
  display: flex; align-items: center; gap: ${rem(p.gap)}; min-block-size: var(--_cal-header);
  padding-inline: var(--_cal-pad); box-sizing: border-box;
  background: var(--lab-${p.roles.header}); border-start-start-radius: inherit; border-start-end-radius: inherit;
}
.lab-calendar-title { margin: 0; flex: 1; min-inline-size: 0; font-size: var(--_cal-title-font); line-height: var(--_cal-title-line); font-weight: var(--_cal-title-weight); letter-spacing: var(--_cal-title-tracking); }
.lab-calendar-nav {
  display: inline-flex; flex: none; align-items: center; justify-content: center;
  inline-size: var(--_cal-control); block-size: var(--_cal-control); padding: 0;
  border: ${rem(p.stroke)} solid var(--lab-${p.roles.border}); border-radius: var(--_cal-control-radius);
  background: transparent; color: var(--lab-${p.roles.weekday}); cursor: pointer;
}
.lab-calendar-nav:hover:not(:disabled), .lab-calendar-day:hover:not([aria-disabled="true"]) { background: var(--lab-${p.roles.hover}); }
.lab-calendar-nav:disabled { color: var(--lab-${p.roles.disabled}); cursor: default; }
.lab-calendar-chevron { display: inline-block; inline-size: ${rem(p.icon)}; block-size: ${rem(p.icon)}; background: currentColor; mask: ${chevron} center / contain no-repeat; }
.lab-calendar-prev .lab-calendar-chevron { transform: rotate(-90deg); }
.lab-calendar-next .lab-calendar-chevron { transform: rotate(90deg); }
[data-lab-calendar][data-size="s"] .lab-calendar-prev { order: -1; }
[data-lab-calendar][data-size="s"] .lab-calendar-title { text-align: center; }
[data-lab-calendar][data-size="s"] .lab-calendar-prev .lab-calendar-chevron { transform: none; }
[data-lab-calendar][data-size="s"] .lab-calendar-next .lab-calendar-chevron { transform: rotate(180deg); }
[data-lab-calendar][data-size="s"]:dir(rtl) .lab-calendar-prev .lab-calendar-chevron { transform: rotate(180deg); }
[data-lab-calendar][data-size="s"]:dir(rtl) .lab-calendar-next .lab-calendar-chevron { transform: none; }
.lab-calendar-body { padding: var(--_cal-top) var(--_cal-pad) var(--_cal-pad); }
.lab-calendar-table { inline-size: 100%; table-layout: fixed; border-collapse: separate; border-spacing: 0; }
.lab-calendar-table :is(td, th) { padding: 0; text-align: center; vertical-align: middle; font-weight: ${p.fontWeight}; }
.lab-calendar-table th { color: var(--lab-${p.roles.weekday}); font-size: var(--_cal-weekday-font); line-height: var(--_cal-weekday-line); }
.lab-calendar-weekday { display: flex; align-items: center; justify-content: center; aspect-ratio: 1; }
.lab-calendar-day {
  display: flex; position: relative; align-items: center; justify-content: center; box-sizing: border-box;
  inline-size: 100%; aspect-ratio: 1; margin: 0; padding: 0; border: 0; border-radius: var(--_cal-cell-radius);
  background: transparent; color: inherit; font: inherit; font-size: var(--_cal-font); line-height: var(--_cal-line); font-weight: ${p.fontWeight}; cursor: pointer;
}
.lab-calendar-day[aria-disabled="true"], .lab-calendar-day[data-outside-range] { color: var(--lab-${p.roles.disabled}); cursor: default; }
.lab-calendar-day:is([data-selected], [data-in-range]):not([data-outside-range]) { background: var(--lab-${p.roles.active}); color: var(--lab-${p.roles.inverted}); }
.lab-calendar-day[data-in-range]:not([data-range-start]):not([data-range-end]) { border-radius: 0; }
.lab-calendar-day[data-range-start]:not([data-range-end]) { border-start-end-radius: 0; border-end-end-radius: 0; }
.lab-calendar-day[data-range-end]:not([data-range-start]) { border-start-start-radius: 0; border-end-start-radius: 0; }
.lab-calendar-day:focus-visible, .lab-calendar-nav:focus-visible { outline: var(--lab-focus-ring-width) solid var(--lab-${p.roles.focus}); outline-offset: -2px; }
.lab-calendar-dots { position: absolute; inset-block-end: ${rem(p.dots.bottom)}; inset-inline-start: 50%; transform: translateX(-50%); inline-size: ${rem(p.dots.width)}; block-size: ${rem(p.dots.diameter)}; display: flex; justify-content: center; color: var(--lab-${p.roles.weekday}); }
.lab-calendar-dot { inline-size: ${rem(p.dots.diameter)}; block-size: ${rem(p.dots.diameter)}; border-radius: 50%; background: currentColor; }
.lab-calendar-day:is([data-selected], [data-in-range]) .lab-calendar-dots { color: inherit; }
.lab-calendar-sr { position: absolute; inline-size: 1px; block-size: 1px; padding: 0; margin: -1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; border: 0; }
.lab-date-picker-controls { display: flex; flex-wrap: wrap; align-items: start; gap: ${rem(p.gap)}; }
.lab-date-picker-field { flex: 1; min-inline-size: min(100%, 10rem); }
.lab-date-picker-trigger, .lab-date-picker-clear { padding: 0 .5rem; align-self: stretch; border: 0; border-radius: var(--lab-radius-input-m); background: transparent; color: var(--lab-label-primary); font: inherit; cursor: pointer; }
.lab-date-picker-trigger:hover:not(:disabled), .lab-date-picker-clear:hover:not(:disabled) { background: var(--lab-fill-quaternary); }
.lab-date-picker-trigger:focus-visible, .lab-date-picker-clear:focus-visible { outline: var(--lab-focus-ring-width) solid var(--lab-border-focus); outline-offset: var(--lab-focus-ring-offset); }
.lab-date-picker-trigger:disabled, .lab-date-picker-clear:disabled { color: var(--lab-label-tertiary); cursor: default; }
.lab-date-picker-trigger { display: flex; align-items: center; justify-content: center; min-inline-size: 2.5rem; min-block-size: var(--lab-size-input-m); }
.lab-date-picker-plane { position: fixed; inset: 0; inline-size: 100%; block-size: 100dvh; max-inline-size: none; max-block-size: none; margin: 0; padding: 0; border: 0; background: transparent; color: inherit; font: inherit; overflow: visible; pointer-events: none; }
.lab-date-picker-plane::backdrop { background: transparent; }
.lab-date-picker-plane:not([open]) { display: none; }
.lab-date-picker-plane [data-lab-calendar] { pointer-events: auto; max-inline-size: calc(100vw - 1rem); box-shadow: var(--lab-elevation-overlay); }
.lab-date-picker-positioner { inline-size: max-content; max-inline-size: calc(100vw - 1rem); }
`,
  `
[data-lab-calendar] { isolation: isolate; }
[data-lab-calendar] .lab-calendar-surface { z-index: -1; }
[data-lab-calendar] .lab-calendar-day:focus-visible, [data-lab-calendar] .lab-calendar-nav:focus-visible { z-index: 1; }
@media (forced-colors: active) {
  [data-lab-calendar] { outline-color: CanvasText; background: Canvas; }
  .lab-calendar-day:is([data-selected], [data-in-range]) { background: Highlight; color: HighlightText; forced-color-adjust: none; }
  .lab-calendar-day[aria-disabled="true"], .lab-calendar-nav:disabled { color: GrayText; }
  .lab-calendar-day:focus-visible, .lab-calendar-nav:focus-visible { outline-color: Highlight; }
}
`,
].join('');
