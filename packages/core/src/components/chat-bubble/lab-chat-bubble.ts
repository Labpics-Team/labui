import { css, html, nothing, unsafeCSS } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { LabElement } from '../../lit/lab-element.js';
import { registerChatMedia } from './chat-media.js';
import { renderChatAttachment, renderChatMedia } from './content.js';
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
} from './contract.js';
import { chatBubbleCss } from './styles.js';

/** One message. Put a chronological list in a labelled role=log at application level. */
export class LabChatBubble extends LabElement {
  /** Shared by the generated client adapters and their server renderers. */
  static readonly slotWrappers = { media: 'lab-chat-media' } as const;

  static override properties = {
    direction: { reflect: true },
    kind: { reflect: true },
    author: {},
    text: {},
    timestamp: {},
    dateTime: { attribute: 'datetime' },
    delivery: {},
    deliveryLabel: { attribute: 'delivery-label' },
    quote: { attribute: false },
    hideTail: { type: Boolean, attribute: 'hide-tail' },
    mediaItems: { attribute: false },
    attachment: { attribute: false },
    mediaLabels: { attribute: false },
  };
  declare direction: LabChatDirection;
  declare kind: LabChatContentKind;
  declare author: string;
  declare text: string;
  declare timestamp: string;
  declare dateTime: string;
  declare delivery: LabChatDelivery | '';
  declare deliveryLabel: string;
  declare quote: LabChatQuote | null;
  declare hideTail: boolean;
  declare mediaItems: readonly LabChatMediaItem[];
  declare attachment: LabChatAttachment | null;
  declare mediaLabels: Partial<LabChatMediaLabels>;
  constructor() {
    super();
    this.direction = 'incoming';
    this.kind = 'text';
    this.author = '';
    this.text = '';
    this.timestamp = '';
    this.dateTime = '';
    this.delivery = '';
    this.deliveryLabel = '';
    this.quote = null;
    this.hideTail = false;
    this.mediaItems = [];
    this.attachment = null;
    this.mediaLabels = {};
  }
  static override styles = [
    css`:host { display: block; min-inline-size: 0; }`,
    unsafeCSS(chatBubbleCss),
  ];
  override render() {
    validateChatContent(this.mediaItems, this.attachment);
    const labels = { ...chatMediaLabels, ...this.mediaLabels };
    const bodyClass =
      this.kind === 'file' || this.kind === 'voice'
        ? 'lab-chat-attachment'
        : this.kind === 'link'
          ? 'lab-chat-preview'
          : this.kind === 'content'
            ? 'lab-chat-media'
            : 'lab-chat-body';
    return html`<article data-lab-chat-bubble data-direction=${this.direction} data-kind=${this.kind} ?data-tail=${!this.hideTail} ?data-has-media=${this.mediaItems.length > 0} part="message">
      <div class="lab-chat-surface" part="surface">
        ${this.author ? html`<p class="lab-chat-author">${this.author}</p>` : nothing}
        ${this.quote ? html`<blockquote class="lab-chat-quote"><p class="lab-chat-author">${this.quote.author}</p><p class="lab-chat-body">${this.quote.text}</p></blockquote>` : nothing}
        ${renderChatMedia(this.mediaItems, labels, (details) => this.requestMediaAction(details))}
        ${this.attachment ? renderChatAttachment(this.attachment, labels, (details) => this.requestMediaAction(details)) : nothing}
        ${this.kind === 'contented-text' ? html`<div class="lab-chat-media"><slot name="media"></slot></div>` : nothing}
        <div class=${bodyClass} part="content">${this.text}<slot></slot></div>
        <footer class="lab-chat-footer">
          ${this.timestamp ? html`<time datetime=${ifDefined(this.dateTime || undefined)}>${this.timestamp}</time>` : nothing}
          ${this.delivery ? html`<span class="lab-chat-delivery" data-delivery=${this.delivery}><span class="lab-chat-delivery-label">${this.deliveryLabel || chatDeliveryLabels[this.delivery]}</span></span>` : nothing}
          <slot name="status"></slot>
        </footer>
        <div class="lab-chat-actions"><slot name="actions"></slot></div>
      </div>
    </article>`;
  }
  private requestMediaAction(detail: LabChatMediaAction): void {
    this.dispatchEvent(
      new CustomEvent<LabChatMediaAction>('media-action', {
        detail,
        bubbles: true,
        composed: true,
      }),
    );
  }
}
declare global {
  interface HTMLElementTagNameMap {
    'lab-chat-bubble': LabChatBubble;
  }
}
registerChatMedia();
if (typeof customElements !== 'undefined' && !customElements.get('lab-chat-bubble'))
  customElements.define('lab-chat-bubble', LabChatBubble);
