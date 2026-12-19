import '@labpics/ui-core/data-table';
import '../foundation.css';
import '../theme-switch.js';
import type { LabDataTableSort } from '@labpics/ui-core';
import { DataTable } from '@labpics/ui-react/data-table';
import { StrictMode, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  dataTableExampleColumns,
  dataTableExampleRows,
} from '../components/data-table.examples.js';

function rows(query: string, sort: LabDataTableSort | null, page: number) {
  return dataTableExampleRows(query, sort)
    .map((row) => ({ ...row, disabled: row.key === 'kai' }))
    .slice(page * 3, (page + 1) * 3);
}

// The keyboard scenario holds the response so loading cannot complete mid-test.
const waitsForSort = new URLSearchParams(location.search).has('async-sort');
const waitForSort = () => fetch('/_fixtures/data-table-sort');

const lit = document.querySelector<HTMLElement>('#lit');
if (!lit) throw new Error('Missing Lit fixture');
lit.insertAdjacentHTML(
  'beforeend',
  '<div class="controls"><label><input type="checkbox" data-action="accept" checked>Принимать изменения</label><label><input type="checkbox" data-action="busy">Загрузка</label><label>Фильтр<input data-action="filter"></label><button data-action="page">Другая страница</button><button data-action="size">Изменить размер</button></div>',
);
const table = document.createElement('lab-data-table');
table.caption = 'Счета участников';
table.columns = dataTableExampleColumns;
table.selectable = true;
table.selectedKeys = ['daniel'];
const output = document.createElement('output');
output.dataset.testid = 'request';
lit.append(table, output);
let query = '';
let page = 0;
let manuallyBusy = false;
let sortPending = false;
const updateBusy = () => {
  table.busy = manuallyBusy || sortPending;
};
const update = () => {
  table.rows = rows(query, table.sort, page);
};
const accepts = () => lit.querySelector<HTMLInputElement>('[data-action="accept"]')?.checked;
table.addEventListener('selection-change', (event) => {
  const selectedKeys = (event as CustomEvent<{ selectedKeys: string[] }>).detail.selectedKeys;
  output.textContent = JSON.stringify({ selectedKeys });
  if (accepts()) table.selectedKeys = selectedKeys;
});
table.addEventListener('sort-change', (event) => {
  const sort = (event as CustomEvent<LabDataTableSort>).detail;
  output.textContent = JSON.stringify(sort);
  if (!accepts()) return;
  const apply = () => {
    table.sort = sort;
    update();
  };
  if (waitsForSort) {
    sortPending = true;
    updateBusy();
    void waitForSort().then(() => {
      apply();
      sortPending = false;
      updateBusy();
    });
  } else apply();
});
lit.querySelector('[data-action="filter"]')?.addEventListener('input', (event) => {
  query = (event.target as HTMLInputElement).value;
  page = 0;
  update();
});
lit.querySelector('[data-action="busy"]')?.addEventListener('change', (event) => {
  manuallyBusy = (event.target as HTMLInputElement).checked;
  updateBusy();
});
lit.querySelector('[data-action="page"]')?.addEventListener('click', () => {
  page = page ? 0 : 1;
  update();
});
lit.querySelector('[data-action="size"]')?.addEventListener('click', () => {
  table.size = table.size === 'm' ? 's' : 'm';
});
update();

function ReactTable() {
  const [accept, setAccept] = useState(true);
  const [busy, setBusy] = useState(false);
  const [sortPending, setSortPending] = useState(false);
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(0);
  const [size, setSize] = useState<'s' | 'm'>('m');
  const [selectedKeys, setSelection] = useState<string[]>(['daniel']);
  const [sort, setSort] = useState<LabDataTableSort | null>(null);
  const [request, setRequest] = useState('');
  return (
    <>
      <h2>React</h2>
      <div className="controls">
        <label>
          <input
            type="checkbox"
            checked={accept}
            onChange={(event) => setAccept(event.currentTarget.checked)}
          />
          Принимать изменения
        </label>
        <label>
          <input
            type="checkbox"
            checked={busy}
            onChange={(event) => setBusy(event.currentTarget.checked)}
          />
          Загрузка
        </label>
        <label>
          Фильтр
          <input
            value={query}
            onChange={(event) => {
              setQuery(event.currentTarget.value);
              setPage(0);
            }}
          />
        </label>
        <button type="button" onClick={() => setPage(page ? 0 : 1)}>
          Другая страница
        </button>
        <button type="button" onClick={() => setSize(size === 'm' ? 's' : 'm')}>
          Изменить размер
        </button>
      </div>
      <DataTable
        caption="Счета участников"
        columns={dataTableExampleColumns}
        rows={rows(query, sort, page)}
        size={size}
        selectable
        selectedKeys={selectedKeys}
        sort={sort}
        busy={busy || sortPending}
        onSelectionChange={(next) => {
          setRequest(JSON.stringify({ selectedKeys: next }));
          if (accept) setSelection(next);
        }}
        onSortChange={(next) => {
          setRequest(JSON.stringify(next));
          if (!accept) return;
          if (waitsForSort) {
            setSortPending(true);
            void waitForSort().then(() => {
              setSort(next);
              setSortPending(false);
            });
          } else setSort(next);
        }}
      />
      <output data-testid="request">{request}</output>
    </>
  );
}
const react = document.querySelector('#react');
if (!react) throw new Error('Missing React fixture');
createRoot(react).render(
  <StrictMode>
    <ReactTable />
  </StrictMode>,
);
