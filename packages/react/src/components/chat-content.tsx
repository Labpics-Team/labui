import {
  type LabChatAttachment,
  type LabChatMediaAction,
  type LabChatMediaItem,
  type LabChatMediaLabels,
  chatMediaAspectRatio,
  chatProgress,
  chatVideoAspectRatio,
} from '@labpics/ui-core/chat-bubble/contract';
import { chatBubbleProfile } from '@labpics/ui-tokens';
import type { CSSProperties } from 'react';
import { Loader } from '../loader.js';
const p = chatBubbleProfile.parts;
type Action = (details: LabChatMediaAction) => void;
function Icon({ kind }: { kind: keyof typeof p.icons }) {
  const path = p.icons[kind];
  return (
    <svg viewBox={`0 0 ${path.viewBox} ${path.viewBox}`} aria-hidden="true">
      <path transform={`translate(${path.x} ${path.y})`} d={path.data} fill="currentColor" />
    </svg>
  );
}
function Waiting() {
  return (
    <span className="lab-chat-loader" aria-hidden="true">
      <Loader style={{ color: 'inherit', width: '100%', height: '100%' }} />
    </span>
  );
}
export function ChatProgress({ value, label }: { value?: number; label: string }) {
  const progress = chatProgress(value);
  return progress === undefined ? null : (
    <progress className="lab-chat-progress" aria-label={label} max={100} value={progress}>
      {progress}%
    </progress>
  );
}
export function ChatMedia({
  items,
  labels,
  action,
}: { items: readonly LabChatMediaItem[]; labels: LabChatMediaLabels; action: Action }) {
  return items.length ? (
    <div
      className="lab-chat-media-grid"
      data-quantity={items.length}
      data-has-video={items.some((item) => item.kind === 'video') ? '' : undefined}
      style={
        {
          '--_chat-quantity': items.length,
          '--_chat-video-ratio': chatVideoAspectRatio(items),
        } as CSSProperties
      }
    >
      {items.map((item) => (
        <div
          className="lab-chat-media-item"
          data-media-id={item.id}
          key={item.id}
          style={{ '--_chat-ratio': chatMediaAspectRatio(item) } as CSSProperties}
        >
          {item.kind === 'image' ? (
            <button
              type="button"
              className="lab-chat-media-open"
              aria-label={`${labels.open}: ${item.alt}`}
              onClick={() => action({ id: item.id, action: 'open' })}
            >
              {item.posterSrc ? (
                <img src={item.posterSrc} alt={item.alt} />
              ) : (
                <span>{item.alt}</span>
              )}
            </button>
          ) : (
            <>
              {item.posterSrc ? (
                <img className="lab-chat-poster" src={item.posterSrc} alt={item.alt} />
              ) : (
                <span className="lab-chat-poster-label">{item.alt}</span>
              )}
              <button
                type="button"
                className="lab-chat-play"
                aria-label={`${item.loading ? labels.loading : item.playing ? labels.pause : labels.play}: ${item.alt}`}
                aria-pressed={Boolean(item.playing)}
                aria-busy={Boolean(item.loading)}
                disabled={item.loading}
                onClick={() => action({ id: item.id, action: item.playing ? 'pause' : 'play' })}
              >
                {item.loading ? <Waiting /> : <Icon kind={item.playing ? 'pause' : 'play'} />}
              </button>
              {item.playing ? (
                <div className="lab-chat-video-indicator" data-playing>
                  <span>{item.elapsed || '00:00'}</span>
                  <span aria-hidden="true">/</span>
                  <span>{item.duration || '—'}</span>
                </div>
              ) : (
                <button
                  type="button"
                  className="lab-chat-video-indicator"
                  aria-label={`${item.loading ? labels.loading : labels.download}: ${item.alt}`}
                  disabled={item.loading}
                  onClick={() => action({ id: item.id, action: 'download' })}
                >
                  {item.loading ? <Waiting /> : <Icon kind="download" />}
                  <span className="lab-chat-video-meta">
                    <span>{item.duration || '—'}</span>
                    {item.sizeLabel && (
                      <span className="lab-chat-video-secondary">{item.sizeLabel}</span>
                    )}
                  </span>
                </button>
              )}
              <ChatProgress value={item.progress} label={`${labels.progress}: ${item.alt}`} />
            </>
          )}
        </div>
      ))}
    </div>
  ) : null;
}
export function ChatAttachment({
  item,
  labels,
  action,
}: { item: LabChatAttachment; labels: LabChatMediaLabels; action: Action }) {
  const playing = item.kind === 'playback' && item.playing;
  const request = item.kind === 'playback' ? (playing ? 'pause' : 'play') : 'open';
  return (
    <div className="lab-chat-file" data-attachment-id={item.id}>
      <button
        type="button"
        className="lab-chat-icon-button"
        aria-label={`${labels[request]}: ${item.title}`}
        aria-pressed={item.kind === 'playback' ? Boolean(playing) : undefined}
        onClick={() => action({ id: item.id, action: request })}
      >
        <Icon kind={item.kind === 'playback' ? (playing ? 'pause' : 'play') : item.kind} />
      </button>
      <div className="lab-chat-file-meta">
        <p className="lab-chat-title">{item.title}</p>
        {item.description && <p className="lab-chat-file-description">{item.description}</p>}
        <ChatProgress value={item.progress} label={`${labels.progress}: ${item.title}`} />
      </div>
    </div>
  );
}
