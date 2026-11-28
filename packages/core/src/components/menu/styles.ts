import { menubarProfile as bar, contextMenuProfile as p } from '@labpics/ui-tokens';

const rem = (px: number) => `${px / 16}rem`;

export const actionMenuCss = `
.lab-action-menu-positioner { z-index: var(--lab-z-dropdown, 900); margin: 0; padding: 0; border: 0; background: transparent; overflow: visible; }
.lab-action-menu {
  --lab-surface-stroke-width: ${rem(p.stroke)};
  --lab-surface-stroke-color: var(--lab-${p.roles.border});
  box-sizing: border-box; inline-size: var(--lab-menu-width, ${rem(p.width)});
  max-inline-size: calc(100vw - 1rem); max-block-size: min(var(--available-height, 100vh), 32rem);
  overflow-y: auto; overscroll-behavior: contain;
  margin: 0; padding: ${rem(p.padding)}; border: 0; border-radius: ${rem(p.radius)};
  box-shadow: var(--lab-shadow-${p.shadow}); list-style: none;
  color: var(--lab-${p.roles.label}); font-family: var(--lab-font-family);
  font-size: ${rem(p.item.fontSize)}; line-height: ${p.item.lineHeight / p.item.fontSize};
  font-weight: ${p.item.fontWeight}; letter-spacing: ${rem(p.item.letterSpacing)};
  z-index: var(--lab-z-dropdown, 900);
}
.lab-action-menu[hidden] { display: none; }
.lab-action-menu:focus { outline: none; }
.lab-action-menu-row { margin: 0; padding: ${rem(p.item.top)} 0 0; list-style: none; }
.lab-action-menu-item {
  box-sizing: border-box; display: flex; align-items: center; gap: ${rem(p.item.gap)};
  min-block-size: ${rem(p.item.height)}; padding: ${rem(p.item.paddingY)} ${rem(p.item.paddingX)};
  border: 0; border-radius: ${rem(p.item.radius)}; cursor: pointer; user-select: none;
  color: var(--lab-${p.roles.label}); outline: none;
}
.lab-action-menu-item[data-highlighted], .lab-action-menu-item[data-state="open"] { background: var(--lab-${p.roles.highlight}); }
.lab-action-menu-item[data-tone="danger"] { color: var(--lab-${p.roles.danger}); }
.lab-action-menu-item[data-disabled] { color: var(--lab-${p.roles.disabled}); cursor: default; }
.lab-action-menu-label { display: flex; align-items: center; flex: 1; min-inline-size: 0; gap: ${rem(p.item.labelGap)}; }
.lab-action-menu-text { overflow-wrap: anywhere; }
.lab-action-menu-icon, .lab-action-menu-arrow, .lab-action-menu-check {
  display: inline-flex; align-items: center; justify-content: center; flex: none;
  inline-size: ${rem(p.item.icon)}; block-size: ${rem(p.item.icon)};
}
.lab-action-menu-icon > *, .lab-action-menu-arrow > * { inline-size: 100%; block-size: 100%; }
.lab-action-menu-arrow:dir(rtl) { transform: rotate(180deg); }
.lab-action-menu-check { box-sizing: border-box; border: ${rem(p.stroke)} solid currentColor; border-radius: 0.25rem; }
.lab-action-menu-check[data-kind="radio"] { border-radius: 50%; }
.lab-action-menu-check > svg { inline-size: 0.75rem; block-size: 0.75rem; visibility: hidden; }
.lab-action-menu-check[data-checked] > svg { visibility: visible; }
.lab-action-menu-separator { block-size: ${rem(p.stroke)}; padding: 0; border: 0; margin: ${rem(p.item.top)} 0 0; background: var(--lab-${p.roles.border}); list-style: none; }
.lab-action-menu-shortcut { flex: none; margin-inline-start: ${rem(p.item.gap)}; }
.lab-context-menu-target { display: block; min-inline-size: 0; border-radius: inherit; }
.lab-context-menu-target:focus-visible, .lab-menu-trigger:focus-visible, .lab-menubar-item:focus-visible {
  outline: var(--lab-focus-ring-width) solid var(--lab-${p.roles.focus}); outline-offset: var(--lab-focus-ring-offset);
}
.lab-menu-trigger { display: inline-flex; align-items: center; justify-content: center; gap: .5rem; min-block-size: 2.5rem; padding: .5rem 1rem; border: 1px solid var(--lab-${p.roles.border}); border-radius: .75rem; background: var(--lab-bg-primary); color: var(--lab-${p.roles.label}); font: inherit; font-family: var(--lab-font-family); cursor: pointer; }
.lab-menu-trigger:disabled { color: var(--lab-${p.roles.disabled}); cursor: default; }
.lab-menubar-scroll { max-inline-size: 100%; overflow-x: auto; padding: .25rem; margin: -.25rem; }
.lab-menubar {
  box-sizing: border-box; display: flex; inline-size: max-content; padding: ${rem(bar.padding)};
  border-radius: ${rem(bar.radius)}; color: var(--lab-${bar.roles.label});
  font-family: var(--lab-font-family); font-size: ${rem(bar.item.fontSize)};
  line-height: ${bar.item.lineHeight / bar.item.fontSize}; font-weight: ${bar.item.fontWeight}; letter-spacing: ${rem(bar.item.letterSpacing)};
}
.lab-menubar-item {
  box-sizing: border-box; flex: none; display: inline-flex; align-items: center; justify-content: center;
  min-block-size: ${rem(bar.item.height)}; padding: ${rem(bar.item.paddingY)} ${rem(bar.item.paddingX)}; gap: ${rem(bar.item.gap)};
  border: 0; border-radius: ${rem(bar.item.radius)}; background: transparent; color: inherit; font: inherit; cursor: pointer;
}
.lab-menubar-item:hover:not(:disabled) { background: var(--lab-${bar.roles.hover}); }
.lab-menubar-item[aria-expanded="true"] { border-radius: ${rem(bar.item.activeRadius)}; background: var(--lab-${bar.roles.active}); color: var(--lab-${bar.roles.activeLabel}); }
.lab-menubar-item:disabled { color: var(--lab-${bar.roles.disabled}); cursor: default; }
@media (forced-colors: active) {
  .lab-action-menu, .lab-menubar { outline: 1px solid CanvasText; }
  .lab-action-menu-item[data-highlighted], .lab-menubar-item[aria-expanded="true"] { outline: 1px solid Highlight; }
}
`;
