import '@labpics/ui-core/alert';
import type { ComponentDoc } from '../template/component-doc.js';
function make(attrs: Readonly<Record<string, string | boolean>> = {}) {
  const element = document.createElement('lab-alert');
  element.heading = 'Изменения сохранены';
  element.description = 'Команда увидит новую версию проекта.';
  element.style.inlineSize = 'min(28.125rem, 100%)';
  for (const [name, value] of Object.entries(attrs))
    if (value !== false) element.setAttribute(name, value === true ? '' : value);
  return element;
}
const tones = [
  { label: 'Neutral', value: 'neutral' },
  { label: 'Danger', value: 'danger' },
];
export const alertDoc: ComponentDoc = {
  slug: 'alert',
  tag: 'lab-alert',
  title: 'Уведомление',
  summary:
    'Постоянное сообщение рядом с результатом действия. Важность объявления и цвет задаются отдельно.',
  status: { kind: 'stable' },
  statesMatrix: {
    axes: [
      { name: 'Тон', attribute: 'tone', options: tones },
      {
        name: 'Стопка',
        attribute: 'stack-count',
        options: [1, 2, 3].map((value) => ({ label: String(value), value: String(value) })),
      },
    ],
    make,
  },
  anatomy: [
    {
      index: 1,
      name: 'Поверхность',
      description:
        'Elevated, радиус 24 px, отступы 16 px. Дополнительные полосы обозначают очередь из двух или трёх уведомлений.',
    },
    {
      index: 2,
      name: 'Сообщение',
      description:
        'Заголовок Geist Medium 16/24 и описание Geist Regular 16/24. Текст переносится при увеличении шрифта.',
    },
    {
      index: 3,
      name: 'Закрытие',
      description:
        'Необязательная кнопка с доступным именем. Сообщение остаётся, пока человек или приложение его не закроет.',
    },
  ],
  meaning: {
    purpose:
      'Сообщить о результате, состоянии или ошибке без перемещения фокуса и прерывания текущей работы.',
    dos: [
      'Называйте результат и понятный следующий шаг.',
      'Используйте assertive только для срочного сообщения.',
      'В управляемом режиме принимайте open-change в состоянии приложения.',
    ],
    donts: [
      'Не скрывайте важную ошибку по таймеру.',
      'Не сообщайте об одной ошибке несколькими live-region одновременно.',
    ],
  },
  liveExample: {
    make: () => {
      const wrapper = document.createElement('div');
      const alert = make({ dismissible: true, 'stack-count': '3' });
      const restore = document.createElement('button');
      restore.type = 'button';
      restore.textContent = 'Показать снова';
      restore.addEventListener('click', () => {
        alert.open = true;
      });
      alert.addEventListener('lab-open-change', () => {
        alert.open = false;
      });
      wrapper.append(alert, restore);
      return wrapper;
    },
    controls: [],
  },
  api: {
    props: [
      {
        name: 'heading / description',
        type: 'string',
        description: 'Текст заголовка и пояснения.',
      },
      {
        name: 'tone',
        type: "'neutral' | 'danger'",
        default: "'neutral'",
        description: 'Семантический цвет знака.',
      },
      {
        name: 'priority',
        type: "'polite' | 'assertive'",
        default: "'polite'",
        description: 'status или alert для вспомогательных технологий; цвет не меняет срочность.',
      },
      {
        name: 'open / defaultOpen',
        type: 'boolean | null / boolean',
        default: 'null / true',
        description: 'Boolean управляет видимостью извне; null оставляет закрытие компоненту.',
      },
      {
        name: 'dismissible / dismissLabel',
        type: 'boolean / string',
        description: 'Кнопка закрытия и её доступное имя.',
      },
      {
        name: 'stackCount',
        type: 'number',
        default: '1',
        description: 'Число видимых слоёв, ограниченное диапазоном 1–3; очередь хранит приложение.',
      },
    ],
    events: [
      {
        name: 'lab-open-change',
        type: '{ open: false }',
        description: 'Запрос закрытия. preventDefault отменяет закрытие в неуправляемом режиме.',
      },
    ],
    slots: [
      { name: 'default', description: 'Дополнение к описанию.' },
      {
        name: 'icon',
        description: 'Необязательный декоративный знак вместо авторского alert-circle.',
      },
    ],
  },
};
