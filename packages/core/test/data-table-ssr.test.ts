import { describe, expect, it } from 'vitest';
import { html, renderToString } from '../src/ssr/index.js';
import '../src/components/data-table/index.js';

const columns = [
  { key: 'name', label: 'Name', rowHeader: true },
  { key: 'amount', label: 'Amount', align: 'end', sortable: true },
];
const rows = [
  { key: 'a', cells: { name: { label: 'Anna', caption: 'London' }, amount: 10 } },
  { key: 'b', cells: { name: 'Boris', amount: 20 } },
];

describe('DataTable first server frame', () => {
  it('ships semantic headers, accepted sorting and tri-state checkboxes before hydration', () => {
    const output =
      renderToString(html`<lab-data-table caption="Payments" .columns=${columns} .rows=${rows}
      selectable .selectedKeys=${['a']} .sort=${{ column: 'amount', direction: 'descending' }}></lab-data-table>`);
    expect(output).toContain('<caption>');
    expect(output).toContain('Payments');
    expect(output.match(/<th\s[^>]*scope="col"/g)).toHaveLength(3);
    expect(output.match(/<th\s[^>]*scope="row"/g)).toHaveLength(2);
    expect(output.match(/<th\s[^>]*aria-sort="descending"/g)).toHaveLength(1);
    expect(output).toContain('aria-checked="mixed"');
    expect(output).toContain('Anna');
    expect(output).toContain('London');
    expect(output).not.toContain('role="grid"');
  });
  it('retains caption and all headers while empty data occupies the full table width', () => {
    const output =
      renderToString(html`<lab-data-table caption="Payments" .columns=${columns} .rows=${[]}
      selectable></lab-data-table>`);
    expect(output).toContain('colspan="3"');
    expect(output).toContain('Нет данных');
    expect(output.match(/<th\s[^>]*scope="col"/g)).toHaveLength(3);
  });
});
