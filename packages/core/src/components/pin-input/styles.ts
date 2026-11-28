import { pinInputProfile as p } from '@labpics/ui-tokens';

const rem = (value: number) => `${value / 16}rem`;
const role = (name: string) => `var(--lab-${name})`;

/** One authored cell surface for Lit, native React, and server-rendered HTML. */
export const pinInputCss = `
[data-lab-pin-input] {
  --_pin-density: 1;
  --_pin-border: ${role(p.roles.border)};
  --_pin-active: ${role(p.roles.active)};
  --_pin-label: ${role(p.roles.label)};
  --_pin-radius: calc(${rem(p.cell.radius)} * var(--_pin-density));
  display: flex; flex-direction: column; gap: var(--lab-space-sm); min-inline-size: 0; font: inherit;
}
[data-lab-pin-input][data-size="s"] { --_pin-density: .875; }
[data-lab-pin-input][data-size="l"] { --_pin-density: 1.125; }
[data-lab-pin-input][data-type="danger"] { --_pin-border: ${role(p.roles.danger)}; --_pin-active: ${role(p.roles.danger)}; }
[data-lab-pin-input][data-type="warning"] { --_pin-border: var(--lab-border-warning-strong); --_pin-active: var(--lab-border-warning-strong); }
[data-lab-pin-input][data-type="success"] { --_pin-border: var(--lab-border-success-strong); --_pin-active: var(--lab-border-success-strong); }
[data-lab-pin-input][data-invalid] { --_pin-border: ${role(p.roles.danger)}; --_pin-active: ${role(p.roles.danger)}; }
[data-lab-pin-input][data-disabled] { --_pin-border: ${role(p.roles.border)}; --_pin-active: ${role(p.roles.border)}; --_pin-label: ${role(p.roles.disabled)}; }
[data-lab-pin-input] .lab-field-label { color: ${role(p.roles.label)}; font: inherit; }
[data-lab-pin-input] .lab-field-required-mark { color: ${role(p.roles.danger)}; }
[data-lab-pin-input][data-label-hidden] .lab-field-label { position: absolute; inline-size: 1px; block-size: 1px; padding: 0; margin: -1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
[data-lab-pin-input] .lab-pin-input-control { display: flex; align-items: center; gap: calc(${rem(p.gap)} * var(--_pin-density)); min-inline-size: 0; max-inline-size: 100%; padding: 0; margin: 0; border: 0; background: transparent; box-shadow: none; }
[data-lab-pin-input] .lab-pin-input-segment {
  --_pin-hover: transparent;
  box-sizing: border-box; flex: 0 1 calc(${rem(p.cell.width)} * var(--_pin-density));
  inline-size: calc(${rem(p.cell.width)} * var(--_pin-density)); min-inline-size: 0;
  block-size: calc(${rem(p.cell.height)} * var(--_pin-density));
  padding: 0; margin: 0; appearance: none; text-align: center;
  font-family: inherit; font-size: calc(${rem(p.text.fontSize)} * var(--_pin-density));
  font-weight: ${p.text.fontWeight}; line-height: ${p.text.lineHeight / p.text.fontSize}; letter-spacing: ${rem(p.text.letterSpacing)};
  color: var(--_pin-label); background-color: ${role(p.roles.background)};
  background-image: linear-gradient(var(--_pin-hover), var(--_pin-hover));
  border: ${rem(p.cell.stroke)} solid var(--_pin-border); border-radius: var(--_pin-radius);
  transition: border-color var(--lab-motion-transition-duration) var(--lab-motion-transition-easing), background-color var(--lab-motion-transition-duration) var(--lab-motion-transition-easing);
}
[data-lab-pin-input] .lab-pin-input-segment[data-filled] { border-color: var(--_pin-active); }
[data-lab-pin-input]:not([data-disabled]):not([data-readonly]) .lab-pin-input-segment:hover { --_pin-hover: ${role(p.roles.hover)}; }
[data-lab-pin-input] .lab-pin-input-segment:focus-visible { border-color: ${role(p.roles.focus)}; outline: var(--lab-focus-ring-width) solid ${role(p.roles.focus)}; outline-offset: var(--lab-focus-ring-offset); }
[data-lab-pin-input][data-invalid] .lab-pin-input-segment:focus-visible, [data-lab-pin-input][data-type="danger"] .lab-pin-input-segment:focus-visible { border-color: var(--_pin-active); outline-color: var(--_pin-active); }
[data-lab-pin-input] .lab-pin-input-segment::placeholder { color: ${role(p.roles.disabled)}; opacity: 1; }
[data-lab-pin-input] .lab-pin-input-segment:disabled { cursor: not-allowed; opacity: 1; -webkit-text-fill-color: var(--_pin-label); }
[data-lab-pin-input][data-mask] .lab-pin-input-segment[data-filled] {
  color: transparent; -webkit-text-fill-color: transparent; caret-color: transparent;
  background-image: radial-gradient(circle closest-side, var(--_pin-label) 0 98%, transparent 100%), linear-gradient(var(--_pin-hover), var(--_pin-hover));
  background-size: calc(${rem(p.cell.dot)} * var(--_pin-density)) calc(${rem(p.cell.dot)} * var(--_pin-density)), auto;
  background-position: center; background-repeat: no-repeat;
}
[data-lab-pin-input] .lab-field-helper, [data-lab-pin-input] .lab-field-error { font: var(--lab-font-weight-input-label) var(--lab-font-size-input-label)/var(--lab-line-height-input-label) var(--lab-font-family); color: var(--lab-label-secondary); }
[data-lab-pin-input] .lab-field-error { color: ${role(p.roles.danger)}; }
`;
