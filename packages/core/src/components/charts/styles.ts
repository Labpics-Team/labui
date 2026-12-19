import { chartsProfile as p } from '@labpics/ui-tokens';
const rem = (v: number) => `${v / 16}rem`;
export const chartsCss = [
  `
[data-lab-charts] { display: block; margin: 0; min-inline-size: 0; font-family: var(--lab-font-family); color: var(--lab-${p.roles.label}); }
.lab-chart-plot { position: relative; min-inline-size: 0; background: var(--lab-${p.roles.surface}); }
.lab-chart-svg { display: block; inline-size: 100%; block-size: auto; overflow: hidden; }
.lab-chart-svg:focus-visible { outline: var(--lab-focus-ring-width) solid var(--lab-border-focus); outline-offset: var(--lab-focus-ring-offset); }
.lab-chart-label { fill: var(--lab-${p.roles.axis}); font-family: var(--lab-font-family); font-size: ${p.axis.fontSize}px; font-weight: ${p.axis.fontWeight}; letter-spacing: ${p.axis.letterSpacing}px; }
.lab-chart-mark[data-point] { cursor: default; }
.lab-chart-mark[data-active] { stroke-width: ${p.activeStroke}; }
.lab-chart-mark[data-active][data-shape="circle"] { r: ${p.pointActiveRadius}; opacity: 1; }
.lab-chart-legend { display: flex; flex-wrap: wrap; align-items: center; gap: ${rem(p.legendItemGap)}; padding: ${rem(p.legendPaddingY)} ${rem(p.legendPaddingX)}; margin: 0; list-style: none; border-block-start: 1px solid var(--lab-${p.roles.grid}); }
[data-radial] .lab-chart-legend { margin-block-start: ${rem(p.legendGap)}; }
.lab-chart-legend-item { display: inline-flex; align-items: center; gap: ${rem(p.legendItemGap)}; color: var(--lab-${p.roles.legend}); font-size: ${rem(p.legend.fontSize)}; line-height: ${p.legend.lineHeight / p.legend.fontSize}; font-weight: ${p.legend.fontWeight}; }
.lab-chart-color { display: inline-flex; align-items: center; justify-content: center; inline-size: ${rem(p.indicatorSize)}; block-size: ${rem(p.indicatorSize)}; flex: none; }
.lab-chart-color::after { content: ""; inline-size: ${rem(p.indicatorDot)}; block-size: ${rem(p.indicatorDot)}; border-radius: 50%; background: currentColor; }
.lab-chart-center-label { fill: var(--lab-${p.roles.legend}); font-family: var(--lab-font-family); font-size: ${p.legend.fontSize}px; font-weight: ${p.legend.fontWeight}; }
.lab-chart-center-value { fill: var(--lab-${p.roles.label}); font-family: var(--lab-font-family); font-size: ${p.center.fontSize}px; font-weight: ${p.center.fontWeight}; letter-spacing: ${p.center.letterSpacing}px; }
.lab-chart-highlight { position: absolute; pointer-events: none; box-sizing: border-box; max-inline-size: 80%; inline-size: max-content; padding: .75rem 1rem; border-radius: .75rem; background: var(--lab-bg-inverted); color: var(--lab-label-inverted-primary); font-size: .75rem; line-height: 1rem; transform: translate(-50%, -100%); overflow-wrap: anywhere; }
.lab-chart-highlight[hidden] { display: none; }
.lab-chart-empty { padding: 1.5rem; margin: 0; text-align: center; color: var(--lab-label-secondary); }
.lab-chart-data { margin-block-start: .75rem; font-size: .875rem; line-height: 1.5; }
.lab-chart-data summary { cursor: pointer; color: var(--lab-label-primary); }
.lab-chart-table-wrap { overflow-x: auto; }
.lab-chart-table { border-collapse: collapse; inline-size: 100%; margin-block-start: .5rem; font-variant-numeric: tabular-nums; }
.lab-chart-table caption { text-align: start; font-weight: 500; }
.lab-chart-table th, .lab-chart-table td { text-align: start; padding: .5rem; border-block-end: 1px solid var(--lab-border-base); }
.lab-chart-table th { font-weight: 500; }
.lab-chart-description { margin: .5rem 0; color: var(--lab-label-secondary); font-size: .875rem; line-height: 1.5; }
.lab-chart-sr-only { position: absolute; inline-size: 1px; block-size: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
`,
  `
.lab-chart-plot { isolation: isolate; }
.lab-chart-plot .lab-chart-highlight { z-index: 1; }
@media (forced-colors: active) { .lab-chart-mark { forced-color-adjust: none; } .lab-chart-label, .lab-chart-center-label, .lab-chart-center-value { fill: CanvasText; } .lab-chart-svg:focus-visible { outline-color: Highlight; } }
`,
].join('');
