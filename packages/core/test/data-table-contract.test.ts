import { describe, expect, it } from 'vitest';
import {
  type LabDataTableRow,
  assertDataTableKeys,
  changeDataTableSelection,
  dataTableSelection,
  nextDataTableSort,
} from '../src/components/data-table/contract.js';

const rows: LabDataTableRow[] = [
  { key: 'a', cells: { name: 'A' } },
  { key: 'b', cells: { name: 'B' } },
  { key: 'locked', disabled: true, cells: { name: 'Locked' } },
];

describe('DataTable accepted state', () => {
  it('page selection preserves off-page and disabled keys without mutating inputs', () => {
    const selected = ['elsewhere', 'locked', 'a'];
    expect(dataTableSelection(rows, selected)).toEqual({
      checked: false,
      indeterminate: true,
      disabled: false,
    });
    const all = changeDataTableSelection(selected, rows, true);
    expect(new Set(all)).toEqual(new Set(['elsewhere', 'locked', 'a', 'b']));
    expect(dataTableSelection(rows, all)).toEqual({
      checked: true,
      indeterminate: false,
      disabled: false,
    });
    expect(changeDataTableSelection(all, rows, false)).toEqual(['elsewhere', 'locked']);
    expect(selected).toEqual(['elsewhere', 'locked', 'a']);
  });
  it('empty/disabled pages cannot imply all-selected or change another page', () => {
    for (const page of [[], rows.filter((row) => row.disabled)]) {
      expect(dataTableSelection(page, ['elsewhere'])).toEqual({
        checked: false,
        indeterminate: false,
        disabled: true,
      });
      expect(changeDataTableSelection(['elsewhere'], page, false)).toEqual(['elsewhere']);
    }
    expect(changeDataTableSelection(['locked'], rows, false, 'locked')).toEqual(['locked']);
  });
  it('requests a direction relative to accepted sort and never mutates it', () => {
    const current = { column: 'amount', direction: 'ascending' as const };
    expect(nextDataTableSort(current, 'amount')).toEqual({
      column: 'amount',
      direction: 'descending',
    });
    expect(nextDataTableSort(current, 'name')).toEqual({ column: 'name', direction: 'ascending' });
    expect(current.direction).toBe('ascending');
  });
  it('rejects ambiguous identity before it can move selection to another record', () => {
    const columns = [{ key: 'name', label: 'Name' }];
    expect(() => assertDataTableKeys(columns, rows)).not.toThrow();
    expect(() => assertDataTableKeys([...columns, ...columns], rows)).toThrow(/column keys/);
    expect(() => assertDataTableKeys(columns, [...rows, { key: 'a', cells: {} }])).toThrow(
      /row keys/,
    );
    expect(() => assertDataTableKeys(columns, [{ key: '', cells: {} }])).toThrow(/row keys/);
  });
});
