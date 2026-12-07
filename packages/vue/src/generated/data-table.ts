/**
 * СГЕНЕРИРОВАНО @labpics/adapter-codegen — НЕ РЕДАКТИРОВАТЬ вручную.
 * Источник истины: packages/adapter-codegen/manifest.generated.json,
 * выведенный из исходников @labpics/ui-core (тэги lab-*, @property, события).
 * Регенерация: pnpm --filter @labpics/adapter-codegen generate.
 * Правки вносить в генератор/манифест, иначе перегенерация их сотрёт.
 */
import { type LabComponent, createLabComponent } from '../runtime/create-lab-component.js';
import '@labpics/ui-core/data-table';
import type { LabDataTable } from '@labpics/ui-core/data-table';

/** Пропы <lab-data-table>, взятые прямо из класса ядра (LabDataTable). */
export type DataTableProps = Pick<LabDataTable, 'columns' | 'rows' | 'caption' | 'size' | 'striped' | 'separated' | 'selectable' | 'stickyHeader' | 'busy' | 'selectedKeys' | 'defaultSelectedKeys' | 'sort' | 'translations' | 'renderCell'>;

/**
 * <DataTable> — тонкая Vue-обёртка над <lab-data-table>.
 * События: onSelectionChange, onSortChange.
 */
export const DataTable: LabComponent<DataTableProps, 'selection-change' | 'sort-change'> = createLabComponent<
  DataTableProps,
  'selection-change' | 'sort-change'
>('lab-data-table', {
  specs: [
      { name: 'columns', attr: 'columns', kind: 'prop' },
      { name: 'rows', attr: 'rows', kind: 'prop' },
      { name: 'caption', attr: 'caption', kind: 'string' },
      { name: 'size', attr: 'size', kind: 'string' },
      { name: 'striped', attr: 'striped', kind: 'boolean' },
      { name: 'separated', attr: 'separated', kind: 'boolean' },
      { name: 'selectable', attr: 'selectable', kind: 'boolean' },
      { name: 'stickyHeader', attr: 'sticky-header', kind: 'boolean' },
      { name: 'busy', attr: 'busy', kind: 'boolean' },
      { name: 'selectedKeys', attr: 'selectedKeys', kind: 'prop' },
      { name: 'defaultSelectedKeys', attr: 'defaultSelectedKeys', kind: 'prop' },
      { name: 'sort', attr: 'sort', kind: 'prop' },
      { name: 'translations', attr: 'translations', kind: 'prop' },
      { name: 'renderCell', attr: 'renderCell', kind: 'prop' },
  ],
  events: ['selection-change', 'sort-change'],
});
