import { sliderProfile as p } from '@labpics/ui-tokens';

export type LabSliderVariant = 'linear' | 'circular' | 'large';
export type LabSliderOrientation = 'horizontal' | 'vertical';
/** Linear density extension; the authored geometry is the default medium density. */
export type LabSliderSize = 's' | 'm' | 'l';

export const sliderDensity = (size: LabSliderSize): number =>
  size === 's' ? 0.75 : size === 'l' ? 1.25 : 1;
export const sliderPercent = (value: number, min: number, max: number): number =>
  Number.isFinite(value) && max > min ? Math.max(0, Math.min(1, (value - min) / (max - min))) : 0;

/** The author starts at twelve o'clock and proceeds clockwise, independently of keyboard orientation. */
export function circularSliderPoint(percent: number): { x: number; y: number } {
  const center = p.circular.diameter / 2;
  const radius = center - p.circular.track / 2;
  const angle = percent * Math.PI * 2 - Math.PI / 2;
  return { x: center + Math.cos(angle) * radius, y: center + Math.sin(angle) * radius };
}

export function circularSliderPercent(
  x: number,
  y: number,
  width: number,
  height: number,
): number | null {
  const dx = x - width / 2;
  const dy = y - height / 2;
  if (Math.hypot(dx, dy) < Math.min(width, height) / 8) return null;
  return (((Math.atan2(dy, dx) / (Math.PI * 2) + 0.25) % 1) + 1) % 1;
}

/** Saturate at the seam: dragging over twelve o'clock must not jump between min and max. */
export function circularSliderDrag(current: number, previousAngle: number, angle: number): number {
  let delta = angle - previousAngle;
  if (delta > 0.5) delta -= 1;
  if (delta < -0.5) delta += 1;
  return Math.max(0, Math.min(1, current + delta));
}

export function sliderThumbStyle(
  percent: number,
  variant: LabSliderVariant,
  orientation: LabSliderOrientation,
  _size: LabSliderSize = 'm',
): Record<string, string> {
  if (variant === 'circular') {
    const point = circularSliderPoint(percent);
    return {
      insetInlineStart: 'auto',
      bottom: 'auto',
      right: 'auto',
      left: `${(point.x / p.circular.diameter) * 100}%`,
      top: `${(point.y / p.circular.diameter) * 100}%`,
      transform: 'translate(-50%, -50%)',
    };
  }
  const linear = variant === 'linear';
  const inset = (p.large.paddingEnd + p.large.indicatorWidth / 2) / 16;
  const at = linear
    ? `${percent * 100}%`
    : `clamp(${inset}rem, calc(${percent * 100}% - ${inset}rem), calc(100% - ${inset}rem))`;
  // Linear moves the thumb's start along the track, less the same fraction of
  // its own size, so its center travels between the two fully inlaid ends.
  return orientation === 'vertical'
    ? {
        insetInlineStart: 'auto',
        bottom: at,
        top: 'auto',
        right: 'auto',
        left: '50%',
        transform: `translate(-50%, ${linear ? at : '50%'})`,
      }
    : {
        insetInlineStart: at,
        top: '50%',
        bottom: 'auto',
        transform: linear
          ? `translate(calc(${percent * 2} * var(--_slider-x)), -50%)`
          : 'translate(var(--_slider-x), -50%)',
      };
}

export function circularSliderArc(values: readonly number[], min: number, max: number) {
  const start = values.length > 1 ? sliderPercent(values[0] ?? min, min, max) : 0;
  const end = sliderPercent(values.at(-1) ?? min, min, max);
  const circumference = Math.PI * (p.circular.diameter - p.circular.track);
  return { start, end, circumference, length: Math.max(0, end - start) * circumference };
}
