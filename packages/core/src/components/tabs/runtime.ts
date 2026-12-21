import { type Playback, scope } from '@labpics/motion';
import { motionSemanticRuntime } from '@labpics/ui-tokens';
import { getActiveElement, getParentNode, isHTMLElement, isShadowRoot } from '@zag-js/dom-query';

interface PanelFocus {
  panel: HTMLElement;
  active: Element;
}

function activeElement(root: HTMLElement): Element | null {
  // A slotted control can be active in the host's tree, not the tab panel's shadow root.
  let tree = root.getRootNode();
  while (isShadowRoot(tree)) {
    const active = getActiveElement(tree);
    if (active) return active;
    tree = tree.host.getRootNode();
  }
  return getActiveElement(root.ownerDocument);
}

/** Snapshot before hidden/inert can move focus to the document body. */
export function captureTabsPanelFocus(root: HTMLElement): PanelFocus | null {
  const active = activeElement(root);
  for (let node: Node | null = active; node && node !== root; ) {
    if (
      node.parentNode === root &&
      isHTMLElement(node) &&
      node.getAttribute('role') === 'tabpanel' &&
      !node.hidden &&
      !node.inert
    ) {
      return active && { panel: node, active };
    }
    const parent = getParentNode(node);
    if (parent === node) break;
    node = parent;
  }
  return null;
}

export function restoreTabsPanelFocus(root: HTMLElement, previous: PanelFocus | null): void {
  if (
    !previous ||
    !root.isConnected ||
    (root.contains(previous.panel) && !previous.panel.hidden && !previous.panel.inert)
  )
    return;
  const active = activeElement(root);
  const { body, documentElement } = root.ownerDocument;
  if (active && active !== body && active !== documentElement && active !== previous.active) return; // A user action or the route has already taken focus elsewhere.
  const list = root.querySelector(':scope > [role="tablist"]');
  const next =
    list?.querySelector<HTMLElement>('[role="tab"][aria-selected="true"]:not(:disabled)') ??
    list?.querySelector<HTMLElement>('[role="tab"][tabindex="0"]:not(:disabled)');
  next?.focus({ preventScroll: true });
}

/** Selection is immediate; only its decoration enters. Panels keep their DOM and focus. */
export function mountTabsMotion(root: HTMLElement): { update(): void; dispose(): void } {
  const motion = scope(root);
  let previous: HTMLElement | null | undefined;
  let disposed = false;
  let generation = 0;
  let playback: Playback | undefined;
  function update(): void {
    const selected = root.querySelector<HTMLElement>(
      ':scope > .lab-tabs-list > [data-selected] > .lab-tabs-active',
    );
    if (selected === previous) return;
    const initial = previous === undefined;
    playback?.stop();
    previous?.style.removeProperty('opacity');
    previous = selected;
    const current = ++generation;
    if (initial || !selected) return;
    try {
      playback = motion.animate(
        selected,
        { opacity: [0, 1] },
        {
          duration: motionSemanticRuntime.transition.durationMs,
          reducedMotion: 'user',
        },
      );
      void playback.finished.catch((error: unknown) => {
        if (!disposed && current === generation) fail(error);
      });
    } catch (error) {
      fail(error);
    }
  }
  function fail(error: unknown): void {
    dispose();
    root.dispatchEvent(
      new CustomEvent('motion-error', { detail: { error }, bubbles: true, composed: true }),
    );
  }
  function dispose(): void {
    disposed = true;
    generation++;
    playback?.stop();
    motion.dispose();
    previous?.style.removeProperty('opacity');
    root.removeAttribute('data-lab-motion');
  }
  root.setAttribute('data-lab-motion', '');
  update();
  return { update, dispose };
}
