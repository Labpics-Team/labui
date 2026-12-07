import type { ComponentDoc } from '../template/component-doc.js';
import { dateApi, dateExample } from './calendar.shared.js';

export const datePickerDoc: ComponentDoc = {
  slug: 'date-picker',
  tag: 'lab-date-picker',
  title: 'Date Picker',
  summary:
    'Поле ISO и авторский Calendar в открываемой панели. Пустое значение, выбор диапазона и ограничения совпадают с Calendar.',
  status: { kind: 'stable' },
  statesMatrix: {
    axes: [
      {
        name: 'Выбор',
        attribute: 'selection-mode',
        options: [
          { label: 'Дата', value: 'single' },
          { label: 'Диапазон', value: 'range' },
        ],
      },
    ],
    make: (attrs) => dateExample(true, attrs),
  },
  anatomy: [
    {
      index: 1,
      name: 'Input',
      description:
        'Общая авторская рамка и оптические отступы Input. Формат YYYY-MM-DD исключает неоднозначность локального разбора.',
    },
    {
      index: 2,
      name: 'Calendar',
      description:
        'Тот же компонент, геометрия и границы дат. Web использует верхний слой браузера, Compose — платформенную модальность и оформление Lab UI.',
    },
    {
      index: 3,
      name: 'Очистка',
      description:
        'Возвращает пустой выбор. Неверный ввод остаётся в редакторе с сообщением; допустимая дата не подставляется автоматически.',
    },
  ],
  meaning: {
    purpose:
      'Компактный выбор даты для формы. Enter или потеря фокуса проверяют введённую дату. Alt + Arrow Down открывает календарь; Escape закрывает панель и возвращает фокус.',
    dos: [
      'Дайте полю видимую подпись.',
      'Передайте min/max и недоступные дни из фактической доступности.',
      'В диапазоне принимайте обе даты; незавершённый диапазон не отправляется в форме.',
    ],
    donts: [
      'Не смешивайте даты с часовыми поясами.',
      'Не заменяйте пустую дату сегодняшней при сохранении.',
    ],
  },
  liveExample: { make: () => dateExample(true, { 'selection-mode': 'range' }), controls: [] },
  api: {
    ...dateApi,
    props: [
      ...dateApi.props,
      {
        name: 'open / default-open',
        type: 'boolean | null',
        description: 'Управляемая либо локальная открытость панели.',
      },
      {
        name: 'label / placeholder / helper / error',
        type: 'string',
        description: 'Подпись, формат и сообщения для редактора.',
      },
    ],
    events: [
      ...dateApi.events,
      {
        name: 'open-change',
        description: 'detail { open }. Запрос открыть или закрыть календарь.',
      },
    ],
  },
};
