import { describe, expect, it } from 'vitest';
import { type LabChartData, assertChartData } from '../src/components/charts/contract.js';
import { type ChartScene, chartArc, layoutChart } from '../src/components/charts/layout.js';
import { html, renderToString } from '../src/ssr/index.js';
import '../src/components/charts/index.js';

const points = [
  { key: 'a', label: 'A', value: 0 },
  { key: 'gap', label: 'Missing', value: null },
  { key: 'b', label: 'B', value: 8 },
] as const;
function pathFor(scene: ChartScene, key?: string): string {
  const shape = key ? scene.shapes.find((shape) => shape.key === key) : scene.shapes[0];
  if (shape?.kind !== 'path') throw new Error('Expected a path');
  return shape.d;
}
describe('Charts preserve the meaning of supplied values', () => {
  it('keeps missing values distinct from zero and breaks both line and area', () => {
    const scene = layoutChart({ kind: 'line', series: [{ key: 'one', label: 'First', points }] });
    expect(scene.rows.map((row) => row.values)).toEqual([['0'], ['—'], ['8']]);
    expect(scene.points).toHaveLength(2);
    const path = pathFor(scene, 'one-line');
    expect(path.match(/M/g)).toHaveLength(2);
    expect(path).not.toContain('L');
    const area = pathFor(scene, 'one-area');
    expect(area.match(/Z/g)).toHaveLength(2);
  });
  it('draws a complete single-segment ring with two arcs and exposes its exact value', () => {
    const path = chartArc(187.5, 187.5, 140, 0, Math.PI * 2);
    expect(path.match(/A/g)).toHaveLength(4);
    expect(path).not.toMatch(/NaN|Infinity/);
    const scene = layoutChart({
      kind: 'donut',
      segments: [{ key: 'one', label: 'All', value: 100 }],
    });
    expect(scene.center).toBe('100');
    expect(pathFor(scene)).toMatch(/A/);
  });
  it('preserves intervals and OHLC, rejecting reversed or impossible observations', () => {
    const scene = layoutChart({
      kind: 'column',
      series: [
        { key: 'a', label: 'Range', points: [{ key: 'one', label: 'Today', low: -2, high: 7 }] },
      ],
    });
    expect(scene.rows[0]?.values).toEqual(['-2', '7']);
    const shape = scene.shapes.find((shape) => shape.point !== undefined);
    if (shape?.kind !== 'rect') throw new Error('Expected a column');
    expect(shape.y).toBe(24);
    expect(shape.h).toBe(220);
    expect(() =>
      assertChartData({
        kind: 'candlestick',
        points: [{ key: 'a', label: 'A', low: 2, high: 4, open: 1, close: 3 }],
      }),
    ).toThrow(/within/);
    expect(() =>
      assertChartData({
        kind: 'column',
        series: [{ key: 'a', label: 'A', points: [{ key: 'x', label: 'X', low: 3, high: 2 }] }],
      }),
    ).toThrow(/low/);
  });
  it('rejects duplicate identities, non-finite values and invalid radial ranges', () => {
    expect(() =>
      layoutChart({
        kind: 'bar',
        series: [{ key: 's', label: 'S', points: [points[0], points[0]] }],
      }),
    ).toThrow(/unique/);
    expect(() =>
      layoutChart({
        kind: 'line',
        series: [
          {
            key: 's',
            label: 'S',
            points: [{ key: 'x', label: 'X', value: Number.POSITIVE_INFINITY }],
          },
        ],
      }),
    ).toThrow(/finite/);
    expect(() =>
      layoutChart({ kind: 'ring', segments: [{ key: 'x', label: 'X', value: 2, maximum: 1 }] }),
    ).toThrow(/maximum/);
    expect(() =>
      layoutChart({ kind: 'radar', axes: [{ key: 'x', label: 'X', maximum: 1 }], series: [] }),
    ).toThrow(/three/);
  });
  it('aligns series by category identity and leaves absent observations missing', () => {
    const scene = layoutChart({
      kind: 'line',
      series: [
        { key: 'first', label: 'First', points: [points[0], points[2]] },
        { key: 'second', label: 'Second', points: [{ ...points[2], value: 4 }] },
      ],
    });
    expect(scene.rows.slice(2).map((row) => [row.label, row.values[0]])).toEqual([
      ['A', '—'],
      ['B', '4'],
    ]);
    expect(new Set(scene.shapes.map((shape) => shape.key)).size).toBe(scene.shapes.length);
  });
  it('keeps the automatic scale finite at both numeric limits', () => {
    for (const value of [Number.MAX_VALUE, -Number.MAX_VALUE]) {
      const scene = layoutChart({
        kind: 'line',
        series: [{ key: 's', label: 'S', points: [{ key: 'p', label: 'P', value }] }],
      });
      expect(scene.points).toHaveLength(1);
      expect(scene.points.every(({ x, y }) => Number.isFinite(x) && Number.isFinite(y))).toBe(true);
      expect(
        scene.shapes
          .filter((shape) => shape.kind === 'path')
          .every((shape) => !/NaN|Infinity/.test(shape.d)),
      ).toBe(true);
    }
  });
  it('preserves distinct small and precise values in the data table and keyboard readout', () => {
    const values = [0.00001, 0.00002, 1.23456789, 1.23456999];
    const scene = layoutChart({
      kind: 'line',
      series: [
        {
          key: 's',
          label: 'S',
          points: values.map((value, index) => ({ key: String(index), label: 'P', value })),
        },
      ],
    });
    expect(scene.rows.map((row) => row.values[0])).toEqual(values.map(String));
    for (const [index, value] of values.entries())
      expect(scene.points[index]?.text).toContain(String(value));
  });
  it('renders the complete data table and plot in the first SSR frame', () => {
    const data: LabChartData = { kind: 'line', series: [{ key: 'one', label: 'First', points }] };
    const output = renderToString(
      html`<lab-charts label="Observed result" .data=${data}></lab-charts>`,
    );
    expect(output).toContain('role="img"');
    expect(output).toContain('Observed result');
    expect(output).toContain('<details');
    expect(output.match(/<th\s[^>]*scope="row"/g)).toHaveLength(3);
    expect(output).toContain('Missing');
    expect(output).toContain('—');
    expect(output).not.toContain('NaN');
  });
});
