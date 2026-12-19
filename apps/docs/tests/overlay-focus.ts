/** Probe the composed tree: assigned nodes remain in the consumer's light DOM. */
export function overlayFocus(host: Element): {
  inside: boolean;
  onAction: string | null;
} {
  const dialog = host.matches('dialog') ? host : host.shadowRoot?.querySelector('dialog');
  let active = host.ownerDocument.activeElement;
  while (active?.shadowRoot?.activeElement) active = active.shadowRoot.activeElement;
  const onAction = active?.getAttribute('data-testid') ?? null;
  for (let node: Node | null = active; node; ) {
    if (node === dialog) return { inside: true, onAction };
    node =
      node instanceof Element && node.assignedSlot
        ? node.assignedSlot
        : node instanceof ShadowRoot
          ? node.host
          : node.parentNode;
  }
  // Native modality excludes all other document controls. Browsers may let Tab
  // visit browser chrome, where document.activeElement becomes the body.
  return { inside: !!dialog?.matches(':modal') && active === host.ownerDocument.body, onAction };
}
