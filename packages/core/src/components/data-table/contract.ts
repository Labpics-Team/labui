export type LabDataTableSize = 's' | 'm';
export type LabDataTableLevel = 'primary' | 'secondary' | 'tertiary';
export type LabDataTableAlign = 'start' | 'end';

/** A stable column key identifies both its values and a sort request. */
export interface LabDataTableColumn {
  readonly key: string;
  readonly label: string;
  readonly align?: LabDataTableAlign;
  readonly sortable?: boolean;
  /** Use a row header for the column that names each record. */
  readonly rowHeader?: boolean;
}

/** The authored Cell anatomy. Leading/trailing content belongs to a renderer. */
export interface LabDataTableCell {
  readonly label?: string | number;
  readonly caption?: string;
  readonly level?: LabDataTableLevel;
  /** Lit light-DOM slot replacing this cell's content; omitted uses label/caption. */
  readonly slot?: string;
}
export type LabDataTableValue = string | number | LabDataTableCell | null | undefined;

export interface LabDataTableRow {
  /** Never use a position as a key: selection survives sorting/filtering/pagination. */
  readonly key: string;
  readonly cells: Readonly<Record<string, LabDataTableValue>>;
  /** Accessible record name for its checkbox; defaults to the row-header value/key. */
  readonly label?: string;
  /** Prevents selection of this row; its data remains readable. */
  readonly disabled?: boolean;
  readonly level?: LabDataTableLevel;
}

/** Describes the supplied order. A change requests new data; it never reorders rows. */
export interface LabDataTableSort {
  readonly column: string;
  readonly direction: 'ascending' | 'descending';
}

export interface LabDataTableTranslations {
  readonly selectPage: string;
  readonly selectRow: (label: string) => string;
  readonly selected: (count: number) => string;
  readonly empty: string;
  readonly busy: string;
  readonly sort: (label: string, direction: LabDataTableSort['direction']) => string;
}

export const dataTableTranslations: LabDataTableTranslations = {
  selectPage: 'Выбрать все доступные строки на этой странице',
  selectRow: (label) => `Выбрать строку ${label}`,
  selected: (count) => `Выбрано строк: ${count}`,
  empty: 'Нет данных',
  busy: 'Загрузка данных',
  sort: (label, direction) =>
    `${label}: сортировать по ${direction === 'ascending' ? 'возрастанию' : 'убыванию'}`,
};

/** Reject ambiguous identity before rendering controls with the wrong record state. */
export function assertDataTableKeys(
  columns: readonly LabDataTableColumn[],
  rows: readonly LabDataTableRow[],
): void {
  for (const [kind, items] of [
    ['column', columns],
    ['row', rows],
  ] as const) {
    const seen = new Set<string>();
    for (const item of items) {
      if (typeof item.key !== 'string' || !item.key || seen.has(item.key))
        throw new TypeError(`DataTable ${kind} keys must be non-empty and unique: ${item.key}`);
      seen.add(item.key);
    }
  }
  if (!columns.length) throw new TypeError('DataTable requires at least one column');
}

export function dataTableCell(value: LabDataTableValue): LabDataTableCell {
  return value != null && typeof value === 'object' ? value : { label: value ?? '' };
}

export function dataTableRowLabel(
  row: LabDataTableRow,
  columns: readonly LabDataTableColumn[],
): string {
  if (row.label != null) return row.label;
  const column = columns.find((item) => item.rowHeader) ?? columns[0];
  const label = column ? dataTableCell(row.cells[column.key]).label : undefined;
  return label == null || label === '' ? row.key : String(label);
}

export function nextDataTableSort(
  current: LabDataTableSort | null | undefined,
  column: string,
): LabDataTableSort {
  return {
    column,
    direction:
      current?.column === column && current.direction === 'ascending' ? 'descending' : 'ascending',
  };
}

export function dataTableSelection(
  rows: readonly LabDataTableRow[],
  selectedKeys: readonly string[],
): { checked: boolean; indeterminate: boolean; disabled: boolean } {
  const selected = new Set(selectedKeys);
  const available = rows.filter((row) => !row.disabled);
  const count = available.reduce((sum, row) => sum + Number(selected.has(row.key)), 0);
  return {
    checked: available.length > 0 && count === available.length,
    indeterminate: count > 0 && count < available.length,
    disabled: available.length === 0,
  };
}

/** Page actions preserve keys outside the current page and disabled-row selections. */
export function changeDataTableSelection(
  selectedKeys: readonly string[],
  rows: readonly LabDataTableRow[],
  checked: boolean,
  rowKey?: string,
): string[] {
  const next = new Set(selectedKeys);
  for (const row of rows) {
    if (row.disabled || (rowKey !== undefined && row.key !== rowKey)) continue;
    if (checked) next.add(row.key);
    else next.delete(row.key);
  }
  return [...next];
}
