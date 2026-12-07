import { LitElement, css, html, unsafeCSS } from 'lit';
import { chatMediaCss } from './styles.js';

/**
 * An adapter's named slot needs a host. Giving that host its own slot keeps
 * media directly styleable without reaching through framework-owned nodes.
 * The declarations are shared with direct Lit and React media.
 */
class LabChatMedia extends LitElement {
  static override styles = css`
    :host { display: contents; }
    ::slotted(img), ::slotted(video) { ${unsafeCSS(chatMediaCss)} }
  `;

  override render() {
    return html`<slot></slot>`;
  }
}

export function registerChatMedia(): void {
  if (typeof customElements !== 'undefined' && !customElements.get('lab-chat-media'))
    customElements.define('lab-chat-media', LabChatMedia);
}
