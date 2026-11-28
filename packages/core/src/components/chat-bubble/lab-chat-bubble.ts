import { css, html, nothing, unsafeCSS } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { LabElement } from '../../lit/lab-element.js';
import { registerChatMedia } from './chat-media.js';
import { renderChatAttachment, renderChatMedia } from './content.js';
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
} from './contract.js';
import { chatBubbleCss } from './styles.js';

/** One message. Put a chronological list in a labelled role=log at application level. */
export class LabChatBubble extends LabElement {
  /** Shared by the generated client adapters and their server renderers. */
  static readonly slotWrappers = { media: 'lab-chat-media' } as const;

  static override properties = {
    direction: { reflect: true },
    kind: { reflect: true },
    color: { reflect: true },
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
  declare color: LabChatBubbleColor;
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
    this.color = chatBubbleDefaultColor;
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
    const mediaMessage = this.kind === 'content' || this.kind === 'contented-text';
    const media = renderChatMedia(this.mediaItems, labels, (details) =>
      this.requestMediaAction(details),
    );
    const attachment = this.attachment
      ? renderChatAttachment(this.attachment, labels, (details) => this.requestMediaAction(details))
      : nothing;
    const actions = html`<div class="lab-chat-actions"><slot name="actions"></slot></div>`;
    return html`<article data-lab-chat-bubble data-direction=${this.direction} data-kind=${this.kind} data-color=${chatBubbleColor(this.color)} ?data-tail=${!this.hideTail && this.kind !== 'content'} ?data-has-media=${this.mediaItems.length > 0} ?data-has-status=${Boolean(this.timestamp || this.delivery)} part="message">
      <div class="lab-chat-message">
        ${
          mediaMessage
            ? html`
          ${this.renderAdditional()}
          <div class="lab-chat-media-stack">
            ${media}
            <div class="lab-chat-media"><slot name="media"></slot></div>
            ${this.kind === 'content' ? html`<div class="lab-chat-media" part="content"><slot></slot></div>${this.renderFooter(true)}` : nothing}
          </div>
          ${this.kind === 'contented-text' ? html`<div class="lab-chat-surface lab-chat-caption-surface" part="surface">${attachment}${this.renderBody()}${this.renderFooter()}${actions}</div>` : html`${attachment}${this.text ? html`<div class="lab-chat-body">${this.text}</div>` : nothing}${actions}`}
        `
            : html`<div class="lab-chat-surface" part="surface">${this.renderAdditional()}${this.kind === 'link' ? nothing : media}${attachment}${this.renderBody(this.kind === 'link' ? media : nothing)}${this.renderFooter()}${actions}</div>`
        }
      </div>
    </article>`;
  }
  private renderAdditional() {
    if (!this.author && !this.quote) return nothing;
    return html`<div class="lab-chat-additional" ?data-has-quote=${Boolean(this.quote)}>
      ${this.author ? html`<p class="lab-chat-author">${this.author}</p>` : nothing}
      ${
        this.quote
          ? html`<blockquote class="lab-chat-quote">
        ${this.quote.thumbnail ? html`<img class="lab-chat-quote-thumbnail" src=${this.quote.thumbnail.src} alt=${this.quote.thumbnail.alt}>` : nothing}
        <div class="lab-chat-quote-copy"><p class="lab-chat-author">${this.quote.author}</p><p class="lab-chat-body">${this.quote.text}</p></div>
      </blockquote>`
          : nothing
      }
    </div>`;
  }
  private renderBody(linkMedia: unknown = nothing) {
    if (this.kind === 'link')
      return html`${this.text ? html`<div class="lab-chat-body lab-chat-link-text">${this.text}</div>` : nothing}<div class="lab-chat-preview" part="content"><slot></slot>${linkMedia}</div>`;
    return html`<div class=${this.kind === 'file' || this.kind === 'voice' ? 'lab-chat-attachment' : 'lab-chat-body'} part="content">${this.text}<slot></slot></div>`;
  }
  private renderFooter(overlay = false) {
    return html`<footer class="lab-chat-footer" ?data-chat-status-overlay=${overlay}>
      ${
        this.timestamp || this.delivery
          ? html`<span class="lab-chat-status">
        ${this.timestamp ? html`<time datetime=${ifDefined(this.dateTime || undefined)}>${this.timestamp}</time>` : nothing}
        ${this.delivery ? html`<span class="lab-chat-delivery" data-delivery=${this.delivery}><span class="lab-chat-delivery-label">${this.deliveryLabel || chatDeliveryLabels[this.delivery]}</span></span>` : nothing}
      </span>`
          : nothing
      }
      <slot name="status"></slot>
    </footer>`;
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
