import { LitElement, css, html } from 'lit';

/**
 * The Button's icon box when an adapter has to wrap a named slot. The icon is
 * directly slotted here, so Core can size it without reaching through a
 * framework's light-DOM wrapper or modifying framework-owned nodes. Its outer
 * size and optical position still come from Button, exactly like a direct SVG.
 * Importing Button also registers this element for client rendering and DSD.
 */
class LabButtonIcon extends LitElement {
  static override styles = css`
    :host {
      display: inline-flex;
      align-items: center;
      justify-content: center;
    }
    :host(:empty) {
      display: none;
    }
    ::slotted(*) {
      display: block;
      inline-size: 100%;
      block-size: 100%;
      object-fit: contain;
    }
  `;

  override render() {
    return html`<slot></slot>`;
  }
}

/** Called by Button's public entry; retained as a used runtime dependency. */
export function registerButtonIcon(): void {
  if (typeof customElements !== 'undefined' && !customElements.get('lab-button-icon')) {
    customElements.define('lab-button-icon', LabButtonIcon);
  }
}
