import { type PropertyValues, css, html, nothing, svg, unsafeCSS } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { repeat } from 'lit/directives/repeat.js';
import { LabElement } from '../../lit/lab-element.js';
import type { LabChartData } from './contract.js';
import { type ChartScene, type ChartShape, layoutChart } from './layout.js';
import { chartsCss } from './styles.js';

/** SVG chart with the same complete values available in a native HTML table. */
export class LabCharts extends LabElement {
  static override properties = {
    data: { attribute: false },
    label: {},
    description: {},
    locale: {},
    centerLabel: { attribute: 'center-label' },
    centerValue: { attribute: 'center-value' },
    showLegend: { type: Boolean, attribute: 'show-legend' },
    active: { state: true },
    keyboard: { state: true },
  };
  declare data: LabChartData;
  declare label: string;
  declare description: string;
  declare locale: string;
  declare centerLabel: string;
  declare centerValue: string;
  declare showLegend: boolean;
  private declare active: number;
  private declare keyboard: boolean;
  private scene!: ChartScene;
  constructor() {
    super();
    this.data = { kind: 'line', series: [] };
    this.label = 'График';
    this.description = '';
    this.locale = 'en-US';
    this.centerLabel = '';
    this.centerValue = '';
    this.showLegend = true;
    this.active = -1;
    this.keyboard = false;
  }
  static override styles = [
    css`:host { display: block; min-inline-size: 0; }`,
    unsafeCSS(chartsCss),
  ];
  protected override willUpdate(changed: PropertyValues): void {
    if (!this.scene || changed.has('data') || changed.has('locale')) {
      this.scene = layoutChart(this.data, this.locale);
      this.active = -1;
    }
    if (!this.label.trim()) throw new TypeError('Chart requires a non-empty accessible label');
  }
  private readonly hover = (event: PointerEvent): void => {
    this.keyboard = false;
    const target = (event.target as Element).closest('[data-point]');
    this.active = target ? Number(target.getAttribute('data-point')) : -1;
  };
  private readonly keydown = (event: KeyboardEvent): void => {
    if (!this.scene.points.length) return;
    const last = this.scene.points.length - 1;
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown')
      this.active = Math.min(last, this.active + 1);
    else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp')
      this.active = Math.max(0, this.active - 1);
    else if (event.key === 'Home') this.active = 0;
    else if (event.key === 'End') this.active = last;
    else if (event.key === 'Escape') this.active = -1;
    else return;
    event.preventDefault();
    this.keyboard = true;
  };
  private shape(shape: ChartShape) {
    const fill = shape.gradient
      ? `url(#${this.uid}-${shape.role})`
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
    const point = ifDefined(shape.point === undefined ? undefined : String(shape.point));
    const active = shape.point !== undefined && shape.point === this.active;
    const style = `color:var(--lab-${shape.role});opacity:${active ? 1 : (shape.opacity ?? 1)}`;
    if (shape.kind === 'path')
      return svg`<path class="lab-chart-mark" data-shape="path" style=${style} d=${shape.d} fill=${fill} stroke=${stroke} stroke-width=${shape.width ?? 0} stroke-linejoin="round" stroke-dasharray=${ifDefined(shape.dash)} data-point=${point} ?data-active=${active}/>`;
    if (shape.kind === 'line')
      return svg`<line class="lab-chart-mark" style=${style} x1=${shape.x} y1=${shape.y} x2=${shape.x2} y2=${shape.y2} stroke=${stroke} stroke-width=${shape.width ?? 1}/>`;
    if (shape.kind === 'circle')
      return svg`<circle class="lab-chart-mark" data-shape="circle" style=${style} cx=${shape.x} cy=${shape.y} r=${shape.r} fill=${fill} stroke=${stroke} stroke-width=${shape.width ?? 0} data-point=${point} ?data-active=${active}/>`;
    return svg`<rect class="lab-chart-mark" data-shape="rect" style=${style} x=${shape.x} y=${shape.y} width=${shape.w} height=${shape.h} rx=${shape.radius ?? 0} fill=${fill} stroke=${stroke} data-point=${point} ?data-active=${active}/>`;
  }
  override render() {
    const s = this.scene;
    const ru = this.locale.toLowerCase().startsWith('ru');
    const selected = s.points[this.active];
    const center = this.centerValue || s.center;
    const centerY = 'half' in this.data && this.data.half ? s.height - 24 : s.height / 2;
    const instructions = ru
      ? 'Стрелки выбирают точки, Escape скрывает значение. Все значения доступны в таблице ниже.'
      : 'Use arrow keys to explore points, Escape to hide the value. All values are available in the table below.';
    return html`<figure data-lab-charts ?data-radial=${s.radial} part="figure">
      ${this.description ? html`<figcaption class="lab-chart-description">${this.description}</figcaption>` : nothing}
      <div class="lab-chart-plot">
        <svg class="lab-chart-svg" viewBox="0 0 ${s.width} ${s.height}" role="img" aria-label=${this.label} aria-describedby="${this.uid}-instruction" tabindex="0"
          @pointerover=${this.hover} @pointerleave=${() => {
            if (!this.keyboard) this.active = -1;
          }} @keydown=${this.keydown} @blur=${() => {
            this.active = -1;
          }}>
          <defs>${[...new Set(s.shapes.filter((shape) => shape.gradient).map((shape) => shape.role))].map((role) => svg`<linearGradient id="${this.uid}-${role}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--lab-${role})" stop-opacity="0.2"/><stop offset="1" stop-color="var(--lab-${role})" stop-opacity="0"/></linearGradient>`)}<clipPath id="${this.uid}-clip"><rect x="0" y="0" width=${s.width} height=${s.plotHeight}/></clipPath></defs>
          <g clip-path=${s.radial ? 'none' : `url(#${this.uid}-clip)`} aria-hidden="true">${repeat(
            s.shapes,
            (shape) => shape.key,
            (shape) => this.shape(shape),
          )}</g>
          <g aria-hidden="true">${repeat(
            s.labels,
            (text) => text.key,
            (text) =>
              svg`<text class="lab-chart-label" x=${text.x} y=${text.y} text-anchor=${text.anchor} dominant-baseline="middle">${text.text.length > 13 ? `${text.text.slice(0, 12)}…` : text.text}</text>`,
          )}</g>
          ${(this.data.kind === 'donut' || this.data.kind === 'ring') && center ? svg`<text x=${s.width / 2} y=${centerY - 8} text-anchor="middle" class="lab-chart-center-label" aria-hidden="true">${this.centerLabel || (ru ? 'Всего' : 'Total')}</text><text x=${s.width / 2} y=${centerY + 14} text-anchor="middle" class="lab-chart-center-value" aria-hidden="true">${center}</text>` : nothing}
        </svg>
        <output class="lab-chart-highlight" ?hidden=${!selected} aria-live=${this.keyboard ? 'polite' : 'off'} aria-atomic="true" style=${selected ? `left:${Math.max(20, Math.min(80, (selected.x / s.width) * 100))}%;top:${Math.max(24, (selected.y / s.height) * 100)}%` : ''}>${selected?.text ?? ''}</output>
      </div>
      <span id="${this.uid}-instruction" class="lab-chart-sr-only">${instructions}</span>
      ${s.empty ? html`<p class="lab-chart-empty">${ru ? 'Нет данных для отображения' : 'No data to display'}</p>` : nothing}
      ${
        this.showLegend && s.legend.length
          ? html`<ul class="lab-chart-legend" aria-label=${ru ? 'Легенда' : 'Legend'}>${repeat(
              s.legend,
              (item) => item.key,
              (item) =>
                html`<li class="lab-chart-legend-item"><span class="lab-chart-color" aria-hidden="true" style="color:var(--lab-${item.role})"></span>${item.label}</li>`,
            )}</ul>`
          : nothing
      }
      <details class="lab-chart-data"><summary>${ru ? 'Данные графика' : 'Chart data'}</summary><div class="lab-chart-table-wrap"><table class="lab-chart-table">
        <caption>${this.label}</caption><thead><tr><th scope="col">${ru ? 'Ряд' : 'Series'}</th><th scope="col">${ru ? 'Показатель' : 'Item'}</th>${s.columns.map((column) => html`<th scope="col">${column}</th>`)}</tr></thead>
        <tbody>${repeat(
          s.rows,
          (row) => row.key,
          (row) =>
            html`<tr><td>${row.series}</td><th scope="row">${row.label}</th>${row.values.map((value) => html`<td>${value}</td>`)}</tr>`,
        )}</tbody>
      </table></div></details>
    </figure>`;
  }
}
declare global {
  interface HTMLElementTagNameMap {
    'lab-charts': LabCharts;
  }
}
if (typeof customElements !== 'undefined' && !customElements.get('lab-charts'))
  customElements.define('lab-charts', LabCharts);
