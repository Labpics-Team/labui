import { chatBubbleProfile as p } from '@labpics/ui-tokens';
import { chatPartsCss } from './parts-styles.js';
export const chatMediaCss = 'display: block; max-inline-size: 100%; block-size: auto;';
const rem = (value: number) => `${value / 16}rem`;
const defaultColor = p.colors[p.defaultColor as keyof typeof p.colors];
const tailMask = (source: typeof p.tail.fill) =>
  `url("data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${p.tail.width} ${p.tail.height}"><path transform="translate(${source.x} ${source.y})" d="${source.data}"/></svg>`,
  )}")`;
const deliveryMask = (source: typeof p.delivery.single) =>
  `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${source.viewBox} ${source.viewBox}"><path transform="translate(${source.x} ${source.y})" d="${source.data}"/></svg>`)}")`;
export const chatBubbleCss = [
  `${chatPartsCss}
[data-lab-chat-bubble] { --_chat-accent: var(--lab-${defaultColor.role}); --_chat-author: var(--lab-${defaultColor.labelRole}); box-sizing: border-box; display: flex; justify-content: flex-start; min-inline-size: 0; padding-inline: ${rem(p.tail.overhang)}; font-family: var(--lab-font-family); color: var(--lab-${p.roles.label}); }
${Object.entries(p.colors)
  .map(
    ([name, color]) =>
      `[data-lab-chat-bubble][data-color="${name}"] { --_chat-accent: var(--lab-${color.role}); --_chat-author: var(--lab-${color.labelRole}); }`,
  )
  .join('\n')}
[data-lab-chat-bubble][data-direction="outgoing"] { justify-content: flex-end; }
.lab-chat-message { min-inline-size: 0; max-inline-size: min(100%, ${rem(p.maxWidth)}); }
[data-lab-chat-bubble]:is([data-kind="content"], [data-kind="contented-text"]) .lab-chat-message { inline-size: 100%; }
.lab-chat-surface { box-sizing: border-box; position: relative; min-inline-size: 0; max-inline-size: 100%; padding: ${rem(p.paddingY)} ${rem(p.paddingX)}; border-radius: ${rem(p.radius)}; background: var(--lab-${p.roles.incoming}); outline: var(--lab-stroke-hairline) solid var(--lab-${p.roles.border}); outline-offset: calc(-1 * var(--lab-stroke-hairline)); }
[data-tail] .lab-chat-surface::before, [data-tail] .lab-chat-surface::after { content: ""; position: absolute; pointer-events: none; inset-block-end: 0; inset-inline-start: ${rem(-p.tail.overhang)}; inline-size: ${rem(p.tail.width)}; block-size: ${rem(p.tail.height)}; transform: scaleX(-1); }
[data-tail] .lab-chat-surface::before { background: inherit; mask: ${tailMask(p.tail.fill)} center / contain no-repeat; }
[data-tail] .lab-chat-surface::after { background: var(--lab-${p.roles.border}); mask: ${tailMask(p.tail.border)} center / contain no-repeat; }
[data-tail][data-direction="outgoing"] .lab-chat-surface::before, [data-tail][data-direction="outgoing"] .lab-chat-surface::after { inset-inline-start: auto; inset-inline-end: ${rem(-p.tail.overhang)}; transform: none; }
[data-tail]:dir(rtl) .lab-chat-surface::before, [data-tail]:dir(rtl) .lab-chat-surface::after { transform: none; }
[data-tail][data-direction="outgoing"]:dir(rtl) .lab-chat-surface::before, [data-tail][data-direction="outgoing"]:dir(rtl) .lab-chat-surface::after { transform: scaleX(-1); }
[data-direction="outgoing"] .lab-chat-surface { background: var(--lab-${p.roles.outgoing}); }
[data-lab-chat-bubble]:is([data-kind="file"], [data-kind="voice"]) .lab-chat-surface { padding-inline: ${rem(p.compactPadding)}; }
.lab-chat-body { font-size: ${rem(p.body.fontSize)}; line-height: ${p.body.lineHeight / p.body.fontSize}; font-weight: ${p.body.fontWeight}; letter-spacing: ${rem(p.body.letterSpacing)}; overflow-wrap: anywhere; white-space: pre-wrap; }
.lab-chat-author, .lab-chat-title { margin: 0; font-size: ${rem(p.title.fontSize)}; line-height: ${p.title.lineHeight / p.title.fontSize}; font-weight: ${p.title.fontWeight}; letter-spacing: ${rem(p.title.letterSpacing)}; }
.lab-chat-author { color: var(--_chat-author); overflow-wrap: anywhere; }
.lab-chat-additional { box-sizing: border-box; display: flex; flex-direction: column; gap: ${rem(p.additional.gap)}; margin-block-end: ${rem(p.gap)}; min-inline-size: 0; }
.lab-chat-additional[data-has-quote] { padding-block-end: ${rem(p.additional.paddingBottom)}; }
.lab-chat-quote { box-sizing: border-box; display: flex; align-items: center; gap: ${rem(p.additional.replyGap)}; min-inline-size: 0; margin: 0; padding: ${rem(p.additionalPadding)}; border-inline-start: ${rem(p.additional.borderWidth)} solid var(--_chat-accent); border-radius: ${rem(p.additional.radius)}; background: color-mix(in srgb, var(--_chat-accent) ${p.additional.tintOpacity * 100}%, transparent); }
.lab-chat-quote p { margin: 0; }
.lab-chat-quote-thumbnail { display: block; flex: none; inline-size: ${rem(p.additional.thumbnailSize)}; block-size: ${rem(p.additional.thumbnailSize)}; object-fit: cover; border-radius: ${rem(p.additional.thumbnailRadius)}; }
.lab-chat-quote-copy { min-inline-size: 0; flex: 1; }
.lab-chat-quote-copy > p { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.lab-chat-quote-copy > .lab-chat-body { margin-block-start: ${rem(p.additional.textGap)}; }
.lab-chat-media { overflow: clip; border-radius: ${rem(p.parts.placeholder.radius)}; }
.lab-chat-media-stack { position: relative; overflow: clip; border-radius: ${rem(p.radius)}; }
.lab-chat-media-stack > .lab-chat-media-grid { margin: 0; border-radius: 0; }
.lab-chat-media-stack > .lab-chat-media { border-radius: 0; }
[data-kind="contented-text"] .lab-chat-media-stack { border-end-start-radius: 0; border-end-end-radius: 0; }
.lab-chat-caption-surface { margin-block-start: ${rem(p.parts.media.gap)}; border-start-start-radius: 0; border-start-end-radius: 0; }
[data-kind="content"][data-has-status] .lab-chat-media-stack { min-block-size: ${rem(p.status.minHeight + p.status.overlayPadding * 2 + p.status.overlayInset * 2)}; }
.lab-chat-media img, .lab-chat-media video, .lab-chat-media > slot::slotted(img), .lab-chat-media > slot::slotted(video) { ${chatMediaCss} }
.lab-chat-attachment { display: flex; align-items: center; gap: ${rem(p.attachmentGap)}; min-inline-size: 0; }
.lab-chat-preview { box-sizing: border-box; display: flex; flex-direction: column; gap: ${rem(p.previewGap)}; padding: ${rem(p.previewPadding)}; border-inline-start: ${rem(p.additional.borderWidth)} solid var(--_chat-accent); border-radius: ${rem(p.previewRadius)}; background: color-mix(in srgb, var(--_chat-accent) ${p.additional.tintOpacity * 100}%, transparent); min-inline-size: 0; overflow-wrap: anywhere; }
.lab-chat-link-text { margin-block-end: ${rem(p.additional.paddingBottom + p.gap)}; }
.lab-chat-body a, .lab-chat-attachment a, .lab-chat-preview a { color: var(--_chat-author); text-underline-offset: .15em; }
.lab-chat-footer { display: flex; flex-wrap: wrap; align-items: center; justify-content: flex-end; gap: ${rem(p.gap)}; font-size: ${rem(p.caption.fontSize)}; line-height: ${p.caption.lineHeight / p.caption.fontSize}; font-weight: ${p.caption.fontWeight}; letter-spacing: ${rem(p.caption.letterSpacing)}; color: var(--lab-${p.roles.caption}); }
.lab-chat-footer > :not(slot), .lab-chat-footer > slot::slotted(*) { margin-block-start: ${rem(p.gap)}; }
.lab-chat-footer:empty { display: none; }
.lab-chat-status { box-sizing: border-box; display: inline-flex; align-items: center; flex-wrap: wrap; gap: ${rem(p.status.gap)}; min-block-size: ${rem(p.status.minHeight)}; }
.lab-chat-status time { display: inline-flex; align-items: center; justify-content: center; min-inline-size: ${rem(p.status.timeMinWidth)}; min-block-size: ${rem(p.status.minHeight)}; color: var(--lab-${p.status.roles.time}); }
.lab-chat-footer[data-chat-status-overlay] { position: absolute; inset-block-end: ${rem(p.status.overlayInset)}; inset-inline-end: ${rem(p.status.overlayInset)}; max-inline-size: calc(100% - ${rem(p.status.overlayInset * 2)}); color: var(--lab-${p.status.roles.overlay}); }
.lab-chat-footer[data-chat-status-overlay] > :not(slot), .lab-chat-footer[data-chat-status-overlay] > slot::slotted(*) { margin-block-start: 0; }
.lab-chat-footer[data-chat-status-overlay] .lab-chat-status { padding: ${rem(p.status.overlayPadding)}; border-radius: ${rem(p.status.overlayRadius)}; background: var(--lab-${p.status.roles.overlayFill}); }
.lab-chat-footer[data-chat-status-overlay] time, .lab-chat-footer[data-chat-status-overlay] .lab-chat-delivery { color: var(--lab-${p.status.roles.overlay}); }
.lab-chat-delivery { display: inline-flex; align-items: center; position: relative; }
.lab-chat-delivery:is([data-delivery="sent"], [data-delivery="delivered"], [data-delivery="read"])::before { content: ""; display: block; inline-size: ${rem(p.delivery.single.viewBox)}; block-size: ${rem(p.delivery.single.viewBox)}; background: currentColor; mask: ${deliveryMask(p.delivery.single)} center / contain no-repeat; }
.lab-chat-delivery[data-delivery="read"]::before { mask-image: ${deliveryMask(p.delivery.double)}; }
.lab-chat-delivery:is([data-delivery="sent"], [data-delivery="delivered"], [data-delivery="read"]) .lab-chat-delivery-label { position: absolute; inline-size: 1px; block-size: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
.lab-chat-delivery:is([data-delivery="delivered"], [data-delivery="read"]) { color: var(--lab-${p.status.roles.received}); }
.lab-chat-delivery[data-delivery="sent"] { color: var(--lab-${p.status.roles.sent}); }
.lab-chat-footer[data-chat-status-overlay] .lab-chat-delivery[data-delivery="sent"] { color: var(--lab-${p.status.roles.overlaySent}); }
.lab-chat-delivery[data-delivery="failed"] { color: var(--lab-label-danger); }
.lab-chat-actions { display: flex; flex-wrap: wrap; gap: ${rem(p.gap)}; }
.lab-chat-actions:empty { display: none; }
.lab-chat-media + .lab-chat-body { margin-block-start: ${rem(p.gap)}; }
`,
  `
@media (forced-colors: active) { .lab-chat-surface { border: 1px solid CanvasText; } .lab-chat-quote { border-color: CanvasText; } }
`,
].join('');
