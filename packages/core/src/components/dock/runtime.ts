import { scope } from '@labpics/motion';
import { mountMaterialRuntime, mountSurfaceShape } from '@labpics/ui-materials';
import { dockProfile, motionSemanticRuntime } from '@labpics/ui-tokens';
import { dockItemState } from './contract.js';

/** Magnification follows pointer/focus; navigation stays native. No listeners per item. */
export function mountDockRuntime(bar: HTMLElement) {
  const surface = bar.querySelector<HTMLElement>('.lab-dock-surface');
  if (!surface) throw new Error('Dock requires its material surface.');
  const motion = scope(bar);
  const material = mountMaterialRuntime(surface);
  const shape = mountSurfaceShape(surface, { smoothing: dockProfile.cornerSmoothing });
  const states = new Map<HTMLElement, string>();
  let pointer: string | null = null;
  let focused: string | null = null;
  let disposed = false;
  const target = (event: Event) =>
    (event.target as HTMLElement).closest<HTMLElement>('[data-dock-value]');
  const enabled = (element: HTMLElement | null): element is HTMLElement =>
    !!element && !element.matches(':disabled, [aria-disabled="true"]');
  const fit = () =>
    bar.parentElement?.toggleAttribute(
      'data-fits',
      bar.getBoundingClientRect().width <= (bar.parentElement?.clientWidth ?? 0),
    );
  const observer = new ResizeObserver(fit);
  observer.observe(bar);
  if (bar.parentElement) observer.observe(bar.parentElement);
  const update = () => {
    const items = Array.from(bar.querySelectorAll<HTMLElement>('[data-dock-value]'));
    for (const node of states.keys()) if (!items.includes(node)) states.delete(node);
    const active = items.findIndex((node) => node.dataset.dockValue === (pointer ?? focused));
    items.forEach((node, index) => {
      const state = dockItemState(index, active, !enabled(node));
      if (states.get(node) === state) return;
      const metrics = dockProfile.item.states[state];
      const values = {
        '--_dock-size': metrics.size,
        '--_dock-radius': metrics.radius,
        '--_dock-icon': metrics.icon,
      };
      if (!states.has(node))
        for (const [key, value] of Object.entries(values))
          node.style.setProperty(key, String(value));
      else
        void motion
          .animate(node, values, {
            duration: motionSemanticRuntime.transition.durationMs,
            reducedMotion: 'user',
          })
          .finished.catch((error) => {
            if (!disposed)
              bar.dispatchEvent(
                new CustomEvent('motion-error', {
                  detail: { error },
                  bubbles: true,
                  composed: true,
                }),
              );
          });
      states.set(node, state);
      node.dataset.dockState = state;
    });
    fit();
  };
  const move = (event: PointerEvent) => {
    if (event.pointerType !== 'mouse' && event.pointerType !== 'pen') return;
    const node = target(event);
    const value = enabled(node) ? (node.dataset.dockValue ?? null) : null;
    if (pointer !== value) {
      pointer = value;
      update();
    }
  };
  const leave = () => {
    pointer = null;
    update();
  };
  const focus = (event: FocusEvent) => {
    const node = target(event);
    focused =
      enabled(node) && node.matches(':focus-visible') ? (node.dataset.dockValue ?? null) : null;
    update();
  };
  const blur = () => {
    focused = null;
    update();
  };
  bar.addEventListener('pointermove', move);
  bar.addEventListener('pointerleave', leave);
  bar.addEventListener('focusin', focus);
  bar.addEventListener('focusout', blur);
  update();
  return {
    update,
    dispose() {
      disposed = true;
      observer.disconnect();
      motion.dispose();
      material();
      shape.destroy();
      bar.removeEventListener('pointermove', move);
      bar.removeEventListener('pointerleave', leave);
      bar.removeEventListener('focusin', focus);
      bar.removeEventListener('focusout', blur);
      for (const node of states.keys()) {
        for (const key of ['--_dock-size', '--_dock-radius', '--_dock-icon'])
          node.style.removeProperty(key);
        delete node.dataset.dockState;
      }
      states.clear();
    },
  };
}
