'use client';
import {
  type LabChatAttachment,
  type LabChatBubbleColor,
  type LabChatContentKind,
  type LabChatDelivery,
  type LabChatDirection,
  type LabChatMediaAction,
  type LabChatMediaItem,
  type LabChatMediaLabels,
  type LabChatQuote,
  chatBubbleColor,
  chatBubbleDefaultColor,
  chatDeliveryLabels,
  chatMediaLabels,
  validateChatContent,
} from '@labpics/ui-core/chat-bubble/contract';
import { type HTMLAttributes, type ReactNode, forwardRef } from 'react';
import '@labpics/ui-core/chat-bubble.css';
import { ChatAttachment, ChatMedia } from './components/chat-content.js';
export type {
  LabChatBubbleColor,
  LabChatQuote,
  LabChatMediaItem,
  LabChatAttachment,
  LabChatAttachmentKind,
  LabChatMediaAction,
  LabChatMediaLabels,
} from '@labpics/ui-core/chat-bubble/contract';
export interface ChatBubbleProps extends HTMLAttributes<HTMLElement> {
  direction?: LabChatDirection;
  kind?: LabChatContentKind;
  color?: LabChatBubbleColor;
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
    color = chatBubbleDefaultColor,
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
  const mediaMessage = kind === 'content' || kind === 'contented-text';
  const additional = (author || quote) && (
    <div className="lab-chat-additional" data-has-quote={quote ? '' : undefined}>
      {author && <p className="lab-chat-author">{author}</p>}
      {quote && (
        <blockquote className="lab-chat-quote">
          {quote.thumbnail && (
            <img
              className="lab-chat-quote-thumbnail"
              src={quote.thumbnail.src}
              alt={quote.thumbnail.alt}
            />
          )}
          <div className="lab-chat-quote-copy">
            <p className="lab-chat-author">{quote.author}</p>
            <p className="lab-chat-body">{quote.text}</p>
          </div>
        </blockquote>
      )}
    </div>
  );
  const renderedMedia = <ChatMedia items={mediaItems} labels={labels} action={action} />;
  const renderedAttachment = attachment && (
    <ChatAttachment item={attachment} labels={labels} action={action} />
  );
  const renderedActions = actions && <div className="lab-chat-actions">{actions}</div>;
  const body =
    kind === 'link' ? (
      <>
        {text && <div className="lab-chat-body lab-chat-link-text">{text}</div>}
        <div className="lab-chat-preview">
          {children}
          {renderedMedia}
        </div>
      </>
    ) : (
      <div
        className={kind === 'file' || kind === 'voice' ? 'lab-chat-attachment' : 'lab-chat-body'}
      >
        {text}
        {children}
      </div>
    );
  const footer = (overlay = false) =>
    (timestamp || delivery || status) && (
      <footer className="lab-chat-footer" data-chat-status-overlay={overlay ? '' : undefined}>
        {(timestamp || delivery) && (
          <span className="lab-chat-status">
            {timestamp && <time dateTime={dateTime}>{timestamp}</time>}
            {delivery && (
              <span className="lab-chat-delivery" data-delivery={delivery}>
                <span className="lab-chat-delivery-label">
                  {deliveryLabel ?? chatDeliveryLabels[delivery]}
                </span>
              </span>
            )}
          </span>
        )}
        {status}
      </footer>
    );
  return (
    <article
      {...rest}
      ref={ref}
      data-lab-chat-bubble=""
      data-direction={direction}
      data-kind={kind}
      data-color={chatBubbleColor(color)}
      data-tail={hideTail || kind === 'content' ? undefined : ''}
      data-has-media={mediaItems.length ? '' : undefined}
      data-has-status={timestamp || delivery ? '' : undefined}
    >
      <div className="lab-chat-message">
        {mediaMessage ? (
          <>
            {additional}
            <div className="lab-chat-media-stack">
              {renderedMedia}
              {media && <div className="lab-chat-media">{media}</div>}
              {kind === 'content' && (
                <>
                  <div className="lab-chat-media">{children}</div>
                  {footer(true)}
                </>
              )}
            </div>
            {kind === 'contented-text' ? (
              <div className="lab-chat-surface lab-chat-caption-surface">
                {renderedAttachment}
                {body}
                {footer()}
                {renderedActions}
              </div>
            ) : (
              <>
                {renderedAttachment}
                {text && <div className="lab-chat-body">{text}</div>}
                {renderedActions}
              </>
            )}
          </>
        ) : (
          <div className="lab-chat-surface">
            {additional}
            {kind === 'link' ? null : renderedMedia}
            {renderedAttachment}
            {body}
            {footer()}
            {renderedActions}
          </div>
        )}
      </div>
    </article>
  );
});
