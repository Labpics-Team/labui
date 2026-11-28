import { chatBubbleProfile } from '@labpics/ui-tokens';
import { html, nothing, svg } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import { styleMap } from 'lit/directives/style-map.js';
import '../loader/index.js';
import {
  type LabChatAttachment,
  type LabChatMediaAction,
  type LabChatMediaItem,
  type LabChatMediaLabels,
  chatMediaAspectRatio,
  chatProgress,
  chatVideoAspectRatio,
} from './contract.js';

const p = chatBubbleProfile.parts;
type Action = (details: LabChatMediaAction) => void;
const icon = (kind: keyof typeof p.icons) => {
  const path = p.icons[kind];
  return svg`<svg viewBox=${`0 0 ${path.viewBox} ${path.viewBox}`} aria-hidden="true"><path transform=${`translate(${path.x} ${path.y})`} d=${path.data} fill="currentColor"></path></svg>`;
};
const loader = () =>
  html`<span class="lab-chat-loader" aria-hidden="true"><lab-loader size="m"></lab-loader></span>`;
export function renderChatProgress(value: number | undefined, label: string) {
  const progress = chatProgress(value);
  return progress === undefined
    ? nothing
    : html`<progress class="lab-chat-progress" aria-label=${label} max="100" value=${progress} style=${styleMap({ '--_chat-progress': `${progress}%` })}>${progress}%</progress>`;
}

export function renderChatMedia(
  items: readonly LabChatMediaItem[],
  labels: LabChatMediaLabels,
  action: Action,
) {
  return items.length
    ? html`<div class="lab-chat-media-grid" data-quantity=${items.length} ?data-has-video=${items.some((item) => item.kind === 'video')} style=${styleMap({ '--_chat-quantity': items.length, '--_chat-video-ratio': chatVideoAspectRatio(items) })}>
    ${repeat(
      items,
      (item) => item.id,
      (
        item,
      ) => html`<div class="lab-chat-media-item" data-media-id=${item.id} style=${styleMap({ '--_chat-ratio': chatMediaAspectRatio(item) })}>
      ${
        item.kind === 'image'
          ? html`<button type="button" class="lab-chat-media-open" aria-label=${`${labels.open}: ${item.alt}`} @click=${() => action({ id: item.id, action: 'open' })}>${item.posterSrc ? html`<img src=${item.posterSrc} alt=${item.alt}>` : html`<span>${item.alt}</span>`}</button>`
          : html`
        ${item.posterSrc ? html`<img class="lab-chat-poster" src=${item.posterSrc} alt=${item.alt}>` : html`<span class="lab-chat-poster-label">${item.alt}</span>`}
        <button type="button" class="lab-chat-play" aria-label=${`${item.loading ? labels.loading : item.playing ? labels.pause : labels.play}: ${item.alt}`} aria-pressed=${item.playing ? 'true' : 'false'} aria-busy=${item.loading ? 'true' : 'false'} ?disabled=${item.loading} @click=${() => action({ id: item.id, action: item.playing ? 'pause' : 'play' })}>${item.loading ? loader() : icon(item.playing ? 'pause' : 'play')}</button>
        ${item.playing ? html`<div class="lab-chat-video-indicator" data-playing><span>${item.elapsed || '00:00'}</span><span aria-hidden="true">/</span><span>${item.duration || '—'}</span></div>` : html`<button type="button" class="lab-chat-video-indicator" aria-label=${`${item.loading ? labels.loading : labels.download}: ${item.alt}`} ?disabled=${item.loading} @click=${() => action({ id: item.id, action: 'download' })}>${item.loading ? loader() : icon('download')}<span class="lab-chat-video-meta"><span>${item.duration || '—'}</span>${item.sizeLabel ? html`<span class="lab-chat-video-secondary">${item.sizeLabel}</span>` : nothing}</span></button>`}
        ${renderChatProgress(item.progress, `${labels.progress}: ${item.alt}`)}
      `
      }
    </div>`,
    )}
  </div>`
    : nothing;
}

export function renderChatAttachment(
  item: LabChatAttachment,
  labels: LabChatMediaLabels,
  action: Action,
) {
  const playing = item.kind === 'playback' && item.playing;
  const request = item.kind === 'playback' ? (playing ? 'pause' : 'play') : 'open';
  return html`<div class="lab-chat-file" data-attachment-id=${item.id}>
    <button type="button" class="lab-chat-icon-button" aria-label=${`${labels[request]}: ${item.title}`} aria-pressed=${item.kind === 'playback' ? String(Boolean(playing)) : nothing} @click=${() => action({ id: item.id, action: request })}>${icon(item.kind === 'playback' ? (playing ? 'pause' : 'play') : item.kind)}</button>
    <div class="lab-chat-file-meta"><p class="lab-chat-title">${item.title}</p>${item.description ? html`<p class="lab-chat-file-description">${item.description}</p>` : nothing}${renderChatProgress(item.progress, `${labels.progress}: ${item.title}`)}</div>
  </div>`;
}
