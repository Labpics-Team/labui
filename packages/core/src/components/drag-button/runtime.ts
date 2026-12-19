import { dragButtonProfile as p } from '@labpics/ui-tokens';
import type { LabDragConfirmDetails } from './contract.js';

/** A native button owns keyboard/AT activation. A completed pointer gesture
 * invokes the same command once; an incomplete or cancelled drag invokes none. */
export function attachDragConfirmation(
  track: HTMLElement,
  handle: HTMLElement,
  enabled: () => boolean,
  confirm: (details: LabDragConfirmDetails) => void,
): () => void {
  let pointer: number | undefined;
  let start = 0;
  let distance = 0;
  let travel = 0;
  let direction = 1;
  let dragged = false;
  let suppressClick = false;
  const reset = () => {
    if (pointer !== undefined && handle.hasPointerCapture(pointer))
      handle.releasePointerCapture(pointer);
    pointer = undefined;
    track.removeAttribute('data-dragging');
    track.style.removeProperty('--_lab-drag-offset');
    track.style.removeProperty('--_lab-drag-progress');
  };
  const down = (event: PointerEvent) => {
    if (!enabled() || event.button !== 0 || !event.isPrimary) return;
    const padding = Number.parseFloat(getComputedStyle(track).paddingInlineStart);
    travel = Math.max(
      0,
      track.getBoundingClientRect().width - handle.getBoundingClientRect().width - padding * 2,
    );
    if (!travel) return;
    pointer = event.pointerId;
    direction = getComputedStyle(track).direction === 'rtl' ? -1 : 1;
    start = event.clientX;
    distance = 0;
    dragged = false;
    suppressClick = false;
    handle.setPointerCapture(pointer);
  };
  const move = (event: PointerEvent) => {
    if (event.pointerId !== pointer) return;
    if (!enabled()) {
      reset();
      return;
    }
    const delta = direction * (event.clientX - start);
    if (Math.abs(delta) > p.dragThreshold) dragged = true;
    distance = Math.max(0, Math.min(travel, delta));
    if (!dragged) return;
    track.setAttribute('data-dragging', '');
    track.style.setProperty('--_lab-drag-offset', `${direction * distance}px`);
    track.style.setProperty('--_lab-drag-progress', String(distance / travel));
  };
  const up = (event: PointerEvent) => {
    if (event.pointerId !== pointer) return;
    const complete = dragged && distance >= travel - p.completionTolerance && enabled();
    suppressClick = dragged;
    reset();
    if (complete) confirm({ source: 'drag' });
  };
  const cancel = (event: PointerEvent) => {
    if (event.pointerId !== pointer) return;
    suppressClick = true;
    reset();
  };
  const click = (event: MouseEvent) => {
    if (suppressClick && event.detail !== 0) {
      suppressClick = false;
      event.preventDefault();
      return;
    }
    suppressClick = false;
    if (!event.defaultPrevented && enabled()) confirm({ source: 'activation' });
  };
  const key = (event: KeyboardEvent) => {
    if (event.key === 'Escape' && pointer !== undefined) {
      suppressClick = true;
      reset();
    }
  };
  handle.addEventListener('pointerdown', down);
  handle.addEventListener('pointermove', move);
  handle.addEventListener('pointerup', up);
  handle.addEventListener('pointercancel', cancel);
  handle.addEventListener('lostpointercapture', cancel);
  handle.addEventListener('click', click);
  handle.addEventListener('keydown', key);
  return () => {
    reset();
    handle.removeEventListener('pointerdown', down);
    handle.removeEventListener('pointermove', move);
    handle.removeEventListener('pointerup', up);
    handle.removeEventListener('pointercancel', cancel);
    handle.removeEventListener('lostpointercapture', cancel);
    handle.removeEventListener('click', click);
    handle.removeEventListener('keydown', key);
  };
}
