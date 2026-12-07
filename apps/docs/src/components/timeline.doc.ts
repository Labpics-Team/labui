import '@labpics/ui-core/timeline';
import type { ComponentDoc } from '../template/component-doc.js';
function make(attrs: Readonly<Record<string, string | boolean>> = {}) {
  const element = document.createElement('lab-timeline');
  element.items = [
    {
      key: 'brief',
      title: 'Задача согласована',
      description: 'Цель и критерии качества определены.',
      status: 'complete',
    },
    {
      key: 'design',
      title: 'Дизайн в работе',
      description: 'Проверяем сценарии на реальных данных.',
      status: 'current',
    },
    {
      key: 'delivery',
      title: 'Доставка',
      description: 'Публикуем проверенный результат.',
      status: 'upcoming',
    },
  ];
  element.style.inlineSize = '100%';
  for (const [name, value] of Object.entries(attrs))
    if (value !== false) element.setAttribute(name, value === true ? '' : value);
  return element;
}
const orientations = [
  { label: 'Vertical', value: 'vertical' },
  { label: 'Horizontal', value: 'horizontal' },
];
export const timelineDoc: ComponentDoc = {
  slug: 'timeline',
  tag: 'lab-timeline',
  title: 'Ход работы',
  summary: 'Последовательность событий или этапов с одним текущим шагом.',
  status: { kind: 'stable' },
  statesMatrix: {
    axes: [{ name: 'Направление', attribute: 'orientation', options: orientations }],
    make,
  },
  anatomy: [
    {
      index: 1,
      name: 'Шаг',
      description:
        'Круг 12 px и описание события. Завершённый и текущий этапы выделены цветом бренда.',
    },
    {
      index: 2,
      name: 'Связь',
      description:
        'Соединитель следует состоянию шага. После последнего элемента линия отсутствует по построению.',
    },
    {
      index: 3,
      name: 'Подписи',
      description:
        'Вертикальный вариант содержит заголовок 20/20, описание 16/24 и необязательную подпись 12/12. Компактный горизонтальный вариант сохраняет подписи для скринридера.',
    },
  ],
  meaning: {
    purpose: 'Помочь понять порядок, завершённые этапы и текущее положение.',
    dos: [
      'Используйте постоянные ключи событий.',
      'Называйте шаги словами, сохраняющими смысл без цвета.',
      'Оставляйте только один current.',
    ],
    donts: [
      'Не выдавайте приблизительный прогресс за точный.',
      'Не делайте декоративную линию интерактивной.',
    ],
  },
  liveExample: {
    make,
    controls: [
      { kind: 'select', label: 'Направление', attribute: 'orientation', options: orientations },
    ],
  },
  api: {
    props: [
      {
        name: 'items',
        type: 'readonly LabTimelineItem[]',
        description:
          'Ключ, заголовок, описание, подпись и complete/current/upcoming. Повторяющиеся ключи и несколько current отклоняются.',
      },
      {
        name: 'orientation',
        type: "'vertical' | 'horizontal'",
        default: "'vertical'",
        description: 'Развёрнутая последовательность или компактная дорожка.',
      },
      {
        name: 'label',
        type: 'string',
        default: "'Ход работы'",
        description: 'Доступное имя упорядоченного списка.',
      },
    ],
    events: [],
    slots: [
      {
        name: 'item-<key> или items[].slot',
        description: 'Содержимое конкретного шага. React использует renderItem.',
      },
    ],
  },
};
