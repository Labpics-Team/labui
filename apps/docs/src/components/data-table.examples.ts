import type { LabDataTableColumn, LabDataTableRow, LabDataTableSort } from '@labpics/ui-core';

export const dataTableExampleColumns: readonly LabDataTableColumn[] = [
  { key: 'name', label: 'Участник', rowHeader: true, sortable: true },
  { key: 'city', label: 'Город', sortable: true },
  { key: 'amount', label: 'Сумма', align: 'end', sortable: true },
];
const records = [
  {
    key: 'daniel',
    name: 'Даниил Ершов',
    email: 'daniel@labpics.ru',
    city: 'Москва',
    country: 'Россия',
    amount: 100000,
  },
  {
    key: 'anna',
    name: 'Анна Морозова',
    email: 'anna@labpics.ru',
    city: 'Лондон',
    country: 'Великобритания',
    amount: 65000,
  },
  {
    key: 'kai',
    name: 'Кай Небула',
    email: 'kai@labpics.ru',
    city: 'Пекин',
    country: 'Китай',
    amount: 120000,
  },
  {
    key: 'luna',
    name: 'Луна Старфилд',
    email: 'luna@labpics.ru',
    city: 'Берлин',
    country: 'Германия',
    amount: 42000,
  },
  {
    key: 'alex',
    name: 'Алекс Ли',
    email: 'alex@labpics.ru',
    city: 'Сеул',
    country: 'Южная Корея',
    amount: 80000,
  },
  {
    key: 'maria',
    name: 'Мария Соколова',
    email: 'maria@labpics.ru',
    city: 'Москва',
    country: 'Россия',
    amount: 55000,
  },
];
const currency = new Intl.NumberFormat('ru-RU', { style: 'currency', currency: 'RUB' });

/** Application-owned query/order: DataTable displays these rows unchanged. */
export function dataTableExampleRows(
  query = '',
  sort: LabDataTableSort | null = null,
): LabDataTableRow[] {
  const needle = query.trim().toLocaleLowerCase('ru');
  const filtered = records.filter((record) =>
    [record.name, record.email, record.city].some((value) =>
      value.toLocaleLowerCase('ru').includes(needle),
    ),
  );
  if (sort)
    filtered.sort((a, b) => {
      const order =
        sort.column === 'amount'
          ? a.amount - b.amount
          : String(a[sort.column as 'name' | 'city'] ?? '').localeCompare(
              String(b[sort.column as 'name' | 'city'] ?? ''),
              'ru',
            );
      return sort.direction === 'ascending' ? order : -order;
    });
  return filtered.map((record) => ({
    key: record.key,
    label: record.name,
    cells: {
      name: { label: record.name, caption: record.email },
      city: { label: record.city, caption: record.country },
      amount: { label: currency.format(record.amount), caption: 'К оплате' },
    },
  }));
}
