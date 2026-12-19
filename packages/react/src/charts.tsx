'use client';
import type { LabChartData } from '@labpics/ui-core/charts/contract';
import { type ChartShape, layoutChart } from '@labpics/ui-core/charts/layout';
import {
  type HTMLAttributes,
  type KeyboardEvent,
  forwardRef,
  useId,
  useMemo,
  useState,
} from 'react';
import '@labpics/ui-core/charts.css';

export interface ChartsProps extends HTMLAttributes<HTMLElement> {
  data: LabChartData;
  label: string;
  description?: string;
  locale?: string;
  centerLabel?: string;
  centerValue?: string;
  showLegend?: boolean;
}
function Mark({ shape, active, id }: { shape: ChartShape; active: boolean; id: string }) {
  const fill = shape.gradient
    ? `url(#${id}-${shape.role})`
    : shape.fill
      ? 'currentColor'
      : shape.kind === 'circle'
        ? 'var(--lab-bg-tertiary)'
        : 'none';
  const stroke = shape.strokeRole
    ? `var(--lab-${shape.strokeRole})`
    : shape.fill
      ? 'none'
      : 'currentColor';
  const props = {
    className: 'lab-chart-mark',
    'data-shape': shape.kind,
    'data-point': shape.point,
    'data-active': active || undefined,
    style: { color: `var(--lab-${shape.role})`, opacity: active ? 1 : (shape.opacity ?? 1) },
    fill,
    stroke,
    strokeWidth: shape.width ?? 0,
  };
  if (shape.kind === 'path')
    return <path {...props} d={shape.d} strokeLinejoin="round" strokeDasharray={shape.dash} />;
  if (shape.kind === 'line')
    return <line {...props} x1={shape.x} y1={shape.y} x2={shape.x2} y2={shape.y2} />;
  if (shape.kind === 'circle') return <circle {...props} cx={shape.x} cy={shape.y} r={shape.r} />;
  return (
    <rect {...props} x={shape.x} y={shape.y} width={shape.w} height={shape.h} rx={shape.radius} />
  );
}
export const Charts = forwardRef<HTMLElement, ChartsProps>(function Charts(
  {
    data,
    label,
    description = '',
    locale = 'en-US',
    centerLabel,
    centerValue,
    showLegend = true,
    ...rest
  },
  ref,
) {
  if (!label.trim()) throw new TypeError('Chart requires a non-empty accessible label');
  const scene = useMemo(() => layoutChart(data, locale), [data, locale]);
  const [focus, setFocus] = useState<{ scene: typeof scene; index: number; keyboard: boolean }>();
  const active = focus?.scene === scene ? focus.index : -1;
  const keyboard = focus?.keyboard ?? false;
  const id = useId().replaceAll(':', '');
  const ru = locale.toLowerCase().startsWith('ru');
  const selected = scene.points[active];
  const center = centerValue || scene.center;
  const centerY = 'half' in data && data.half ? scene.height - 24 : scene.height / 2;
  const change = (index: number, keyboard: boolean) => setFocus({ scene, index, keyboard });
  const keydown = (event: KeyboardEvent<SVGSVGElement>) => {
    const last = scene.points.length - 1;
    if (last < 0) return;
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown')
      change(Math.min(last, active + 1), true);
    else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp')
      change(Math.max(0, active - 1), true);
    else if (event.key === 'Home') change(0, true);
    else if (event.key === 'End') change(last, true);
    else if (event.key === 'Escape') change(-1, true);
    else return;
    event.preventDefault();
  };
  return (
    <figure {...rest} ref={ref} data-lab-charts="" data-radial={scene.radial || undefined}>
      {description && <figcaption className="lab-chart-description">{description}</figcaption>}
      <div className="lab-chart-plot">
        <svg
          className="lab-chart-svg"
          viewBox={`0 0 ${scene.width} ${scene.height}`}
          role="img"
          aria-label={label}
          aria-describedby={`${id}-instruction`}
          // biome-ignore lint/a11y/noNoninteractiveTabindex: Arrow keys explore observations in this named chart; the complete data table is also available.
          tabIndex={0}
          onKeyDown={keydown}
          onBlur={() => change(-1, false)}
          onPointerOver={(event) => {
            const target = (event.target as Element).closest('[data-point]');
            change(target ? Number(target.getAttribute('data-point')) : -1, false);
          }}
          onPointerLeave={() => {
            if (!keyboard) change(-1, false);
          }}
        >
          <defs>
            {[
              ...new Set(scene.shapes.filter((shape) => shape.gradient).map((shape) => shape.role)),
            ].map((role) => (
              <linearGradient key={role} id={`${id}-${role}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor={`var(--lab-${role})`} stopOpacity={0.2} />
                <stop offset="1" stopColor={`var(--lab-${role})`} stopOpacity={0} />
              </linearGradient>
            ))}
            <clipPath id={`${id}-clip`}>
              <rect x={0} y={0} width={scene.width} height={scene.plotHeight} />
            </clipPath>
          </defs>
          <g clipPath={scene.radial ? undefined : `url(#${id}-clip)`}>
            {scene.shapes.map((shape) => (
              <Mark
                key={shape.key}
                id={id}
                shape={shape}
                active={shape.point !== undefined && shape.point === active}
              />
            ))}
          </g>
          <g>
            {scene.labels.map((text) => (
              <text
                key={text.key}
                className="lab-chart-label"
                x={text.x}
                y={text.y}
                textAnchor={text.anchor}
                dominantBaseline="middle"
              >
                {text.text.length > 13 ? `${text.text.slice(0, 12)}…` : text.text}
              </text>
            ))}
          </g>
          {(data.kind === 'donut' || data.kind === 'ring') && center && (
            <>
              <text
                x={scene.width / 2}
                y={centerY - 8}
                textAnchor="middle"
                className="lab-chart-center-label"
              >
                {centerLabel || (ru ? 'Всего' : 'Total')}
              </text>
              <text
                x={scene.width / 2}
                y={centerY + 14}
                textAnchor="middle"
                className="lab-chart-center-value"
              >
                {center}
              </text>
            </>
          )}
        </svg>
        <output
          className="lab-chart-highlight"
          hidden={!selected}
          aria-live={keyboard ? 'polite' : 'off'}
          aria-atomic="true"
          style={
            selected
              ? {
                  left: `${Math.max(20, Math.min(80, (selected.x / scene.width) * 100))}%`,
                  top: `${Math.max(24, (selected.y / scene.height) * 100)}%`,
                }
              : undefined
          }
        >
          {selected?.text ?? ''}
        </output>
      </div>
      <span id={`${id}-instruction`} className="lab-chart-sr-only">
        {ru
          ? 'Стрелки выбирают точки, Escape скрывает значение. Все значения доступны в таблице ниже.'
          : 'Use arrow keys to explore points, Escape to hide the value. All values are available in the table below.'}
      </span>
      {scene.empty && (
        <p className="lab-chart-empty">
          {ru ? 'Нет данных для отображения' : 'No data to display'}
        </p>
      )}
      {showLegend && scene.legend.length > 0 && (
        <ul className="lab-chart-legend" aria-label={ru ? 'Легенда' : 'Legend'}>
          {scene.legend.map((item) => (
            <li key={item.key} className="lab-chart-legend-item">
              <span className="lab-chart-color" style={{ color: `var(--lab-${item.role})` }} />
              {item.label}
            </li>
          ))}
        </ul>
      )}
      <details className="lab-chart-data">
        <summary>{ru ? 'Данные графика' : 'Chart data'}</summary>
        <div className="lab-chart-table-wrap">
          <table className="lab-chart-table">
            <caption>{label}</caption>
            <thead>
              <tr>
                <th scope="col">{ru ? 'Ряд' : 'Series'}</th>
                <th scope="col">{ru ? 'Показатель' : 'Item'}</th>
                {scene.columns.map((column) => (
                  <th key={column} scope="col">
                    {column}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {scene.rows.map((row) => (
                <tr key={row.key}>
                  <td>{row.series}</td>
                  <th scope="row">{row.label}</th>
                  {row.values.map((value, i) => (
                    <td key={scene.columns[i]}>{value}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </figure>
  );
});
