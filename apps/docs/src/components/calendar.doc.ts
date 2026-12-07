import type { ComponentDoc } from '../template/component-doc.js';
import { dateApi, dateExample } from './calendar.shared.js';

export const calendarDoc: ComponentDoc = {
  slug: 'calendar',
  tag: 'lab-calendar',
  title: 'Calendar',
  summary:
    'Календарная дата или непрерывный диапазон: границы, недоступные дни, клавиатура и события по дням.',
  status: { kind: 'stable' },
  statesMatrix: {
    axes: [
      {
        name: 'Размер',
        attribute: 'size',
        options: [
          { label: 'Small', value: 's' },
          { label: 'Medium', value: 'm' },
        ],
      },
      {
        name: 'Выбор',
        attribute: 'selection-mode',
        options: [
          { label: 'Дата', value: 'single' },
          { label: 'Диапазон', value: 'range' },
        ],
      },
    ],
    make: (attrs) => dateExample(false, attrs),
  },
  anatomy: [
    {
      index: 1,
      name: 'Calendar/Mini',
      description:
        'Авторская поверхность Base, радиус 24 px, два размера. Small переносит стрелки по сторонам заголовка; Medium оставляет их справа.',
    },
    {
      index: 2,
      name: 'Gridcell',
      description:
        'Шесть недель, локализованные заголовки дней, выбранность и цельная полоса диапазона. Семантика grid и один переход Tab внутрь сетки.',
    },
    {
      index: 3,
      name: 'Status Dots',
      description: 'От нуля до пяти точек 4 px под датой. Потребитель передаёт реальные события.',
    },
  ],
  meaning: {
    purpose:
      'Выбор даты в постоянно видимой сетке. Стрелки перемещают фокус по дням, Home/End — по неделе, Page Up/Down — по месяцам, Shift + Page — по годам; Enter или пробел выбирают день.',
    dos: [
      'Передавайте даты без времени и часового пояса.',
      'Оставляйте [] для пустого выбора.',
      'При controlled-входе принимайте запрос явно; отказ сохраняет прежнюю выбранность.',
    ],
    donts: [
      'Не передавайте timestamp вместо даты.',
      'Не используйте индикаторы для недоступности: для неё есть unavailable-dates.',
    ],
  },
  liveExample: { make: () => dateExample(false, { 'selection-mode': 'range' }), controls: [] },
  api: dateApi,
};
