import { type TemplateResult, css, html, nothing, unsafeCSS } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { repeat } from 'lit/directives/repeat.js';
import { LabElement } from '../../lit/lab-element.js';
import '../checkbox/lab-checkbox.js';
import {
  type LabDataTableAlign,
  type LabDataTableColumn,
  type LabDataTableRow,
  type LabDataTableSize,
  type LabDataTableSort,
  type LabDataTableTranslations,
  type LabDataTableValue,
  assertDataTableKeys,
  changeDataTableSelection,
  dataTableCell,
  dataTableRowLabel,
  dataTableSelection,
  dataTableTranslations,
  nextDataTableSort,
} from './contract.js';
import { dataTableCss } from './styles.js';

export type {
  LabDataTableColumn,
  LabDataTableRow,
  LabDataTableSize,
  LabDataTableSort,
} from './contract.js';

/** Reusable Cell / Content anatomy inside a semantic td/th. */
export function renderDataTableCell(
  value: LabDataTableValue,
  {
    align = 'start',
    leading,
    trailing,
    contentSize = 'm',
  }: {
    align?: LabDataTableAlign;
    leading?: unknown;
    trailing?: unknown;
    contentSize?: 's' | 'm' | 'l';
  } = {},
): TemplateResult {
  const cell = dataTableCell(value);
  return html`<div class="lab-data-table-cell" data-align=${align}>
    ${leading == null ? nothing : html`<span class="lab-data-table-cell-content" data-size=${contentSize}>${leading}</span>`}
    ${
      cell.label != null || cell.caption != null
        ? html`<div class="lab-data-table-cell-data">
      ${cell.label != null ? html`<span class="lab-data-table-cell-label">${cell.label}</span>` : nothing}
      ${cell.caption != null ? html`<span class="lab-data-table-cell-caption">${cell.caption}</span>` : nothing}
    </div>`
        : nothing
    }
    ${trailing == null ? nothing : html`<span class="lab-data-table-cell-content" data-size=${contentSize}>${trailing}</span>`}
  </div>`;
}

/** Semantic table of one supplied page. Sorting requests data; selection owns stable keys. */
export class LabDataTable extends LabElement {
  static override properties = {
    columns: { type: Array, attribute: false },
    rows: { type: Array, attribute: false },
    caption: {},
    size: { reflect: true },
    striped: { type: Boolean, reflect: true },
    separated: { type: Boolean, reflect: true },
    selectable: { type: Boolean, reflect: true },
    stickyHeader: { type: Boolean, attribute: 'sticky-header', reflect: true },
    busy: { type: Boolean, reflect: true },
    selectedKeys: { type: Array, attribute: false },
    defaultSelectedKeys: { type: Array, attribute: false },
    sort: { type: Object, attribute: false },
    translations: { type: Object, attribute: false },
    renderCell: { attribute: false },
    localSelectedKeys: { state: true },
  };

  declare columns: readonly LabDataTableColumn[];
  declare rows: readonly LabDataTableRow[];
  declare caption: string;
  declare size: LabDataTableSize;
  declare striped: boolean;
  declare separated: boolean;
  declare selectable: boolean;
  declare stickyHeader: boolean;
  declare busy: boolean;
  /** Undefined is uncontrolled. An array is controlled, including the empty array. */
  declare selectedKeys: readonly string[] | undefined;
  declare defaultSelectedKeys: readonly string[];
  declare sort: LabDataTableSort | null;
  declare translations: Partial<LabDataTableTranslations>;
  declare renderCell:
    | ((value: LabDataTableValue, row: LabDataTableRow, column: LabDataTableColumn) => unknown)
    | undefined;
  private declare localSelectedKeys: readonly string[] | undefined;

  constructor() {
    super();
    this.columns = [];
    this.rows = [];
    this.caption = 'Табличные данные';
    this.size = 'm';
    this.striped = true;
    this.separated = false;
    this.selectable = false;
    this.stickyHeader = false;
    this.busy = false;
    this.selectedKeys = undefined;
    this.defaultSelectedKeys = [];
    this.sort = null;
    this.translations = {};
    this.renderCell = undefined;
    this.localSelectedKeys = undefined;
  }

  static override styles = [
    css`:host { display: block; min-inline-size: 0; max-inline-size: 100%; } :host > [data-lab-data-table] { max-block-size: inherit; } slot { display: contents; }`,
    unsafeCSS(dataTableCss),
  ];

  private get selection(): readonly string[] {
    return this.selectedKeys ?? this.localSelectedKeys ?? this.defaultSelectedKeys;
  }

  protected override willUpdate(): void {
    if (this.localSelectedKeys === undefined)
      this.localSelectedKeys = [...this.defaultSelectedKeys];
  }

  private select(checked: boolean, rowKey?: string): void {
    if (this.busy) return;
    const selectedKeys = changeDataTableSelection(this.selection, this.rows, checked, rowKey);
    if (this.selectedKeys === undefined) this.localSelectedKeys = selectedKeys;
    this.dispatchEvent(
      new CustomEvent<{ selectedKeys: string[] }>('selection-change', {
        detail: { selectedKeys },
        bubbles: true,
        composed: true,
      }),
    );
  }

  private requestSort(event: MouseEvent, column: LabDataTableColumn): void {
    if (!column.sortable) return;
    if (this.busy) {
      event.preventDefault();
      event.stopPropagation();
      return;
    }
    this.dispatchEvent(
      new CustomEvent<LabDataTableSort>('sort-change', {
        detail: nextDataTableSort(this.sort, column.key),
        bubbles: true,
        composed: true,
      }),
    );
  }

  private checkbox(
    checked: boolean,
    indeterminate: boolean,
    label: string,
    disabled: boolean,
    rowKey?: string,
  ): TemplateResult {
    return html`<lab-checkbox size="l" type="neutral" controlled .checked=${checked}
      .indeterminate=${indeterminate} .disabled=${disabled || this.busy} aria-label=${label}
      @checked-change=${(event: CustomEvent<{ checked: boolean | 'indeterminate' }>) => {
        event.stopPropagation();
        this.select(event.detail.checked !== false, rowKey);
      }}></lab-checkbox>`;
  }

  private cell(row: LabDataTableRow, column: LabDataTableColumn): unknown {
    const value = row.cells[column.key];
    if (this.renderCell) return this.renderCell(value, row, column);
    const cell = dataTableCell(value);
    const content = renderDataTableCell(cell, { align: column.align });
    return cell.slot ? html`<slot name=${cell.slot}>${content}</slot>` : content;
  }

  override render(): TemplateResult {
    // Configuration can arrive after the element connects; no fabricated empty column.
    if (!this.columns.length) return html``;
    assertDataTableKeys(this.columns, this.rows);
    const t = { ...dataTableTranslations, ...this.translations };
    const selected = new Set(this.selection);
    const page = dataTableSelection(this.rows, this.selection);
    const caption = this.caption || 'Табличные данные';
    return html`<div data-lab-data-table data-size=${this.size === 's' ? 's' : 'm'}
      ?data-striped=${this.striped} ?data-separated=${this.separated} ?data-sticky-header=${this.stickyHeader} part="root">
      <slot name="top"></slot>
      <section class="lab-data-table-scroll" part="viewport" aria-label=${caption} tabindex="0">
        <table class="lab-data-table-table" part="table" aria-busy=${this.busy ? 'true' : 'false'}>
          <caption>${caption}</caption>
          <thead><tr>
            ${this.selectable ? html`<th scope="col" class="lab-data-table-selection">${this.checkbox(page.checked, page.indeterminate, t.selectPage, page.disabled)}</th>` : nothing}
            ${repeat(
              this.columns,
              (column) => column.key,
              (column) => html`<th scope="col" data-column-key=${column.key}
              data-align=${column.align ?? 'start'} aria-sort=${ifDefined(column.sortable && this.sort?.column === column.key ? this.sort.direction : undefined)}>
              ${
                column.sortable
                  ? html`<button type="button" class="lab-data-table-sort" aria-disabled=${ifDefined(this.busy ? 'true' : undefined)}
                aria-label=${t.sort(column.label, nextDataTableSort(this.sort, column.key).direction)}
                @click=${(event: MouseEvent) => this.requestSort(event, column)}>${column.label}<span class="lab-data-table-sort-glyph" aria-hidden="true"></span></button>`
                  : column.label
              }
            </th>`,
            )}
          </tr></thead>
          <tbody>${
            this.rows.length
              ? repeat(
                  this.rows,
                  (row) => row.key,
                  (row, index) => html`<tr
            data-row-key=${row.key} data-level=${row.level ?? (this.striped && index % 2 ? 'secondary' : 'primary')}
            ?data-selected=${selected.has(row.key)}>
            ${this.selectable ? html`<td class="lab-data-table-selection">${this.checkbox(selected.has(row.key), false, t.selectRow(dataTableRowLabel(row, this.columns)), !!row.disabled, row.key)}</td>` : nothing}
            ${repeat(
              this.columns,
              (column) => column.key,
              (column) => {
                const level = dataTableCell(row.cells[column.key]).level;
                return column.rowHeader
                  ? html`<th scope="row" data-column-key=${column.key} data-align=${column.align ?? 'start'} data-level=${ifDefined(level)}>${this.cell(row, column)}</th>`
                  : html`<td data-column-key=${column.key} data-align=${column.align ?? 'start'} data-level=${ifDefined(level)}>${this.cell(row, column)}</td>`;
              },
            )}
          </tr>`,
                )
              : html`<tr><td class="lab-data-table-empty" colspan=${this.columns.length + Number(this.selectable)}><slot name="empty">${this.busy ? t.busy : t.empty}</slot></td></tr>`
          }</tbody>
        </table>
      </section>
      <slot name="bottom">${this.selectable ? html`<p class="lab-data-table-summary" aria-live="polite" aria-atomic="true">${t.selected(selected.size)}</p>` : nothing}</slot>
    </div>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'lab-data-table': LabDataTable;
  }
}
if (typeof customElements !== 'undefined' && !customElements.get('lab-data-table')) {
  customElements.define('lab-data-table', LabDataTable);
}
