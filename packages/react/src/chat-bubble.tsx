'use client';
import {
  type LabChatAttachment,
  type LabChatContentKind,
  type LabChatDelivery,
  type LabChatDirection,
  type LabChatMediaAction,
  type LabChatMediaItem,
  type LabChatMediaLabels,
  type LabChatQuote,
  chatDeliveryLabels,
  chatMediaLabels,
  validateChatContent,
} from '@labpics/ui-core/chat-bubble/contract';
import { type HTMLAttributes, type ReactNode, forwardRef } from 'react';
import '@labpics/ui-core/chat-bubble.css';
import { ChatAttachment, ChatMedia } from './components/chat-content.js';
export type {
  LabChatMediaItem,
  LabChatAttachment,
  LabChatAttachmentKind,
  LabChatMediaAction,
  LabChatMediaLabels,
} from '@labpics/ui-core/chat-bubble/contract';
export interface ChatBubbleProps extends HTMLAttributes<HTMLElement> {
  direction?: LabChatDirection;
  kind?: LabChatContentKind;
  author?: string;
  text?: string;
  quote?: LabChatQuote;
  timestamp?: string;
  dateTime?: string;
  delivery?: LabChatDelivery;
  deliveryLabel?: string;
  media?: ReactNode;
  status?: ReactNode;
  actions?: ReactNode;
  hideTail?: boolean;
  mediaItems?: readonly LabChatMediaItem[];
  attachment?: LabChatAttachment;
  mediaLabels?: Partial<LabChatMediaLabels>;
  onMediaAction?: (details: LabChatMediaAction) => void;
}
export const ChatBubble = forwardRef<HTMLElement, ChatBubbleProps>(function ChatBubble(
  {
    direction = 'incoming',
    kind = 'text',
    author,
    text,
    quote,
    timestamp,
    dateTime,
    delivery,
    deliveryLabel,
    media,
    status,
    actions,
    hideTail = false,
    mediaItems = [],
    attachment,
    mediaLabels,
    onMediaAction,
    children,
    ...rest
  },
  ref,
) {
  validateChatContent(mediaItems, attachment);
  const labels = { ...chatMediaLabels, ...mediaLabels };
  const action = (details: LabChatMediaAction) => onMediaAction?.(details);
  const bodyClass =
    kind === 'file' || kind === 'voice'
      ? 'lab-chat-attachment'
      : kind === 'link'
        ? 'lab-chat-preview'
        : kind === 'content'
          ? 'lab-chat-media'
          : 'lab-chat-body';
  return (
    <article
      {...rest}
      ref={ref}
      data-lab-chat-bubble=""
      data-direction={direction}
      data-kind={kind}
      data-tail={hideTail ? undefined : ''}
      data-has-media={mediaItems.length ? '' : undefined}
    >
      <div className="lab-chat-surface">
        {author && <p className="lab-chat-author">{author}</p>}
        {quote && (
          <blockquote className="lab-chat-quote">
            <p className="lab-chat-author">{quote.author}</p>
            <p className="lab-chat-body">{quote.text}</p>
          </blockquote>
        )}
        <ChatMedia items={mediaItems} labels={labels} action={action} />
        {attachment && <ChatAttachment item={attachment} labels={labels} action={action} />}
        {kind === 'contented-text' && <div className="lab-chat-media">{media}</div>}
        <div className={bodyClass}>
          {text}
          {children}
        </div>
        {(timestamp || delivery || status) && (
          <footer className="lab-chat-footer">
            {timestamp && <time dateTime={dateTime}>{timestamp}</time>}
            {delivery && (
              <span className="lab-chat-delivery" data-delivery={delivery}>
                <span className="lab-chat-delivery-label">
                  {deliveryLabel ?? chatDeliveryLabels[delivery]}
                </span>
              </span>
            )}
            {status}
          </footer>
        )}
        {actions && <div className="lab-chat-actions">{actions}</div>}
      </div>
    </article>
  );
});
