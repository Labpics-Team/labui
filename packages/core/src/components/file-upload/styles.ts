/** Composition of the existing Card, Input typography and Button profiles. */
export const fileUploadCss = `
[data-lab-file-upload] { display: grid; gap: var(--lab-space-card-gap); color: var(--lab-label-primary); font-family: var(--lab-font-family); min-inline-size: 0; }
.lab-file-zone { margin: 0; min-inline-size: 0; display: flex; flex-direction: column; align-items: center; gap: var(--lab-space-card-gap); padding: var(--lab-space-card-padding); border: var(--lab-stroke-card) dashed var(--lab-border-base); border-radius: var(--lab-radius-card-surface); background: var(--lab-bg-primary); text-align: center; }
.lab-file-rejection { display: block; }
.lab-file-zone[data-dragging] { border-color: var(--lab-border-focus); background: var(--lab-fill-quaternary); }
.lab-file-zone[data-invalid] { border-color: var(--lab-border-danger); }
.lab-file-label { margin: 0; font-size: var(--lab-font-size-card-title); line-height: var(--lab-line-height-card-title); font-weight: var(--lab-font-weight-card-title); }
.lab-file-description,.lab-file-size,.lab-file-empty { margin: 0; color: var(--lab-label-secondary); font-size: var(--lab-font-size-card-caption); line-height: var(--lab-line-height-card-caption); }
.lab-file-list { display: grid; gap: var(--lab-space-card-gap); list-style: none; padding: 0; margin: 0; }
.lab-file-item { display: flex; align-items: center; gap: var(--lab-space-card-gap); border: var(--lab-stroke-card) solid var(--lab-border-base); border-radius: var(--lab-radius-input-m); padding: var(--lab-space-sm); }
.lab-file-info { flex: 1; min-inline-size: 0; display: grid; gap: var(--lab-space-card-text-gap); }
.lab-file-name { overflow-wrap: anywhere; font-size: var(--lab-font-size-card-description); line-height: var(--lab-line-height-card-description); }
.lab-file-errors { margin: 0; padding: 0; list-style: none; color: var(--lab-label-danger); font-size: var(--lab-font-size-card-caption); line-height: var(--lab-line-height-card-caption); }
.lab-file-input { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
[data-lab-file-upload][data-disabled] { color: var(--lab-label-tertiary); }
@media (forced-colors: active) { .lab-file-zone,.lab-file-item { border-color: CanvasText; } .lab-file-zone[data-dragging] { border-color: Highlight; } }
`;
