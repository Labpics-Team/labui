import '@labpics/ui-core/dock';
import type { ComponentDoc } from '../template/component-doc.js';
import star from './dock-star.svg?raw';

function make(attrs: Readonly<Record<string, string | boolean>> = {}): HTMLElement {
  const dock = document.createElement('lab-dock');
  const count = attrs.count === 'short' ? 3 : 9;
  dock.label = 'Избранные пространства';
  dock.items = Array.from({ length: count }, (_, index) => ({
    value: `space-${index + 1}`,
    label: `Пространство ${index + 1}`,
  }));
  dock.value = 'space-1';
  dock.disabled = !!attrs.disabled;
  for (const item of dock.items) {
    const icon = document.createElement('span');
    icon.slot = `icon-${item.value}`;
    icon.innerHTML = star;
    dock.append(icon);
  }
  dock.addEventListener('activate', (event) => {
    dock.value = (event as CustomEvent<{ value: string }>).detail.value;
  });
  return dock;
}

export const dockDoc: ComponentDoc = {
  slug: 'dock',
  tag: 'lab-dock',
  title: 'Dock',
  status: { kind: 'stable' },
  summary:
    'Панель основных направлений и команд. Увеличение помогает указателю и клавиатуре, текущий раздел задаётся приложением.',
  statesMatrix: {
    axes: [
      {
        name: 'Состав',
        attribute: 'count',
        options: [
          { label: 'Три направления', value: 'short' },
          { label: 'Авторская композиция · 9', value: 'full' },
        ],
      },
    ],
    make,
  },
  anatomy: [
    {
      index: 1,
      name: 'Поверхность',
      description:
        'Soft, высота 80, padding 16, gap 12, radius 28. Компонент размещается в потоке; приложение выбирает его положение на экране.',
    },
    {
      index: 2,
      name: 'Пункт',
      description:
        'Размер 48, radius 12, иконка 24. Иконка либо изображение на всю поверхность; подпись всегда доступна.',
    },
    {
      index: 3,
      name: 'Увеличение',
      description:
        'Активный пункт 80 с иконкой 32; соседи 56. Нижние края сохраняют одну линию, панель остаётся высотой 80.',
    },
    {
      index: 4,
      name: 'Текущий раздел',
      description: 'Метка снизу и aria-current/selected. Значение приходит из маршрута приложения.',
    },
  ],
  meaning: {
    purpose:
      'Дать быстрый доступ к небольшому устойчивому набору пространств, приложений или главных действий.',
    dos: [
      'Выбирайте узнаваемые и различающиеся иконки; звёзды в матрице повторяют авторский образец.',
      'Передавайте href для веб-навигации и value для текущего раздела.',
      'Сохраняйте порядок направлений; на узком экране работает локальная прокрутка.',
      'Учитывайте свободное место над панелью для увеличенного пункта.',
    ],
    donts: [
      'Не заменяйте Dock большой каталог или дерево разделов.',
      'Не меняйте текущий раздел лишь по наведению.',
      'Не делайте только картинку интерактивной: область всего пункта является ссылкой или кнопкой.',
    ],
  },
  liveExample: {
    make: () => make({ count: 'short' }),
    controls: [{ kind: 'toggle', label: 'Недоступно', attribute: 'disabled' }],
  },
  api: {
    props: [
      {
        name: 'items',
        type: 'LabDockItem[]',
        description:
          'value, label, необязательные href, image, icon и disabled. value уникален; label обязателен.',
      },
      { name: 'label', type: 'string', description: 'Доступное название навигации.' },
      {
        name: 'value',
        type: 'string',
        description:
          'Текущее направление. Компонент запрашивает переход, приложение принимает его и обновляет value.',
      },
      {
        name: 'disabled',
        type: 'boolean',
        default: 'false',
        description: 'Блокирует все ссылки и команды.',
      },
      {
        name: 'LabDock',
        description:
          'Compose использует value/label/destination/disabled и onActivate(item). Изображения предоставляет приложение через icon(scope, item), без собственной сетевой зависимости.',
      },
    ],
    events: [
      {
        name: 'activate / onActivate',
        description:
          'value выбранного пункта. В Lit событие отменяемое; React возвращает false, чтобы роутер обработал переход вместо браузера.',
      },
    ],
    slots: [
      {
        name: 'icon-<value> / item.icon / renderIcon',
        description:
          'Декоративная иконка. Веб image заполняет пункт целиком. Без иконки остаётся первая буква доступной подписи.',
      },
    ],
  },
};
