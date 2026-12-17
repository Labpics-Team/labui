import { dataTableProfile as p } from '@labpics/ui-tokens';

const rem = (px: number) => `${px / 16}rem`;
const glyph = (direction?: 'ascending' | 'descending') => {
  const g = p.sortGlyph;
  const data = direction ? g[direction] : `${g.descending} ${g.ascending}`;
  return `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${g.viewBox} ${g.viewBox}"><path transform="translate(${g.x} ${g.y})" d="${data}"/></svg>`)}")`;
};

const structuralCss = `
.lab-data-table-scroll { isolation: isolate; }
.lab-data-table-scroll thead th { z-index: 1; }
`;

/** One cell geometry and typography for Lit, React and their composed content. */
export const dataTableCss = [
  `${structuralCss}
[data-lab-data-table] {
  --_table-height: ${rem(p.sizes.m.height)};
  display: flex; flex-direction: column; gap: ${rem(p.gap)};
  min-inline-size: 0; max-inline-size: 100%; min-block-size: 0;
  color: var(--lab-${p.roles.label}); font-family: var(--lab-font-family);
}
[data-lab-data-table][data-size="s"] { --_table-height: ${rem(p.sizes.s.height)}; }
.lab-data-table-scroll {
  min-inline-size: 0; max-inline-size: 100%; min-block-size: 0; overflow: auto;
  overscroll-behavior: contain;
  border: ${rem(p.strokeWidth)} solid var(--lab-${p.roles.border});
  border-radius: ${rem(p.radius)}; background: var(--lab-${p.roles.primary});
}
.lab-data-table-scroll:focus-visible, .lab-data-table-sort:focus-visible {
  outline: var(--lab-focus-ring-width) solid var(--lab-${p.roles.focus});
  outline-offset: var(--lab-focus-ring-offset);
}
.lab-data-table-table { --_table-level: var(--lab-${p.roles.primary}); inline-size: 100%; border-spacing: 0; border-collapse: separate; }
.lab-data-table-table caption {
  position: absolute; inline-size: 1px; block-size: 1px; padding: 0; margin: -1px;
  overflow: hidden; clip-path: inset(50%); white-space: nowrap; border: 0;
}
.lab-data-table-table :is(th, td) {
  box-sizing: border-box; padding: 0 ${rem(p.cell.paddingX)};
  height: var(--_table-height); vertical-align: middle;
  text-align: start; font-weight: inherit; background: var(--_table-level);
}
.lab-data-table-table thead th {
  --_table-level: var(--lab-${p.roles.primary});
  height: ${rem(p.sizes.s.height)};
  border-block-end: ${rem(p.strokeWidth)} solid var(--lab-${p.roles.border});
  color: var(--lab-${p.roles.caption});
  font-size: ${rem(p.cell.caption.fontSize)};
  line-height: ${p.cell.caption.lineHeight / p.cell.caption.fontSize};
  font-weight: ${p.cell.caption.fontWeight}; letter-spacing: ${rem(p.cell.caption.letterSpacing)};
}
[data-lab-data-table][data-sticky-header] thead th { position: sticky; inset-block-start: 0; }
.lab-data-table-table tbody [data-level="primary"] { --_table-level: var(--lab-${p.roles.primary}); }
.lab-data-table-table tbody [data-level="secondary"] { --_table-level: var(--lab-${p.roles.secondary}); }
.lab-data-table-table tbody [data-level="tertiary"] { --_table-level: var(--lab-${p.roles.tertiary}); }
[data-lab-data-table][data-separated] tbody tr:not(:last-child) { --_table-row-stroke: ${rem(p.strokeWidth)}; }
[data-lab-data-table][data-separated] tbody tr:not(:last-child) > :is(th, td) { border-block-end: ${rem(p.strokeWidth)} solid var(--lab-${p.roles.border}); }
.lab-data-table-table :is(th, td)[data-align="end"] { text-align: end; font-variant-numeric: tabular-nums; }
.lab-data-table-cell {
  display: flex; align-items: center; gap: ${rem(p.cell.gap)}; min-inline-size: 0;
  min-block-size: calc(var(--_table-height, ${rem(p.sizes.m.height)}) - var(--_table-row-stroke, 0px));
  padding-block: ${rem((p.sizes.s.height - p.cell.label.lineHeight - p.cell.textGap - p.cell.caption.lineHeight) / 2)};
  box-sizing: border-box;
}
.lab-data-table-cell[data-align="end"] { justify-content: flex-end; text-align: end; font-variant-numeric: tabular-nums; }
.lab-data-table-cell-data { display: flex; flex-direction: column; gap: ${rem(p.cell.textGap)}; min-inline-size: 0; }
.lab-data-table-cell-label {
  color: var(--lab-${p.roles.label}); font-size: ${rem(p.cell.label.fontSize)};
  line-height: ${p.cell.label.lineHeight / p.cell.label.fontSize};
  font-weight: ${p.cell.label.fontWeight}; letter-spacing: ${rem(p.cell.label.letterSpacing)};
}
.lab-data-table-cell-caption, .lab-data-table-summary {
  color: var(--lab-${p.roles.caption}); font-size: ${rem(p.cell.caption.fontSize)};
  line-height: ${p.cell.caption.lineHeight / p.cell.caption.fontSize};
  font-weight: ${p.cell.caption.fontWeight}; letter-spacing: ${rem(p.cell.caption.letterSpacing)};
}
.lab-data-table-cell-label, .lab-data-table-cell-caption { white-space: nowrap; }
.lab-data-table-cell-content { display: inline-flex; align-items: center; justify-content: center; flex: none; }
.lab-data-table-cell-content[data-size="s"] { inline-size: ${rem(p.cell.contentSizes.s)}; block-size: ${rem(p.cell.contentSizes.s)}; }
.lab-data-table-cell-content[data-size="m"] { inline-size: ${rem(p.cell.contentSizes.m)}; block-size: ${rem(p.cell.contentSizes.m)}; }
.lab-data-table-cell-content[data-size="l"] { inline-size: ${rem(p.cell.contentSizes.l)}; block-size: ${rem(p.cell.contentSizes.l)}; }
.lab-data-table-cell-content > :is(svg, img) { inline-size: 100%; block-size: 100%; }
.lab-data-table-sort {
  display: inline-flex; gap: ${rem(p.cell.gap)}; align-items: center; min-block-size: ${rem(p.sizes.s.height - p.strokeWidth)};
  padding: 0; border: 0; background: transparent; color: inherit; font: inherit;
  letter-spacing: inherit; white-space: nowrap; cursor: pointer;
}
.lab-data-table-sort[aria-disabled="true"] { cursor: default; }
.lab-data-table-sort:hover:not([aria-disabled="true"]), [aria-sort] .lab-data-table-sort { color: var(--lab-${p.roles.label}); }
.lab-data-table-sort-glyph { display: inline-block; flex: none; inline-size: ${rem(p.sortGlyph.viewBox)}; block-size: ${rem(p.sortGlyph.viewBox)}; background: currentColor; mask: ${glyph()} center / contain no-repeat; }
[aria-sort="ascending"] .lab-data-table-sort-glyph { mask-image: ${glyph('ascending')}; }
[aria-sort="descending"] .lab-data-table-sort-glyph { mask-image: ${glyph('descending')}; }
.lab-data-table-selection { inline-size: 1%; white-space: nowrap; }
.lab-data-table-selection > :is(lab-checkbox, [data-lab-selection]) { display: flex; }
.lab-data-table-bar { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: ${rem(p.gap)}; min-inline-size: 0; }
.lab-data-table-bar:empty { display: none; }
.lab-data-table-summary { margin: 0; }
.lab-data-table-empty { padding: ${rem(p.gap)} !important; text-align: center !important; color: var(--lab-${p.roles.caption}); font-size: ${rem(p.cell.label.fontSize)}; line-height: ${p.cell.label.lineHeight / p.cell.label.fontSize}; }
`,
  `
@media (forced-colors: active) {
  .lab-data-table-scroll, .lab-data-table-table :is(th, td) { border-color: CanvasText; }
  .lab-data-table-sort-glyph { forced-color-adjust: none; background: ButtonText; }
  .lab-data-table-scroll:focus-visible, .lab-data-table-sort:focus-visible { outline-color: Highlight; }
}
`,
].join('');
