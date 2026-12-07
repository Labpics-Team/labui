import '@labpics/ui-core/data-table';
import '@labpics/ui-core/input';
import '@labpics/ui-core/button';
import '@labpics/ui-core/pagination';
import type { LabDataTableSort } from '@labpics/ui-core';
import type { ComponentDoc } from '../template/component-doc.js';
import { dataTableExampleColumns, dataTableExampleRows } from './data-table.examples.js';

function make(attrs: Readonly<Record<string, string | boolean>>): HTMLElement {
  const table = document.createElement('lab-data-table');
  table.caption = 'Счета участников';
  table.columns = dataTableExampleColumns.filter((column) => column.key !== 'city');
  table.rows = attrs.state === 'empty' ? [] : dataTableExampleRows().slice(0, 2);
  table.selectable = true;
  if (attrs.state === 'selected') table.defaultSelectedKeys = ['daniel'];
  if (attrs.size === 's') table.size = 's';
  table.addEventListener('sort-change', (event) => {
    table.sort = (event as CustomEvent<LabDataTableSort>).detail;
    table.rows = dataTableExampleRows('', table.sort).slice(0, 2);
  });
  return table;
}

function live(): HTMLElement {
  const table = document.createElement('lab-data-table');
  table.caption = 'Счета участников';
  table.columns = dataTableExampleColumns;
  table.selectable = true;
  table.selectedKeys = [];
  const top = document.createElement('div');
  top.slot = 'top';
  top.style.cssText = 'display:flex;flex-wrap:wrap;align-items:center;gap:16px;min-width:0';
  const filter = document.createElement('lab-input');
  filter.size = 's';
  filter.label = 'Найти участника';
  filter.placeholder = 'Имя, почта или город';
  filter.style.cssText = 'flex:1;min-width:180px';
  const clear = document.createElement('lab-button');
  clear.kind = 'ghost';
  clear.type = 'neutral';
  clear.size = 's';
  clear.textContent = 'Сбросить выбор';
  top.append(filter, clear);
  const bottom = document.createElement('div');
  bottom.slot = 'bottom';
  bottom.style.cssText =
    'display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:16px';
  const summary = document.createElement('span');
  summary.setAttribute('aria-live', 'polite');
  summary.style.cssText = 'font-size:.875rem;color:var(--lab-label-secondary)';
  const pages = document.createElement('lab-pagination');
  pages.pageSize = 3;
  pages.page = 1;
  let query = '';
  const update = () => {
    const rows = dataTableExampleRows(query, table.sort);
    pages.count = rows.length;
    table.rows = rows.slice(((pages.page ?? 1) - 1) * 3, (pages.page ?? 1) * 3);
    summary.textContent = `Выбрано строк: ${table.selectedKeys?.length ?? 0}`;
    clear.disabled = !table.selectedKeys?.length;
  };
  filter.addEventListener('lab-input', (event) => {
    query = (event as CustomEvent<{ value: string }>).detail.value;
    pages.page = 1;
    update();
  });
  table.addEventListener('selection-change', (event) => {
    table.selectedKeys = (event as CustomEvent<{ selectedKeys: string[] }>).detail.selectedKeys;
    update();
  });
  table.addEventListener('sort-change', (event) => {
    table.sort = (event as CustomEvent<LabDataTableSort>).detail;
    pages.page = 1;
    update();
  });
  pages.addEventListener('page-change', (event) => {
    pages.page = (event as CustomEvent<{ page: number }>).detail.page;
    update();
  });
  clear.addEventListener('click', () => {
    table.selectedKeys = [];
    update();
  });
  bottom.append(summary, pages);
  table.append(top, bottom);
  update();
  return table;
}

export const dataTableDoc: ComponentDoc = {
  slug: 'data-table',
  tag: 'lab-data-table',
  title: 'Data Table',
  summary:
    'Сравнение записей по общим столбцам. Выбранность следует ключам строк, сортировка запрашивает новый порядок данных.',
  status: { kind: 'stable' },
  statesMatrix: {
    axes: [
      {
        name: 'Размер',
        attribute: 'size',
        options: [
          { label: 'Small · 48', value: 's' },
          { label: 'Medium · 64', value: 'm' },
        ],
      },
      {
        name: 'Состояние',
        attribute: 'state',
        options: [
          { label: 'Данные', value: 'default' },
          { label: 'Часть выбрана', value: 'selected' },
          { label: 'Пусто', value: 'empty' },
        ],
      },
    ],
    make,
  },
  anatomy: [
    {
      index: 1,
      name: 'Верхняя панель',
      description:
        'Фильтр и действия композиции. Строки передаются после фильтрации; таблица не создаёт собственную копию запроса.',
    },
    {
      index: 2,
      name: 'Заголовки',
      description:
        'Настоящие th scope=col и кнопки сортировки. aria-sort появляется только у принятого сортируемого столбца.',
    },
    {
      index: 3,
      name: 'Cell / Content',
      description:
        'Горизонтальный отступ 12, gap 8, label и caption с интервалом 4. Уровни Primary/Secondary/Tertiary; боковое содержимое 16/20/24.',
    },
    {
      index: 4,
      name: 'Выбор страницы',
      description:
        'Заголовочный Checkbox отражает только доступные строки текущей страницы. Выбор вне страницы сохраняется.',
    },
    {
      index: 5,
      name: 'Нижняя панель',
      description:
        'Количество выбранных записей и Pagination. При компактной ширине прокручивается только поверхность таблицы.',
    },
  ],
  meaning: {
    purpose:
      'Показывать связанные записи с одинаковыми свойствами, сохранять их связи при сравнении и действовать с выбранным набором.',
    dos: [
      'Используйте постоянный key записи, общий для всех страниц и запросов.',
      'Передавайте строки в принятом порядке; sort-change / onSortChange только запрашивает сортировку.',
      'Помечайте именующий столбец rowHeader, выравнивайте числа по end.',
      'Сохраняйте текущие строки и передавайте busy при загрузке следующего порядка.',
    ],
    donts: [
      'Не используйте индекс массива как ключ.',
      'Не очищайте выбранность автоматически при фильтрации.',
      'Не превращайте всю строку в кнопку: оставляйте действия отдельными нативными контролами.',
    ],
  },
  liveExample: {
    make: live,
    controls: [
      {
        kind: 'select',
        label: 'Размер',
        attribute: 'size',
        options: [
          { label: 'Small', value: 's' },
          { label: 'Medium', value: 'm' },
        ],
      },
      { kind: 'toggle', label: 'Разделители', attribute: 'separated' },
    ],
  },
  api: {
    props: [
      {
        name: 'columns',
        type: 'LabDataTableColumn[]',
        description:
          'key, label, align=start|end, sortable и rowHeader. Ключи обязательны и уникальны.',
      },
      {
        name: 'rows',
        type: 'LabDataTableRow[]',
        description:
          'key и cells по ключам столбцов; label, disabled и level необязательны. Значение ячейки — строка, число или { label, caption, level, slot }.',
      },
      {
        name: 'caption',
        type: 'string',
        description: 'Доступное название настоящей таблицы и её области прокрутки.',
      },
      {
        name: 'size / striped / separated',
        type: "'s' | 'm' / boolean / boolean",
        default: 'm / true / false',
        description:
          'Минимальная высота строк 48/64, чередование уровней и горизонтальные разделители. Длинное содержимое может увеличить высоту.',
      },
      {
        name: 'selectedKeys / defaultSelectedKeys',
        type: 'string[]',
        description:
          'selectedKeys задаёт управляемую выбранность; при undefined действует внутренний набор с defaultSelectedKeys. В Compose выбранность управляемая через Set<String>.',
      },
      {
        name: 'selectable',
        type: 'boolean',
        default: 'false',
        description:
          'Показывает Checkbox в заголовке и каждой строке. disabled блокирует выбор отдельной строки.',
      },
      {
        name: 'sort',
        type: 'LabDataTableSort | null',
        default: 'null',
        description:
          '{ column, direction: ascending | descending } описывает уже принятый порядок. Компонент не переставляет строки.',
      },
      {
        name: 'busy / stickyHeader',
        type: 'boolean',
        default: 'false',
        description:
          'busy сохраняет строки, выставляет aria-busy и временно блокирует запросы. stickyHeader закрепляет заголовки внутри прокрутки. Ограничьте размер таблицы обычным max-block-size на lab-data-table или style={{ maxBlockSize }} в React; панели остаются за областью прокрутки.',
      },
      {
        name: 'renderCell',
        type: '(value, row, column) => content',
        description:
          'Настраивает содержимое, сохраняя td/th. renderDataTableCell в Lit и DataTableCell в React дают авторскую анатомию leading/label/caption/trailing.',
      },
      {
        name: 'translations',
        type: 'Partial<LabDataTableTranslations>',
        description:
          'Имена выбора строк, сообщения пустоты/загрузки/выбранности и названия действий сортировки.',
      },
    ],
    events: [
      {
        name: 'selection-change',
        type: '{ selectedKeys: string[] }',
        description:
          'Новый набор ключей; в React onSelectionChange(keys). Изменение страницы затрагивает только её доступные строки.',
      },
      {
        name: 'sort-change',
        type: 'LabDataTableSort',
        description:
          'Запрос сортировки; в React onSortChange(sort). Возвращайте sort и rows вместе после принятия запроса.',
      },
    ],
    slots: [
      {
        name: 'top / bottom',
        description:
          'Верхняя и нижняя композиции; в React одноимённые props, в Compose composable lambdas.',
      },
      { name: 'empty', description: 'Пустое состояние в одной ячейке, охватывающей все столбцы.' },
      {
        name: 'cell.slot',
        description:
          'Именованный light-DOM слот отдельной ячейки в Lit. В React используйте renderCell.',
      },
    ],
  },
};
