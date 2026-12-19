import type { chartsProfile } from '@labpics/ui-tokens';

export type LabChartColor = keyof typeof chartsProfile.colors;
export type LabChartDomain = readonly [minimum: number, maximum: number];
export interface LabChartDatum {
  readonly key: string;
  readonly label: string;
}
export interface LabChartPoint extends LabChartDatum {
  readonly value: number | null;
}
export interface LabChartRange extends LabChartDatum {
  readonly low: number;
  readonly high: number;
  readonly muted?: boolean;
}
export interface LabChartXY extends LabChartDatum {
  readonly x: number;
  readonly y: number;
}
export interface LabChartCandle extends LabChartRange {
  readonly open: number;
  readonly close: number;
}
export interface LabChartSegment extends LabChartDatum {
  readonly value: number;
  readonly color?: LabChartColor;
  readonly emphasized?: boolean;
}
export interface LabChartRing extends LabChartSegment {
  readonly maximum: number;
}
export interface LabChartSeries<T> extends LabChartDatum {
  readonly points: readonly T[];
  readonly color?: LabChartColor;
}
export interface LabChartAxis extends LabChartDatum {
  readonly maximum: number;
}
export interface LabChartRadarSeries extends LabChartDatum {
  readonly values: readonly number[];
  readonly color?: LabChartColor;
}

/** The visual kind determines the data contract: intervals cannot silently turn
 * into zero-based bars and OHLC fields cannot be mistaken for ordinary values. */
export type LabChartData =
  | {
      readonly kind: 'line' | 'bar';
      readonly series: readonly LabChartSeries<LabChartPoint>[];
      readonly domain?: LabChartDomain;
      readonly dots?: boolean;
      readonly area?: boolean;
    }
  | {
      readonly kind: 'column';
      readonly series: readonly LabChartSeries<LabChartRange>[];
      readonly domain?: LabChartDomain;
    }
  | {
      readonly kind: 'scatter';
      readonly series: readonly LabChartSeries<LabChartXY>[];
      readonly xDomain?: LabChartDomain;
      readonly yDomain?: LabChartDomain;
    }
  | {
      readonly kind: 'candlestick';
      readonly points: readonly LabChartCandle[];
      readonly domain?: LabChartDomain;
    }
  | {
      readonly kind: 'pie' | 'donut';
      readonly segments: readonly LabChartSegment[];
      readonly half?: boolean;
    }
  | { readonly kind: 'ring'; readonly segments: readonly LabChartRing[] }
  | {
      readonly kind: 'radar';
      readonly axes: readonly LabChartAxis[];
      readonly series: readonly LabChartRadarSeries[];
    };

function finite(value: number, name: string): void {
  if (!Number.isFinite(value)) throw new TypeError(`${name} must be finite`);
}
function unique(values: readonly LabChartDatum[], name: string): void {
  const keys = new Set<string>();
  for (const value of values) {
    if (!value.key || keys.has(value.key))
      throw new TypeError(`${name} keys must be non-empty and unique`);
    keys.add(value.key);
  }
}
function domain(value?: LabChartDomain): void {
  if (
    value &&
    (!Number.isFinite(value[0]) ||
      !Number.isFinite(value[1]) ||
      value[0] >= value[1] ||
      !Number.isFinite(value[1] - value[0]))
  )
    throw new RangeError('Chart domain requires finite minimum < maximum');
}
function ranges(points: readonly LabChartRange[]): void {
  unique(points, 'Point');
  for (const point of points) {
    finite(point.low, 'low');
    finite(point.high, 'high');
    if (point.low > point.high) throw new RangeError('Chart interval requires low <= high');
  }
}
export function assertChartData(data: LabChartData): void {
  if ('domain' in data) domain(data.domain);
  if ('segments' in data) {
    unique(data.segments, 'Segment');
    for (const item of data.segments) {
      finite(item.value, 'value');
      if (item.value < 0) throw new RangeError('Radial chart values must be non-negative');
      if (
        'maximum' in item &&
        (typeof item.maximum !== 'number' ||
          !Number.isFinite(item.maximum) ||
          item.maximum <= 0 ||
          item.value > item.maximum)
      )
        throw new RangeError('Ring requires 0 <= value <= positive maximum');
    }
    return;
  }
  if (data.kind === 'candlestick') {
    ranges(data.points);
    for (const item of data.points) {
      finite(item.open, 'open');
      finite(item.close, 'close');
      if (Math.min(item.open, item.close) < item.low || Math.max(item.open, item.close) > item.high)
        throw new RangeError('Candle open/close must lie within low/high');
    }
    return;
  }
  if (data.kind === 'radar') {
    unique(data.axes, 'Axis');
    unique(data.series, 'Series');
    if (data.axes.length < 3) throw new RangeError('Radar requires at least three axes');
    for (const axis of data.axes)
      if (!Number.isFinite(axis.maximum) || axis.maximum <= 0)
        throw new RangeError('Radar maximum must be positive and finite');
    for (const series of data.series) {
      if (series.values.length !== data.axes.length)
        throw new RangeError('Radar requires one value per axis');
      series.values.forEach((value, index) => {
        finite(value, 'Radar value');
        const axis = data.axes[index];
        if (!axis || value < 0 || value > axis.maximum)
          throw new RangeError('Radar value must lie within its axis');
      });
    }
    return;
  }
  unique(data.series, 'Series');
  if (data.kind === 'scatter') {
    domain(data.xDomain);
    domain(data.yDomain);
  }
  for (const series of data.series) {
    unique(series.points, 'Point');
    for (const point of series.points) {
      if ('value' in point) {
        if (point.value !== null) finite(point.value, 'value');
      } else if ('x' in point) {
        finite(point.x, 'x');
        finite(point.y, 'y');
      } else {
        finite(point.low, 'low');
        finite(point.high, 'high');
        if (point.low > point.high) throw new RangeError('Chart interval requires low <= high');
      }
    }
  }
}
