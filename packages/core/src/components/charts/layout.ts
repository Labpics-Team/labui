import { chartsProfile as p } from '@labpics/ui-tokens';
import {
  type LabChartColor,
  type LabChartData,
  type LabChartDatum,
  type LabChartDomain,
  assertChartData,
} from './contract.js';

interface ChartPaint {
  key: string;
  role: string;
  strokeRole?: string;
  fill?: boolean;
  opacity?: number;
  width?: number;
  gradient?: boolean;
  dash?: string;
  point?: number;
}
export type ChartShape = ChartPaint &
  (
    | { kind: 'path'; d: string }
    | { kind: 'line'; x: number; y: number; x2: number; y2: number }
    | { kind: 'circle'; x: number; y: number; r: number }
    | { kind: 'rect'; x: number; y: number; w: number; h: number; radius?: number }
  );
function required<T>(value: T | null | undefined): T {
  if (value === undefined || value === null)
    throw new TypeError('Chart data changed during layout');
  return value;
}
export interface ChartLabel {
  key: string;
  x: number;
  y: number;
  text: string;
  anchor: 'start' | 'middle' | 'end';
}
export interface ChartPoint {
  key: string;
  x: number;
  y: number;
  text: string;
  role: string;
}
export interface ChartRow {
  key: string;
  series: string;
  label: string;
  values: string[];
}
export interface ChartScene {
  width: number;
  height: number;
  plotHeight: number;
  radial: boolean;
  shapes: ChartShape[];
  labels: ChartLabel[];
  points: ChartPoint[];
  legend: { key: string; label: string; role: string }[];
  rows: ChartRow[];
  columns: string[];
  center?: string;
  empty: boolean;
}
const palette = Object.keys(p.colors) as LabChartColor[];
const color = (value: LabChartColor | undefined, index: number) =>
  p.colors[value ?? palette[index % palette.length] ?? 'blue'].role;
const number = (v: number) => Number(v.toFixed(4));
const markKey = (...parts: string[]) => JSON.stringify(parts);
const xy = (x: number, y: number) => `${number(x)},${number(y)}`;
function extent(values: Iterable<number>, zero = false): LabChartDomain {
  let min = zero ? 0 : Number.POSITIVE_INFINITY;
  let max = zero ? 0 : Number.NEGATIVE_INFINITY;
  for (const value of values) {
    min = Math.min(min, value);
    max = Math.max(max, value);
  }
  if (min === Number.POSITIVE_INFINITY) return [0, 1];
  if (min === max) {
    const margin = Math.abs(min) * 0.1 || 1;
    const lower = min - (zero ? 0 : margin);
    const upper = max + margin;
    return [Number.isFinite(lower) ? lower : min, Number.isFinite(upper) ? upper : max];
  }
  if (!Number.isFinite(max - min))
    throw new RangeError('Chart domain exceeds the finite numeric range');
  return [min, max];
}
const scale = (value: number, domain: LabChartDomain, start: number, end: number) =>
  start + ((value - domain[0]) / (domain[1] - domain[0])) * (end - start);
const polar = (center: number, radius: number, angle: number) =>
  [center + radius * Math.cos(angle), center + radius * Math.sin(angle)] as const;
/** Full circles are two arcs; SVG treats a single arc with identical ends as empty. */
export function chartArc(
  center: number,
  outer: number,
  inner: number,
  start: number,
  end: number,
): string {
  if (end <= start || outer <= 0) return '';
  const full = end - start >= Math.PI * 2 - 1e-7;
  const stop = full ? start + Math.PI * 2 : end;
  const a = polar(center, outer, start);
  const b = polar(center, outer, stop);
  const c = polar(center, inner, stop);
  const d = polar(center, inner, start);
  const large = end - start > Math.PI ? 1 : 0;
  const outside = full
    ? `A${outer},${outer} 0 1 1 ${xy(...polar(center, outer, start + Math.PI))} A${outer},${outer} 0 1 1 ${xy(...b)}`
    : `A${outer},${outer} 0 ${large} 1 ${xy(...b)}`;
  const inside =
    inner === 0
      ? `L${center},${center}`
      : full
        ? `L${xy(...c)} A${inner},${inner} 0 1 0 ${xy(...polar(center, inner, start + Math.PI))} A${inner},${inner} 0 1 0 ${xy(...d)}`
        : `L${xy(...c)} A${inner},${inner} 0 ${large} 0 ${xy(...d)}`;
  return `M${xy(...a)} ${outside} ${inside} Z`;
}
function categories(series: readonly { points: readonly LabChartDatum[] }[]): LabChartDatum[] {
  const result = new Map<string, LabChartDatum>();
  for (const item of series)
    for (const point of item.points) {
      const previous = result.get(point.key);
      if (previous && previous.label !== point.label)
        throw new TypeError('A chart category key must keep the same label across series');
      result.set(point.key, point);
    }
  return [...result.values()];
}

/** A single deterministic scene feeds Lit and React. Hover never rebuilds data. */
export function layoutChart(data: LabChartData, locale = 'en-US'): ChartScene {
  assertChartData(data);
  const nf = new Intl.NumberFormat(locale, { maximumFractionDigits: 4 });
  const valuesFormat = new Intl.NumberFormat(locale, { maximumSignificantDigits: 21 });
  const russian = locale.toLowerCase().startsWith('ru');
  const radial = 'segments' in data || data.kind === 'radar';
  const plotHeight = radial
    ? p.radialSize
    : data.kind === 'bar'
      ? p.barPlotHeight
      : data.kind === 'column' || data.kind === 'candlestick'
        ? p.columnPlotHeight
        : p.linePlotHeight;
  const scene: ChartScene = {
    width: p.width,
    height: plotHeight + (radial ? 0 : p.axisHeight),
    plotHeight,
    radial,
    shapes: [],
    labels: [],
    points: [],
    legend: [],
    rows: [],
    columns: [russian ? 'Значение' : 'Value'],
    empty: true,
  };
  const point = (
    key: string,
    series: string,
    label: string,
    values: number[],
    role: string,
    x: number,
    y: number,
  ): number => {
    const formatted = values.map((value) => valuesFormat.format(value));
    const index = scene.points.length;
    scene.points.push({
      key,
      x,
      y,
      role,
      text: [series, label, ...formatted].filter(Boolean).join(' · '),
    });
    scene.rows.push({ key, series, label, values: formatted });
    return index;
  };
  if ('segments' in data) {
    let total = 0;
    for (const item of data.segments) total += item.value;
    if (!Number.isFinite(total))
      throw new RangeError('Chart total exceeds the finite numeric range');
    if (data.kind === 'donut') scene.center = valuesFormat.format(total);
    const half = 'half' in data && data.half;
    if (half) {
      scene.height = p.radialSize / 2;
      scene.plotHeight = scene.height;
    }
    let start = half ? Math.PI : -Math.PI / 2;
    const sweep = half ? Math.PI : Math.PI * 2;
    data.segments.forEach((item, index) => {
      const role = color(item.color, index);
      scene.legend.push({ key: item.key, label: item.label, role });
      let outer = p.radialSize / 2;
      let inner =
        data.kind === 'pie' ? 0 : outer * (item.emphasized ? p.donutEmphasizedInner : p.donutInner);
      let end: number;
      if (data.kind === 'ring' && 'maximum' in item) {
        const thickness = Math.min(p.ringWidth, outer / (data.segments.length + 1));
        outer -= index * thickness;
        inner = outer - thickness;
        start = -Math.PI / 2;
        end = start + (Math.PI * 2 * item.value) / Number(item.maximum);
      } else end = start + (total ? (item.value / total) * sweep : 0);
      const middle = (start + end) / 2;
      const [x, y] = polar(p.radialSize / 2, (inner + outer) / 2, middle);
      const pi = point(
        item.key,
        '',
        item.label,
        'maximum' in item ? [item.value, Number(item.maximum)] : [item.value],
        role,
        x,
        y,
      );
      const d = chartArc(p.radialSize / 2, outer, inner, start, end);
      if (d)
        scene.shapes.push({
          kind: 'path',
          key: item.key,
          d,
          role,
          strokeRole: p.roles.surface,
          fill: true,
          point: pi,
          width: p.segmentGap,
        });
      if (data.kind !== 'ring') start = end;
    });
    if (data.kind === 'ring') scene.columns.push(russian ? 'Максимум' : 'Maximum');
    scene.empty = total === 0;
    return scene;
  }
  if (data.kind === 'radar') {
    const center = p.radialSize / 2;
    const radius = center - p.radarPadding;
    for (let level = 1; level <= 5; level++) {
      const vertices = data.axes.map((_, i) =>
        polar(center, (radius * level) / 5, -Math.PI / 2 + (i * Math.PI * 2) / data.axes.length),
      );
      scene.shapes.push({
        key: `grid-${level}`,
        kind: 'path',
        d: `M${vertices.map((v) => xy(...v)).join(' L')} Z`,
        role: p.roles.grid,
        width: p.gridStroke,
      });
    }
    data.axes.forEach((axis, index) => {
      const angle = -Math.PI / 2 + (index * Math.PI * 2) / data.axes.length;
      const [x, y] = polar(center, radius, angle);
      scene.shapes.push({
        key: `axis-${axis.key}`,
        kind: 'line',
        x: center,
        y: center,
        x2: x,
        y2: y,
        role: p.roles.grid,
        width: 1,
      });
      const [tx, ty] = polar(center, radius + 16, angle);
      scene.labels.push({
        key: axis.key,
        x: Math.max(64, Math.min(p.width - 64, tx)),
        y: ty,
        text: axis.label,
        anchor: 'middle',
      });
    });
    data.series.forEach((series, si) => {
      const role = color(series.color, si);
      scene.legend.push({ key: series.key, label: series.label, role });
      const vertices = series.values.map((value, i) =>
        polar(
          center,
          (radius * value) / required(data.axes[i]).maximum,
          -Math.PI / 2 + (i * Math.PI * 2) / data.axes.length,
        ),
      );
      const path = `M${vertices.map((v) => xy(...v)).join(' L')} Z`;
      scene.shapes.push({
        key: `${series.key}-fill`,
        kind: 'path',
        d: path,
        role,
        fill: true,
        gradient: true,
      });
      scene.shapes.push({
        key: `${series.key}-line`,
        kind: 'path',
        d: path,
        role,
        width: p.lineWidth,
        ...(si === 0 ? {} : { dash: '2 4', opacity: 0.5 }),
      });
      vertices.forEach(([x, y], i) => {
        const axis = required(data.axes[i]);
        const pi = point(
          markKey(series.key, axis.key),
          series.label,
          axis.label,
          [required(series.values[i])],
          role,
          x,
          y,
        );
        scene.shapes.push({
          key: markKey(series.key, axis.key),
          kind: 'circle',
          x,
          y,
          r: p.pointRadius,
          role,
          point: pi,
          width: p.pointStroke,
        });
      });
    });
    scene.empty = data.series.length === 0;
    return scene;
  }
  const hasY = data.kind === 'bar' || data.kind === 'column' || data.kind === 'candlestick';
  const left = p.padding;
  const right = p.width - p.padding - (hasY ? p.axisHeight : 0);
  const top = p.padding;
  const bottom = plotHeight - p.padding;
  const category =
    data.kind === 'candlestick'
      ? data.points
      : data.kind === 'scatter'
        ? []
        : categories(data.series);
  const categoryIndex = new Map(category.map((item, i) => [item.key, i]));
  const numeric: number[] = [];
  const xs: number[] = [];
  if (data.kind === 'candlestick')
    for (const item of data.points) numeric.push(item.low, item.high);
  else
    for (const series of data.series)
      for (const item of series.points) {
        if ('value' in item) {
          if (item.value !== null) numeric.push(item.value);
        } else if ('x' in item) {
          xs.push(item.x);
          numeric.push(item.y);
        } else numeric.push(item.low, item.high);
      }
  const yDomain =
    data.kind === 'scatter'
      ? (data.yDomain ?? extent(numeric))
      : (data.domain ?? extent(numeric, data.kind === 'bar'));
  const xDomain =
    data.kind === 'scatter'
      ? (data.xDomain ?? extent(xs))
      : ([0, Math.max(1, category.length - 1)] as const);
  const y = (value: number) => scale(value, yDomain, bottom, top);
  const x = (index: number) =>
    category.length <= 1 ? (left + right) / 2 : scale(index, [0, category.length - 1], left, right);
  const baseline = y(Math.max(yDomain[0], Math.min(0, yDomain[1])));
  if (data.kind === 'line' || data.kind === 'scatter') {
    for (let gx = 0; gx <= right + p.padding; gx += p.gridSize)
      scene.shapes.push({
        key: `gx-${gx}`,
        kind: 'line',
        x: gx,
        y: 0,
        x2: gx,
        y2: plotHeight,
        role: p.roles.grid,
        width: p.gridStroke,
      });
    for (let gy = 0; gy <= plotHeight; gy += p.gridSize)
      scene.shapes.push({
        key: `gy-${gy}`,
        kind: 'line',
        x: 0,
        y: gy,
        x2: right + p.padding,
        y2: gy,
        role: p.roles.grid,
        width: p.gridStroke,
      });
  }
  if (hasY) {
    scene.shapes.push({
      key: 'axis-y',
      kind: 'line',
      x: right + p.padding / 2,
      y: 0,
      x2: right + p.padding / 2,
      y2: plotHeight,
      role: p.roles.grid,
      width: 1,
    });
    for (let i = 0; i < 5; i++) {
      const value = yDomain[0] + ((yDomain[1] - yDomain[0]) * i) / 4;
      scene.labels.push({
        key: `y-${i}`,
        x: p.width - 4,
        y: y(value),
        text: nf.format(value),
        anchor: 'end',
      });
    }
  }
  if (data.kind === 'scatter') {
    for (let i = 0; i < 5; i++)
      scene.labels.push({
        key: `x-${i}`,
        x: left + ((right - left) * i) / 4,
        y: plotHeight + p.axisHeight / 2,
        text: nf.format(xDomain[0] + ((xDomain[1] - xDomain[0]) * i) / 4),
        anchor: 'middle',
      });
  } else {
    let longest = 1;
    for (const item of category) longest = Math.max(longest, Math.min(13, item.label.length));
    const labelWidth = longest * p.axis.fontSize * 0.65 + 12;
    const count = Math.min(
      category.length,
      6,
      Math.max(2, Math.floor((right - left) / (labelWidth * 1.5)) + 1),
    );
    const ticks = new Set(
      Array.from({ length: count }, (_, i) =>
        Math.round((i * (category.length - 1)) / Math.max(1, count - 1)),
      ),
    );
    category.forEach((item, i) => {
      if (ticks.has(i))
        scene.labels.push({
          key: `x-${item.key}`,
          x: x(i),
          y: plotHeight + p.axisHeight / 2,
          text: item.label,
          anchor: i === 0 ? 'start' : i === category.length - 1 ? 'end' : 'middle',
        });
    });
  }
  if (data.kind === 'candlestick') {
    scene.columns = russian
      ? ['Открытие', 'Максимум', 'Минимум', 'Закрытие']
      : ['Open', 'High', 'Low', 'Close'];
    data.points.forEach((item, i) => {
      const role = item.close >= item.open ? p.roles.positive : p.roles.negative;
      const px = x(i);
      const py = y(item.open / 2 + item.close / 2);
      const pi = point(
        item.key,
        '',
        item.label,
        [item.open, item.high, item.low, item.close],
        role,
        px,
        py,
      );
      scene.shapes.push({
        key: markKey('candle', item.key, 'wick'),
        kind: 'line',
        x: px,
        y: y(item.low),
        x2: px,
        y2: y(item.high),
        role,
        width: 1,
        opacity: 0.32,
      });
      scene.shapes.push({
        key: markKey('candle', item.key, 'body'),
        kind: 'rect',
        x: px - p.candleWidth / 2,
        y: Math.min(y(item.open), y(item.close)),
        w: p.candleWidth,
        h: Math.max(1, Math.abs(y(item.open) - y(item.close))),
        radius: p.candleWidth / 2,
        role,
        fill: true,
        point: pi,
      });
    });
  } else {
    if (data.kind === 'column') scene.columns = russian ? ['Минимум', 'Максимум'] : ['Low', 'High'];
    if (data.kind === 'scatter') scene.columns = ['X', 'Y'];
    data.series.forEach((series, si) => {
      const role = color(series.color, si);
      scene.legend.push({ key: series.key, label: series.label, role });
      const before = scene.shapes.length;
      let path = '';
      let area = '';
      let segmentStart: number | undefined;
      let lastX = 0;
      const flushSegment = () => {
        if (segmentStart !== undefined)
          area += ` L${xy(lastX, baseline)} L${xy(segmentStart, baseline)} Z `;
        segmentStart = undefined;
      };
      const values = new Map(series.points.map((item) => [item.key, item]));
      const ordered =
        data.kind === 'line'
          ? category.map((item) => values.get(item.key) ?? { ...item, value: null })
          : series.points;
      for (const item of ordered) {
        const key = markKey(series.key, item.key);
        if ('value' in item && item.value === null) {
          flushSegment();
          scene.rows.push({ key, series: series.label, label: item.label, values: ['—'] });
          continue;
        }
        let px =
          'x' in item
            ? scale(item.x, xDomain, left, right)
            : x(required(categoryIndex.get(item.key)));
        if (data.kind === 'bar' || data.kind === 'column')
          px +=
            (si - (data.series.length - 1) / 2) *
            Math.min(
              p.barWidth + 2,
              (right - left) / Math.max(1, category.length) / data.series.length,
            );
        if ('value' in item) {
          const py = y(required(item.value));
          const pi = point(key, series.label, item.label, [required(item.value)], role, px, py);
          if (data.kind === 'bar') {
            const width = Math.min(
              p.barWidth,
              ((right - left) / Math.max(1, category.length) / data.series.length) * 0.75,
            );
            scene.shapes.push({
              key,
              kind: 'rect',
              x: px - width / 2,
              y: Math.min(py, baseline),
              w: width,
              h: Math.max(0, Math.abs(py - baseline)),
              radius: width / 2,
              role,
              fill: true,
              point: pi,
            });
          } else if (data.kind === 'line') {
            const command = segmentStart === undefined ? 'M' : 'L';
            path += `${command}${xy(px, py)} `;
            area += `${command}${xy(px, py)} `;
            if (segmentStart === undefined) segmentStart = px;
            lastX = px;
            scene.shapes.push({
              key,
              kind: 'circle',
              x: px,
              y: py,
              r: p.pointRadius,
              role,
              width: p.pointStroke,
              opacity: data.dots === false ? 0 : 1,
              point: pi,
            });
          }
        } else if ('x' in item) {
          const py = y(item.y);
          const pi = point(key, series.label, item.label, [item.x, item.y], role, px, py);
          scene.shapes.push({
            key,
            kind: 'circle',
            x: px,
            y: py,
            r: p.pointRadius,
            role,
            fill: true,
            point: pi,
          });
        } else {
          const py = y(item.low / 2 + item.high / 2);
          const pi = point(key, series.label, item.label, [item.low, item.high], role, px, py);
          scene.shapes.push({
            key,
            kind: 'rect',
            x: px - p.columnWidth / 2,
            y: y(item.high),
            w: p.columnWidth,
            h: Math.max(1, y(item.low) - y(item.high)),
            radius: p.columnWidth / 2,
            role,
            fill: true,
            opacity: item.muted ? 0.12 : 1,
            point: pi,
          });
        }
      }
      flushSegment();
      if (data.kind === 'line' && path) {
        // Area/line precede the markers so pointer targets keep their hit boxes.
        const layers: ChartShape[] = [];
        if (data.area !== false)
          layers.push({
            key: `${series.key}-area`,
            kind: 'path',
            d: area,
            role,
            fill: true,
            gradient: true,
          });
        layers.push({
          key: `${series.key}-line`,
          kind: 'path',
          d: path,
          role,
          width: p.lineWidth,
          ...(si === 0 ? {} : { dash: '2 4', opacity: 0.5 }),
        });
        scene.shapes.splice(before, 0, ...layers);
      }
    });
  }
  scene.empty = numeric.length === 0;
  return scene;
}
