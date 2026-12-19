import { mountMaterialRuntime, mountSurfaceShape } from '@labpics/ui-materials';
import { contextMenuProfile } from '@labpics/ui-tokens';

/** Material behavior is mounted on visible panels and disposed when they close. */
export function mountMenuSurface(element: HTMLElement): () => void {
  const shape = mountSurfaceShape(element, { smoothing: contextMenuProfile.cornerSmoothing });
  let material: () => void;
  try {
    material = mountMaterialRuntime(element);
  } catch (error) {
    shape.destroy();
    throw error;
  }
  return () => {
    try {
      material();
    } finally {
      shape.destroy();
    }
  };
}

/** Native top layer preserves theme and DOM scope while escaping clipping ancestors. */
export function syncMenuPositioner(element: HTMLElement, open: boolean): void {
  if (typeof element.showPopover !== 'function') {
    element.removeAttribute('popover');
    return;
  }
  if (!element.isConnected) return;
  if (open && !element.matches(':popover-open')) element.showPopover();
  if (!open && element.matches(':popover-open')) element.hidePopover();
}

/** Point-anchored Zag menus do not restore a trigger. Keep keyboard context on the object. */
export function restoreMenuContextFocus(
  target: HTMLElement | null,
  content: HTMLElement | null,
): void {
  if (!target || !content) return;
  const active = (): Element | null => {
    let current = target.ownerDocument.activeElement;
    while (current?.shadowRoot?.activeElement) current = current.shadowRoot.activeElement;
    return current;
  };
  if (!content.contains(active())) return;
  queueMicrotask(() => {
    const current = active();
    if (
      target.isConnected &&
      (!current || current === target.ownerDocument.body || content.contains(current))
    )
      target.focus({ preventScroll: true });
  });
}
