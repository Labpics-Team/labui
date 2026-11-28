import { chatBubbleProfile, loaderProfile } from '@labpics/ui-tokens';
const p = chatBubbleProfile.parts;
const rem = (value: number) => `${value / 16}rem`;
const videoMinimum =
  p.play.hoverDiameter +
  2 * (p.video.padding * 2 + p.video.text.lineHeight * 2 + p.video.textGap + p.media.inset);
export const chatPartsCss = [
  `
[data-has-media] .lab-chat-message { inline-size: 100%; }
.lab-chat-media-grid { display: grid; grid-template-columns: repeat(var(--_chat-quantity), minmax(0, 1fr)); gap: ${rem(p.media.gap)}; overflow: auto hidden; border-radius: ${rem(chatBubbleProfile.previewRadius)}; margin-block-end: ${rem(chatBubbleProfile.gap)}; }
.lab-chat-media-grid[data-has-video] { grid-template-columns: repeat(var(--_chat-quantity), minmax(calc(${rem(videoMinimum)} * var(--_chat-video-ratio)), 1fr)); }
.lab-chat-media-item { position: relative; min-inline-size: 0; aspect-ratio: var(--_chat-ratio); align-self: start; border-radius: ${rem(p.placeholder.radius)}; overflow: clip; background: var(--lab-${chatBubbleProfile.roles.preview}); }
.lab-chat-media-item > .lab-chat-poster, .lab-chat-media-open img { display: block; inline-size: 100%; block-size: 100%; object-fit: cover; }
.lab-chat-media-open { display: block; inline-size: 100%; block-size: 100%; }
.lab-chat-media-open, .lab-chat-play, button.lab-chat-video-indicator, .lab-chat-icon-button { box-sizing: border-box; margin: 0; border: 0; padding: 0; font: inherit; cursor: pointer; }
.lab-chat-media-open { background: none; color: inherit; }
.lab-chat-play, .lab-chat-video-indicator { color: var(--lab-${p.overlay.labelRole}); background: color-mix(in srgb, var(--lab-${p.overlay.fillRole}) ${p.overlay.opacity * 100}%, transparent); }
.lab-chat-play:hover:not(:disabled), button.lab-chat-video-indicator:hover:not(:disabled) { background: color-mix(in srgb, var(--lab-${p.overlay.fillRole}) ${p.overlay.hoverOpacity * 100}%, transparent); }
.lab-chat-play { position: absolute; inset-inline-start: 50%; inset-block-start: 50%; transform: translate(-50%, -50%); display: grid; place-items: center; inline-size: ${rem(p.play.diameter)}; block-size: ${rem(p.play.diameter)}; border-radius: 50%; }
.lab-chat-play:dir(rtl) { transform: translate(50%, -50%); }
.lab-chat-play svg { inline-size: ${rem(p.play.icon)}; block-size: ${rem(p.play.icon)}; }
.lab-chat-play:hover:not(:disabled) { inline-size: ${rem(p.play.hoverDiameter)}; block-size: ${rem(p.play.hoverDiameter)}; }
.lab-chat-play:hover:not(:disabled) svg { inline-size: ${rem(p.play.hoverIcon)}; block-size: ${rem(p.play.hoverIcon)}; }
.lab-chat-play:disabled, .lab-chat-video-indicator:disabled { cursor: wait; }
.lab-chat-play .lab-chat-loader { inline-size: ${rem(p.play.loader)}; block-size: ${rem(p.play.loader)}; }
.lab-chat-loader { display: inline-flex; flex: none; color: inherit; }
.lab-chat-loader lab-loader { color: inherit; }
.lab-chat-video-indicator { box-sizing: border-box; position: absolute; inset-block-start: ${rem(p.media.inset)}; inset-inline-start: ${rem(p.media.inset)}; display: inline-flex; align-items: center; gap: ${rem(p.video.gap)}; padding: ${rem(p.video.padding)}; max-inline-size: calc(100% - ${rem(p.media.inset * 2)}); border-radius: ${rem(p.video.radius)}; font-family: var(--lab-font-family); font-size: ${rem(p.video.text.fontSize)}; font-weight: ${p.video.text.fontWeight}; line-height: ${rem(p.video.text.lineHeight)}; letter-spacing: ${rem(p.video.text.letterSpacing)}; }
button.lab-chat-video-indicator { padding: ${rem(p.video.padding)}; font-family: var(--lab-font-family); font-size: ${rem(p.video.text.fontSize)}; font-weight: ${p.video.text.fontWeight}; line-height: ${rem(p.video.text.lineHeight)}; }
.lab-chat-video-indicator > svg, .lab-chat-video-indicator .lab-chat-loader { inline-size: ${rem(p.video.icon)}; block-size: ${rem(p.video.icon)}; flex: none; }
.lab-chat-video-indicator .lab-chat-loader lab-loader { zoom: ${p.video.icon / loaderProfile.sizes.m.diameter}; }
.lab-chat-video-indicator[data-playing] { gap: ${rem(p.video.textGap)}; }
.lab-chat-video-meta { display: flex; flex-direction: column; align-items: flex-start; gap: ${rem(p.video.textGap)}; min-inline-size: 0; overflow-wrap: anywhere; }
.lab-chat-video-secondary { color: var(--lab-${p.overlay.secondaryLabelRole}); }
.lab-chat-progress { appearance: none; display: block; inline-size: 100%; block-size: ${rem(p.progress.height)}; border: 0; border-radius: 0; color: var(--lab-${p.progress.activeRole}); background: color-mix(in srgb, var(--lab-${p.overlay.fillRole}) ${p.overlay.opacity * 100}%, transparent); }
.lab-chat-progress::-webkit-progress-bar { background: transparent; }
.lab-chat-progress::-webkit-progress-value { background: var(--lab-${p.progress.activeRole}); }
.lab-chat-progress::-moz-progress-bar { background: var(--lab-${p.progress.activeRole}); }
.lab-chat-media-item > .lab-chat-progress { position: absolute; inset-block-end: 0; inset-inline: 0; }
.lab-chat-file { display: flex; align-items: center; gap: ${rem(chatBubbleProfile.attachmentGap)}; min-inline-size: 0; }
.lab-chat-file-meta { flex: 1; min-inline-size: 0; overflow-wrap: anywhere; }
.lab-chat-file-description { margin: ${rem(chatBubbleProfile.gap)} 0; font-size: ${rem(chatBubbleProfile.caption.fontSize)}; line-height: ${rem(chatBubbleProfile.caption.lineHeight)}; color: var(--lab-${chatBubbleProfile.roles.caption}); }
.lab-chat-icon-button { flex: none; display: grid; place-items: center; inline-size: ${rem(p.iconButton.diameter)}; block-size: ${rem(p.iconButton.diameter)}; border-radius: 50%; color: var(--lab-${p.iconButton.labelRole}); background: linear-gradient(0deg, color-mix(in srgb, var(--lab-${p.iconButton.highlightRole}) ${p.iconButton.highlightOpacity * 100}%, transparent), transparent), var(--lab-${p.iconButton.fillRole}); }
.lab-chat-icon-button svg { inline-size: ${rem(p.iconButton.icon)}; block-size: ${rem(p.iconButton.icon)}; }
.lab-chat-play:focus-visible, .lab-chat-icon-button:focus-visible, .lab-chat-video-indicator:focus-visible, .lab-chat-media-open:focus-visible { outline: var(--lab-focus-ring-width) solid var(--lab-border-focus); outline-offset: calc(-1 * var(--lab-focus-ring-width)); }
`,
  `
@media (forced-colors: active) { .lab-chat-play, .lab-chat-video-indicator, .lab-chat-icon-button { background: Canvas; color: CanvasText; outline: 1px solid ButtonText; } .lab-chat-video-secondary { color: CanvasText; } .lab-chat-progress { forced-color-adjust: auto; } }
`,
].join('');
