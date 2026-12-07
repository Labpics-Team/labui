import { LabMenu } from '../menu/lab-menu.js';

/** Right-click, touch long press, or Shift+F10 on the focusable object region. */
export class LabContextMenu extends LabMenu {
  protected override get contextMenu(): boolean {
    return true;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'lab-context-menu': LabContextMenu;
  }
}
if (typeof customElements !== 'undefined' && !customElements.get('lab-context-menu'))
  customElements.define('lab-context-menu', LabContextMenu);
