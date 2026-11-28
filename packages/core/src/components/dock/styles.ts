import { dockProfile as p } from '@labpics/ui-tokens';

const rem = (px: number) => `${px / 16}rem`;
const sheen = p.item.sheen
  .map(
    (stop) =>
      `color-mix(in srgb, var(--lab-${p.roles.sheen}) ${stop.alpha * 100}%, transparent) ${stop.position * 100}%`,
  )
  .join(', ');
const structuralCss = `
.lab-dock { isolation: isolate; }
.lab-dock .lab-dock-surface { z-index: -1; }
`;
export const dockCss = [
  `${structuralCss}
.lab-dock-scroll { box-sizing: border-box; max-inline-size: 100%; overflow: auto; scrollbar-width: thin; padding: ${rem(p.item.states.active.size - p.height + p.padding)} 0 .5rem; }
.lab-dock-scroll[data-fits] { overflow: visible; }
.lab-dock {
  box-sizing: border-box; position: relative; display: flex; align-items: flex-end;
  inline-size: max-content; block-size: ${rem(p.height)}; padding: ${rem(p.padding)}; gap: ${rem(p.gap)};
  border-radius: ${rem(p.radius)};
}
.lab-dock-surface { position: absolute; inset: 0; border-radius: inherit; pointer-events: none; }
.lab-dock-item {
  --_dock-size: ${p.item.states.rest.size}; --_dock-radius: ${p.item.states.rest.radius}; --_dock-icon: ${p.item.states.rest.icon};
  box-sizing: border-box; position: relative; display: flex; flex: none; align-items: center; justify-content: center;
  inline-size: calc(var(--_dock-size) * .0625rem); block-size: calc(var(--_dock-size) * .0625rem); border-radius: calc(var(--_dock-radius) * .0625rem);
  padding: 0; border: 0; margin: 0; color: var(--lab-${p.roles.label});
  background: linear-gradient(180deg, ${sheen}), var(--lab-${p.roles.background});
  box-shadow: var(--lab-shadow-${p.item.shadow}); cursor: pointer; text-decoration: none;
  font-family: var(--lab-font-family); font-size: 1rem; font-weight: 500;
}
.lab-dock-item:focus-visible { outline: var(--lab-focus-ring-width) solid var(--lab-${p.roles.focus}); outline-offset: var(--lab-focus-ring-offset); }
.lab-dock-item:disabled, .lab-dock-item[aria-disabled="true"] { color: var(--lab-${p.roles.disabled}); cursor: default; }
.lab-dock-icon { display: flex; align-items: center; justify-content: center; inline-size: calc(var(--_dock-icon) * .0625rem); block-size: calc(var(--_dock-icon) * .0625rem); pointer-events: none; }
.lab-dock-icon > * { inline-size: 100%; block-size: 100%; }
.lab-dock-image { position: absolute; inset: 0; inline-size: 100%; block-size: 100%; border-radius: inherit; object-fit: cover; pointer-events: none; }
.lab-dock-item[aria-current="page"]::after, .lab-dock-item[data-current]::after { content: ''; position: absolute; inline-size: .25rem; block-size: .25rem; border-radius: 50%; background: var(--lab-${p.roles.current}); inset-block-end: -.5rem; inset-inline-start: calc(50% - .125rem); }
`,
  `
@media (forced-colors: active) { .lab-dock-surface, .lab-dock-item { outline: 1px solid CanvasText; } }
`,
].join('');
