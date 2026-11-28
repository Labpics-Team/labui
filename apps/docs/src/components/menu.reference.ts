import '@labpics/ui-core/menu';
import '@labpics/ui-core/context-menu';
import '@labpics/ui-core/menubar';
import '@labpics/ui-core/button';
import type { LabMenuCheckedChange, LabMenuGroup, LabMenuItem } from '@labpics/ui-core';
import type { ComponentDoc } from '../template/component-doc.js';

const items: readonly LabMenuItem[] = [
  { value: 'rename', label: 'Переименовать', shortcut: ['F2'] },
  {
    value: 'export',
    label: 'Экспортировать',
    children: [
      { value: 'svg', label: 'SVG' },
      { value: 'png', label: 'PNG' },
    ],
    separate: true,
  },
  { value: 'updates', label: 'Уведомления', type: 'checkbox', checked: true },
  { value: 'archive', label: 'В архив', disabled: true },
  { value: 'delete', label: 'Удалить', danger: true },
];
const groups: readonly LabMenuGroup[] = [
  { value: 'file', label: 'Файл', items },
  {
    value: 'view',
    label: 'Вид',
    items: [
      { value: 'zoom', label: 'Увеличить', shortcut: ['⌘', '+'] },
      { value: 'reset', label: 'Масштаб 100%' },
    ],
  },
];
const names = { menu: 'Menu', 'context-menu': 'Context Menu', menubar: 'Menubar' } as const;
type Kind = keyof typeof names;

function example(kind: Kind, disabled = false): HTMLElement {
  if (kind === 'menubar') {
    const bar = document.createElement('lab-menubar');
    bar.menus = groups;
    bar.label = 'Команды редактора';
    bar.disabled = disabled;
    return bar;
  }
  const menu = document.createElement(kind === 'menu' ? 'lab-menu' : 'lab-context-menu');
  menu.items = items;
  menu.label = kind === 'menu' ? 'Действия' : 'Обложка проекта';
  menu.disabled = disabled;
  if (kind === 'context-menu') {
    const preview = document.createElement('div');
    preview.style.cssText =
      'padding:24px;border:1px dashed var(--lab-border-base);border-radius:12px;background:var(--lab-bg-secondary);max-width:100%';
    preview.textContent = 'Обложка проекта · правая кнопка, долгое нажатие или Shift+F10';
    menu.append(preview);
  } else {
    const trigger = document.createElement('lab-button');
    trigger.slot = 'trigger';
    trigger.kind = 'border';
    trigger.type = 'neutral';
    trigger.size = 's';
    trigger.textContent = 'Действия';
    menu.append(trigger);
  }
  return menu;
}

function live(kind: Kind): HTMLElement {
  const wrap = document.createElement('div');
  wrap.style.cssText = 'display:grid;gap:16px;min-width:0';
  const element = example(kind);
  const status = document.createElement('output');
  status.setAttribute('aria-live', 'polite');
  status.textContent = 'Выберите команду';
  const update = (
    entries: readonly LabMenuItem[],
    value: string,
    checked: boolean,
  ): LabMenuItem[] =>
    entries.map((item) => ({
      ...item,
      checked: item.value === value ? checked : item.checked,
      children: item.children ? update(item.children, value, checked) : undefined,
    }));
  element.addEventListener('checked-change', (event) => {
    const change = (event as CustomEvent<LabMenuCheckedChange>).detail;
    if (element.localName === 'lab-menubar') {
      const bar = element as HTMLElementTagNameMap['lab-menubar'];
      bar.menus = bar.menus.map((group) => ({
        ...group,
        items: update(group.items, change.value, change.checked),
      }));
    } else {
      const menu = element as HTMLElementTagNameMap['lab-menu'];
      menu.items = update(menu.items, change.value, change.checked);
    }
    status.textContent = `Уведомления ${change.checked ? 'включены' : 'выключены'}`;
  });
  element.addEventListener('select', (event) => {
    const value = (event as CustomEvent<{ value: string }>).detail.value;
    if (value !== 'updates') status.textContent = `Выбрана команда: ${value}`;
  });
  wrap.append(element, status);
  return wrap;
}

export function menuReference({ slug: kind }: { slug: Kind }): ComponentDoc {
  const context = kind === 'context-menu';
  const bar = kind === 'menubar';
  return {
    slug: kind,
    tag: `lab-${kind}`,
    title: names[kind],
    status: { kind: 'stable' },
    summary: bar
      ? 'Связанные группы команд приложения. Один вход клавиатуры, переходы стрелками и общая панель действий.'
      : context
        ? 'Действия над конкретным объектом. Открывается правой кнопкой, долгим нажатием или с клавиатуры.'
        : 'Кнопка раскрывает действия. Вложенные команды и отмеченные пункты используют ту же авторскую панель.',
    statesMatrix: {
      axes: [
        {
          name: 'Доступность',
          attribute: 'disabled',
          options: [
            { label: 'Доступно', value: false },
            { label: 'Недоступно', value: true },
          ],
        },
      ],
      make: (attrs) => example(kind, !!attrs.disabled),
    },
    anatomy: [
      {
        index: 1,
        name: bar ? 'Панель групп' : context ? 'Объект' : 'Кнопка',
        description: bar
          ? 'Soft, padding 4, высота пункта 40. Активная группа получает светлую поверхность и тёмную подпись.'
          : context
            ? 'Именованная область объекта с фокусом. Shift+F10 открывает те же действия без указателя.'
            : 'Настоящая кнопка или LabButton в trigger. Никаких вложенных кнопок.',
      },
      {
        index: 2,
        name: 'Панель команд',
        description:
          'Elevated, ширина 256, radius 12, padding 4 и тонкий контур. При недостатке места список прокручивается внутри своей поверхности.',
      },
      {
        index: 3,
        name: 'Пункт',
        description:
          'Высота 40, верхний интервал 2, padding 8 × 12, radius 8. Label, иконка 16, Kbd и стрелка подменю.',
      },
      {
        index: 4,
        name: 'Состояние',
        description:
          'Нейтральный hover, опасный текст, недоступный пункт, checkbox/radio. checked отражает только принятое значение.',
      },
    ],
    meaning: {
      purpose: bar
        ? 'Организовать команды рабочего приложения по понятным группам.'
        : context
          ? 'Предложить действия именно над объектом, у которого вызвано меню.'
          : 'Собрать второстепенные действия, сохранив основное действие видимым.',
      dos: [
        'Задавайте постоянный уникальный value каждой команды во всём дереве.',
        'Обрабатывайте checked-change и передавайте обновлённые items; так приложение принимает или отклоняет выбор.',
        'Подписывайте команды глаголами, сохраняйте опасный смысл через danger.',
        'Показывайте ключевые действия и вне контекстного меню.',
      ],
      donts: [
        'Не используйте Menu как поле выбора значения формы.',
        'Не помещайте произвольные поля ввода или кнопки внутрь пункта.',
        'Не выдавайте подсказку shortcut за обработчик: сочетание клавиш исполняет приложение.',
      ],
    },
    liveExample: { make: () => live(kind), controls: [] },
    api: {
      props: [
        {
          name: bar ? 'menus' : 'items',
          type: bar ? 'LabMenuGroup[]' : 'LabMenuItem[]',
          description: bar
            ? 'Группы value/label/items/disabled. Порядок массива — порядок панели.'
            : 'value/label/disabled/danger, children, type=action|checkbox|radio, checked, shortcut, icon, separate, closeOnSelect.',
        },
        {
          name: 'label',
          type: 'string',
          description:
            'Доступное название группы команд или объекта. У обычного Menu это также подпись встроенной кнопки.',
        },
        {
          name: 'disabled',
          type: 'boolean',
          default: 'false',
          description: 'Блокирует открытие и убирает доступные действия уже открытого меню.',
        },
        ...(!bar
          ? [
              {
                name: 'open / defaultOpen',
                type: 'boolean | null / boolean',
                description:
                  'open контролирует видимость; null в Lit и undefined в React оставляют локальное состояние с defaultOpen.',
              },
              {
                name: 'placement',
                type: 'LabMenuPlacement',
                default: 'bottom-start',
                description:
                  'Предпочтительное положение; при крае окна панель сдвигается или меняет сторону.',
              },
            ]
          : []),
        {
          name: 'checked / onCheckedChange',
          description:
            'checked задаётся в записи пункта. Compose использует те же данные и callback (value, checked). Radio выбирает один вариант; группа значений задаётся приложением.',
        },
      ],
      events: [
        {
          name: 'select / onSelect',
          description:
            'Значение выбранной команды. Действия закрывают дерево; checkbox/radio по умолчанию сохраняют меню.',
        },
        {
          name: 'checked-change / onCheckedChange',
          description:
            '{ value, checked } — запрос изменения отметки без локального рассогласования.',
        },
        {
          name: 'open-change / onOpenChange',
          description: bar
            ? 'Изменение открытой группы. В Lit detail содержит value/open, в React возвращается value или null.'
            : 'Запрос открыть/закрыть меню. Escape возвращает фокус к контексту открытия.',
        },
      ],
      slots: [
        ...(!bar
          ? [
              {
                name: context ? 'default / children' : 'trigger',
                description: context
                  ? 'Содержимое объекта, над которым выполняются команды.'
                  : 'Lit: одна native button type=button или LabButton. React: callback ({ props, ref }) → Button/native button.',
              },
            ]
          : []),
        {
          name: 'item.icon / renderIcon',
          description:
            'Декоративная иконка пункта. Lit использует именованный слот; React — renderIcon(item); Compose — leading(item).',
        },
      ],
    },
  };
}
