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
  sliderDensity,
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
    const percentAt = (point: PointerEvent): number | null => {
      if (options.variant === 'circular')
        return circularSliderPercent(
          point.clientX - rect.left,
          point.clientY - rect.top,
          rect.width,
          rect.height,
        );
      const length = horizontal ? rect.width : rect.height;
      let position = horizontal ? point.clientX - rect.left : rect.bottom - point.clientY;
      if (horizontal && rtl) position = length - position;
      const rem =
        Number.parseFloat(getComputedStyle(control.ownerDocument.documentElement).fontSize) || 16;
      const radius =
        ((options.variant === 'large'
          ? p.large.paddingEnd + p.large.indicatorWidth / 2
          : (p.thumb * sliderDensity(options.size)) / 2) *
          rem) /
        16;
      return position <= radius
        ? 0
        : position >= length - radius
          ? 1
          : Math.max(0, Math.min(1, (position + radius) / length));
    };
    const raw = percentAt(event);
    if (raw === null) {
      event.preventDefault();
      event.stopImmediatePropagation();
      return;
    }
    const target =
      event.target instanceof Element
        ? event.target.closest<HTMLElement>('.lab-slider-thumb')
        : null;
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
    control
      .querySelector<HTMLElement>(`.lab-slider-thumb[data-index="${index}"]`)
      ?.focus({ preventScroll: true });
    const previous = options.api.getThumbPercent(index);
    let angle = raw;
    let progress = target && options.variant === 'circular' ? previous : raw;
    if (options.variant === 'circular' && !target && raw < 0.00001 && previous > 0.5) progress = 1;
    control.setAttribute('data-pointer-active', '');
    control.setPointerCapture(event.pointerId);
    const set = (percent: number) => read().api.setThumbPercent(index, percent);
    if (!target || options.variant !== 'circular') set(progress);
    const doc = control.ownerDocument;
    const move = (next: PointerEvent) => {
      if (next.pointerId !== event.pointerId) return;
      if (!read().interactive) {
        finish(false);
        return;
      }
      const point = percentAt(next);
      if (point === null) return;
      progress =
        options.variant === 'circular' ? circularSliderDrag(progress, angle, point) : point;
      angle = point;
      set(progress);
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
