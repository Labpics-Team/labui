import { alertDialogProfile as profile } from '@labpics/ui-tokens';

const rem = (value: number) => `${value / 16}rem`;

/** One authored composition; the modal executor remains shared with Dialog. */
export const alertDialogCss = `
.lab-alert-dialog {
  box-sizing: border-box; position: relative; min-inline-size: 0; inline-size: 100%;
  max-inline-size: var(--_alert-width); padding: var(--_alert-padding);
  --_alert-radius: ${rem(profile.radius)};
  border: 0; border-radius: var(--_alert-radius); corner-shape: round;
  --lab-corner-smoothing: ${profile.cornerSmoothing};
  --lab-surface-stroke-width: ${rem(profile.strokeWidth)};
  --lab-surface-stroke-color: var(--lab-${profile.roles.border});
  --lab-material-shadow: none; box-shadow: none;
  font-family: var(--lab-font-family); color: var(--lab-${profile.roles.label});
}
${Object.entries(profile.sizes)
  .map(
    ([size, value]) => `.lab-alert-dialog[data-size="${size}"] {
  --_alert-width: ${rem(value.width)}; --_alert-padding: ${rem(value.padding)}; --_alert-section-gap: ${rem(value.sectionGap)};
}`,
  )
  .join('\n')}
.lab-alert-dialog .labels, .lab-alert-dialog .lab-dialog-labels {
  display: flex; flex-direction: column; gap: ${rem(profile.labelsGap)}; min-inline-size: 0;
}
.lab-alert-dialog .heading, .lab-alert-dialog .lab-dialog-heading {
  margin: 0; padding: 0; font-size: ${rem(profile.title.fontSize)};
  line-height: ${profile.title.lineHeight / profile.title.fontSize};
  font-weight: ${profile.title.fontWeight}; letter-spacing: ${rem(profile.title.letterSpacing)};
  color: var(--lab-${profile.roles.label}); overflow-wrap: anywhere;
}
.lab-alert-dialog .description, .lab-alert-dialog .lab-dialog-description {
  margin: 0; font-size: ${rem(profile.description.fontSize)};
  line-height: ${profile.description.lineHeight / profile.description.fontSize};
  font-weight: ${profile.description.fontWeight}; letter-spacing: ${rem(profile.description.letterSpacing)};
  color: var(--lab-${profile.roles.description}); overflow-wrap: anywhere;
}
.lab-alert-dialog .body, .lab-alert-dialog .lab-dialog-body { margin-block-start: var(--_alert-section-gap); }
.lab-alert-dialog-actions { display: flex; flex-wrap: wrap; gap: ${rem(profile.actionsGap)}; min-inline-size: 0; }
.lab-alert-dialog-actions > * { flex: 1 1 0; min-inline-size: max-content; max-inline-size: 100%; }
.lab-alert-dialog .close, .lab-alert-dialog .lab-dialog-close { inset-block-start: var(--lab-space-3); inset-inline-end: var(--lab-space-3); }
@media (forced-colors: active) {
  .lab-alert-dialog { outline: ${rem(profile.strokeWidth)} solid CanvasText; }
}
`;
