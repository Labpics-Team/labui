import { sliderProfile as p } from '@labpics/ui-tokens';
import * as slider from '@zag-js/slider';
import { rendererOwnedForm } from '../../behaviors/native-form.js';
import type { MachineModule, SchemaOf } from '../../behaviors/types.js';
import {
  type LabSliderOrientation,
  type LabSliderSize,
  type LabSliderVariant,
  circularSliderDrag,
  circularSliderPercent,
} from './contract.js';

const formMachine = rendererOwnedForm(slider).machine;
const actions = formMachine.implementations?.actions;

/** A setter supplies a value, not the end of a gesture. The pointer adapter
 * owns release/cancel; Zag still commits keyboard gestures. */
export const sliderBehavior: MachineModule<SchemaOf<slider.Service>, slider.Api> = {
  connect: slider.connect,
  machine: {
    ...formMachine,
    implementations: {
      ...formMachine.implementations,
      actions: {
        ...actions,
        invokeOnChangeEnd(params) {
          if (params.event.type !== 'SET_VALUE') actions?.invokeOnChangeEnd?.(params);
        },
      },
    },
  },
};

interface SliderPointerOptions {
  api: slider.Api;
  variant: LabSliderVariant;
  orientation: LabSliderOrientation;
  size: LabSliderSize;
  interactive: boolean;
  onEnd(): void;
}

/** Adapt only the author's painted coordinates. Zag still constrains, snaps and owns every value. */
export function bindSliderPointer(
  control: HTMLElement,
  read: () => SliderPointerOptions,
): () => void {
  let release: (() => void) | undefined;
  const down = (event: PointerEvent) => {
    const options = read();
    if (
      !options.interactive ||
      event.button !== 0 ||
      !event.isPrimary ||
      options.api.value.length === 0
    )
      return;
    const track = control.querySelector<HTMLElement>('.lab-slider-track');
    if (!track) return;
    const rect = track.getBoundingClientRect();
    const rtl = getComputedStyle(control).direction === 'rtl';
    const horizontal = options.orientation === 'horizontal';
    const linear = options.variant === 'linear';
    const circular = options.variant === 'circular';
    const axisLength = (box: DOMRect) => (horizontal ? box.width : box.height);
    const coordinate = (point: PointerEvent) =>
      !horizontal ? -point.clientY : rtl ? -point.clientX : point.clientX;
    const railStart = !horizontal ? -rect.bottom : rtl ? -rect.right : rect.left;
    const clamp = (percent: number) => Math.max(0, Math.min(1, percent));
    const percentAt = (point: PointerEvent) => {
      if (circular)
        return circularSliderPercent(
          point.clientX - rect.left,
          point.clientY - rect.top,
          rect.width,
          rect.height,
        );
      const position = coordinate(point) - railStart;
      const rem =
        Number.parseFloat(getComputedStyle(control.ownerDocument.documentElement).fontSize) || 16;
      const inset = ((p.large.paddingEnd + p.large.indicatorWidth / 2) * rem) / 16;
      const length = axisLength(rect);
      return position <= inset
        ? 0
        : position >= length - inset
          ? 1
          : clamp((position + inset) / length);
    };
    const target =
      event.target instanceof Element
        ? event.target.closest<HTMLElement>('.lab-slider-thumb')
        : null;
    const exemplar = linear
      ? (target ?? track.querySelector<HTMLElement>('.lab-slider-thumb'))
      : null;
    const thumbSize = exemplar ? axisLength(exemplar.getBoundingClientRect()) : 0;
    const span = axisLength(rect) - thumbSize;
    const raw = linear
      ? span > 0
        ? clamp((coordinate(event) - railStart - thumbSize / 2) / span)
        : null
      : percentAt(event);
    if (raw === null) {
      event.preventDefault();
      event.stopImmediatePropagation();
      return;
    }
    const indices = options.api.value.map((_value, index) => index);
    const distance = (index: number) => {
      const delta = Math.abs(options.api.getThumbPercent(index) - raw);
      return options.variant === 'circular' ? Math.min(delta, 1 - delta) : delta;
    };
    const index = target
      ? Number(target.dataset.index)
      : indices.reduce((best, index) => (distance(index) < distance(best) ? index : best), 0);
    if (!indices.includes(index)) return;
    release?.();
    event.preventDefault();
    event.stopImmediatePropagation();
    const thumb = control.querySelector<HTMLElement>(`.lab-slider-thumb[data-index="${index}"]`);
    thumb?.focus({ preventScroll: true });
    const previous = options.api.getThumbPercent(index);
    let angle = raw;
    let lastPointer = coordinate(event);
    let progress = target && (linear || circular) ? previous : raw;
    if (circular && !target && raw < 0.00001 && previous > 0.5) progress = 1;
    control.setAttribute('data-pointer-active', '');
    control.setPointerCapture(event.pointerId);
    const set = (percent: number) => read().api.setThumbPercent(index, percent);
    if (!target || (!linear && !circular)) set(progress);
    const doc = control.ownerDocument;
    const move = (next: PointerEvent) => {
      if (next.pointerId !== event.pointerId) return;
      if (!read().interactive) {
        finish(false);
        return;
      }
      if (linear && thumb) {
        const pointer = coordinate(next);
        const delta = pointer - lastPointer;
        lastPointer = pointer;
        if (delta) {
          const travel =
            axisLength(track.getBoundingClientRect()) - axisLength(thumb.getBoundingClientRect());
          // Layout is not input. Only new pointer motion moves the accepted fraction;
          // clamping the output preserves the grab when returning from beyond an end.
          if (travel > 0) {
            progress += delta / travel;
            set(clamp(progress));
          }
        }
      } else {
        const point = percentAt(next);
        if (point === null) return;
        progress = circular ? circularSliderDrag(progress, angle, point) : point;
        angle = point;
        set(progress);
      }
      next.preventDefault();
    };
    const finish = (notify: boolean) => {
      release?.();
      if (notify && read().interactive) queueMicrotask(() => read().onEnd());
    };
    const up = (next: PointerEvent) => {
      if (next.pointerId === event.pointerId) finish(true);
    };
    const cancel = (next: PointerEvent) => {
      if (next.pointerId === event.pointerId) finish(false);
    };
    const blur = () => finish(false);
    release = () => {
      control.removeAttribute('data-pointer-active');
      doc.removeEventListener('pointermove', move, true);
      doc.removeEventListener('pointerup', up, true);
      doc.removeEventListener('pointercancel', cancel, true);
      doc.defaultView?.removeEventListener('blur', blur);
      if (control.hasPointerCapture(event.pointerId))
        control.releasePointerCapture(event.pointerId);
      release = undefined;
    };
    doc.addEventListener('pointermove', move, { capture: true, passive: false });
    doc.addEventListener('pointerup', up, true);
    doc.addEventListener('pointercancel', cancel, true);
    doc.defaultView?.addEventListener('blur', blur);
  };
  control.addEventListener('pointerdown', down, true);
  return () => {
    release?.();
    control.removeEventListener('pointerdown', down, true);
  };
}
