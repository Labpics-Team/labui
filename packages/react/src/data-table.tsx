'use client';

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
} from '@labpics/ui-core/data-table/contract';
import { type HTMLAttributes, type ReactNode, forwardRef, useState } from 'react';
import { Checkbox } from './checkbox.js';
import '@labpics/ui-core/data-table.css';

export interface DataTableCellProps {
  value: LabDataTableValue;
  align?: LabDataTableAlign;
  leading?: ReactNode;
  trailing?: ReactNode;
  contentSize?: 's' | 'm' | 'l';
}

/** The authored Cell / Content anatomy; the surrounding table supplies td/th. */
export function DataTableCell({
  value,
  align = 'start',
  leading,
  trailing,
  contentSize = 'm',
}: DataTableCellProps): ReactNode {
  const cell = dataTableCell(value);
  return (
    <div className="lab-data-table-cell" data-align={align}>
      {leading != null && (
        <span className="lab-data-table-cell-content" data-size={contentSize}>
          {leading}
        </span>
      )}
      {(cell.label != null || cell.caption != null) && (
        <div className="lab-data-table-cell-data">
          {cell.label != null && <span className="lab-data-table-cell-label">{cell.label}</span>}
          {cell.caption != null && (
            <span className="lab-data-table-cell-caption">{cell.caption}</span>
          )}
        </div>
      )}
      {trailing != null && (
        <span className="lab-data-table-cell-content" data-size={contentSize}>
          {trailing}
        </span>
      )}
    </div>
  );
}

export interface DataTableProps extends HTMLAttributes<HTMLDivElement> {
  columns: readonly LabDataTableColumn[];
  rows: readonly LabDataTableRow[];
  /** Native table caption and keyboard-scroll-region name. */
  caption: string;
  size?: LabDataTableSize;
  striped?: boolean;
  separated?: boolean;
  selectable?: boolean;
  stickyHeader?: boolean;
  /** Retains current rows while disabling sort and selection requests. */
  busy?: boolean;
  /** Undefined is uncontrolled; an array is controlled, including an empty array. */
  selectedKeys?: readonly string[];
  defaultSelectedKeys?: readonly string[];
  onSelectionChange?: (selectedKeys: string[]) => void;
  /** Describes supplied row order; onSortChange requests a new order. */
  sort?: LabDataTableSort | null;
  onSortChange?: (sort: LabDataTableSort) => void;
  translations?: Partial<LabDataTableTranslations>;
  top?: ReactNode;
  bottom?: ReactNode;
  empty?: ReactNode;
  renderCell?: (
    value: LabDataTableValue,
    row: LabDataTableRow,
    column: LabDataTableColumn,
  ) => ReactNode;
}

/** Semantic native table. Selection and sort requests share the Lit contract. */
export const DataTable = forwardRef<HTMLDivElement, DataTableProps>(function DataTable(
  {
    columns,
    rows,
    caption,
    size = 'm',
    striped = true,
    separated = false,
    selectable = false,
    stickyHeader = false,
    busy = false,
    selectedKeys,
    defaultSelectedKeys = [],
    onSelectionChange,
    sort = null,
    onSortChange,
    translations,
    top,
    bottom,
    empty,
    renderCell,
    ...rest
  },
  ref,
) {
  assertDataTableKeys(columns, rows);
  const [localSelection, setLocalSelection] = useState<readonly string[]>(defaultSelectedKeys);
  const acceptedKeys = selectedKeys ?? localSelection;
  const selected = new Set(acceptedKeys);
  const page = dataTableSelection(rows, acceptedKeys);
  const t = { ...dataTableTranslations, ...translations };
  const tableName = caption || 'Табличные данные';
  const select = (checked: boolean, rowKey?: string) => {
    if (busy) return;
    const next = changeDataTableSelection(acceptedKeys, rows, checked, rowKey);
    if (selectedKeys === undefined) setLocalSelection(next);
    onSelectionChange?.(next);
  };
  const cell = (row: LabDataTableRow, column: LabDataTableColumn) =>
    renderCell ? (
      renderCell(row.cells[column.key], row, column)
    ) : (
      <DataTableCell value={row.cells[column.key]} align={column.align} />
    );
  return (
    <div
      {...rest}
      ref={ref}
      data-lab-data-table=""
      data-size={size}
      data-striped={striped || undefined}
      data-separated={separated || undefined}
      data-sticky-header={stickyHeader || undefined}
    >
      {top != null && <div className="lab-data-table-bar">{top}</div>}
      {/* biome-ignore lint/a11y/noNoninteractiveTabindex: keyboard users must be able to scroll the two-dimensional table. */}
      <section className="lab-data-table-scroll" aria-label={tableName} tabIndex={0}>
        <table className="lab-data-table-table" aria-busy={busy}>
          <caption>{tableName}</caption>
          <thead>
            <tr>
              {selectable && (
                <th scope="col" className="lab-data-table-selection">
                  <Checkbox
                    size="l"
                    type="neutral"
                    aria-label={t.selectPage}
                    checked={page.indeterminate ? 'indeterminate' : page.checked}
                    disabled={busy || page.disabled}
                    onCheckedChange={(checked) => select(checked !== false)}
                  />
                </th>
              )}
              {columns.map((column) => (
                <th
                  key={column.key}
                  scope="col"
                  data-column-key={column.key}
                  data-align={column.align ?? 'start'}
                  aria-sort={
                    column.sortable && sort?.column === column.key ? sort.direction : undefined
                  }
                >
                  {column.sortable ? (
                    <button
                      type="button"
                      className="lab-data-table-sort"
                      aria-disabled={busy || undefined}
                      aria-label={t.sort(
                        column.label,
                        nextDataTableSort(sort, column.key).direction,
                      )}
                      onClick={(event) => {
                        if (busy) {
                          event.preventDefault();
                          event.stopPropagation();
                          return;
                        }
                        onSortChange?.(nextDataTableSort(sort, column.key));
                      }}
                    >
                      {column.label}
                      <span className="lab-data-table-sort-glyph" aria-hidden="true" />
                    </button>
                  ) : (
                    column.label
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.length ? (
              rows.map((row, index) => (
                <tr
                  key={row.key}
                  data-row-key={row.key}
                  data-level={row.level ?? (striped && index % 2 ? 'secondary' : 'primary')}
                  data-selected={selected.has(row.key) || undefined}
                >
                  {selectable && (
                    <td className="lab-data-table-selection">
                      <Checkbox
                        size="l"
                        type="neutral"
                        checked={selected.has(row.key)}
                        disabled={busy || row.disabled}
                        aria-label={t.selectRow(dataTableRowLabel(row, columns))}
                        onCheckedChange={(checked) => select(checked !== false, row.key)}
                      />
                    </td>
                  )}
                  {columns.map((column) => {
                    const Cell = column.rowHeader ? 'th' : 'td';
                    return (
                      <Cell
                        key={column.key}
                        scope={column.rowHeader ? 'row' : undefined}
                        data-column-key={column.key}
                        data-align={column.align ?? 'start'}
                        data-level={dataTableCell(row.cells[column.key]).level}
                      >
                        {cell(row, column)}
                      </Cell>
                    );
                  })}
                </tr>
              ))
            ) : (
              <tr>
                <td className="lab-data-table-empty" colSpan={columns.length + Number(selectable)}>
                  {empty ?? (busy ? t.busy : t.empty)}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </section>
      {bottom != null ? (
        <div className="lab-data-table-bar">{bottom}</div>
      ) : (
        selectable && (
          <p className="lab-data-table-summary" aria-live="polite" aria-atomic="true">
            {t.selected(selected.size)}
          </p>
        )
      )}
    </div>
  );
});

export type {
  LabDataTableAlign,
  LabDataTableCell,
  LabDataTableColumn,
  LabDataTableLevel,
  LabDataTableRow,
  LabDataTableSize,
  LabDataTableSort,
  LabDataTableTranslations,
  LabDataTableValue,
} from '@labpics/ui-core/data-table/contract';
