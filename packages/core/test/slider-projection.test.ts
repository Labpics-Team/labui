import { describe, expect, it } from 'vitest';
import {
  circularSliderArc,
  circularSliderDrag,
  circularSliderPercent,
  circularSliderPoint,
  sliderThumbStyle,
} from '../src/components/slider/contract.js';

describe('author slider projection', () => {
  it('places the quarter points on the author ring rather than on its bounding square', () => {
    expect(circularSliderPoint(0)).toEqual({ x: 48, y: 2 });
    expect(circularSliderPoint(0.25)).toEqual({ x: 94, y: 48 });
    expect(circularSliderPoint(0.5).x).toBeCloseTo(48);
    expect(circularSliderPoint(0.5).y).toBe(94);
    expect(circularSliderPoint(0.75).x).toBe(2);
    expect(circularSliderPercent(94, 48, 96, 96)).toBe(0.25);
    expect(circularSliderPercent(48, 94, 96, 96)).toBe(0.5);
    expect(circularSliderPercent(48, 48, 96, 96)).toBeNull();
  });
  it('saturates a continuous drag at the shared minimum/maximum point', () => {
    expect(circularSliderDrag(0.98, 0.98, 0.02)).toBe(1);
    expect(circularSliderDrag(0.02, 0.02, 0.98)).toBe(0);
    expect(circularSliderDrag(1, 0.02, 0.99)).toBeCloseTo(0.97);
  });
  it('projects a range and a complete turn without collapsing zero and maximum', () => {
    const range = circularSliderArc([25, 75], 0, 100);
    expect(range.start).toBe(0.25);
    expect(range.length / range.circumference).toBe(0.5);
    expect(circularSliderArc([100], 0, 100).length).toBe(range.circumference);
    expect(circularSliderArc([0], 0, 100).length).toBe(0);
  });
  it('keeps circular geometry separate from keyboard orientation and large separate from density', () => {
    expect(sliderThumbStyle(0.25, 'circular', 'horizontal')).toEqual(
      sliderThumbStyle(0.25, 'circular', 'vertical'),
    );
    expect(sliderThumbStyle(0.5, 'large', 'horizontal', 's')).toEqual(
      sliderThumbStyle(0.5, 'large', 'horizontal', 'l'),
    );
  });
});
