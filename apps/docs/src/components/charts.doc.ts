import '@labpics/ui-core/charts';
import type { LabChartData } from '@labpics/ui-core';
import type { ComponentDoc } from '../template/component-doc.js';
import { chartExamples } from './charts.examples.js';
const kinds = Object.keys(chartExamples) as LabChartData['kind'][];
function make(attrs: Readonly<Record<string, string | boolean>> = {}) {
  const chart = document.createElement('lab-charts');
  const kind = (attrs.kind ?? 'line') as LabChartData['kind'];
  chart.data = chartExamples[kind];
  chart.label = `Пример ${kind}`;
  chart.locale = 'ru-RU';
  chart.style.inlineSize = 'min(23.4375rem, 100%)';
  if (kind === 'ring') {
    chart.centerLabel = 'Цель';
    chart.centerValue = '100%';
  }
  return chart;
}
export const chartsDoc: ComponentDoc = {
  slug: 'charts',
  tag: 'lab-charts',
  title: 'Графики',
  summary:
    'Девять авторских представлений данных с общей геометрией, темой, клавиатурным просмотром и полной таблицей значений.',
  status: { kind: 'stable' },
  statesMatrix: {
    axes: [
      {
        name: 'Представление',
        attribute: 'kind',
        options: kinds.map((value) => ({ label: value, value })),
      },
    ],
    make,
  },
  anatomy: [
    {
      index: 1,
      name: 'Область данных',
      description:
        'Ширина исходного рисунка 375 px. Line/scatter — 210 px, bar — 300 px, column/candlestick — 268 px; SVG масштабируется по доступной ширине.',
    },
    {
      index: 2,
      name: 'Подписи и легенда',
      description:
        'Общие цвета рядов, авторская типографика. Геометрия считается только при изменении данных или языка.',
    },
    {
      index: 3,
      name: 'Значения',
      description:
        'Стрелки, Home и End выбирают точки; Escape скрывает подсказку. Таблица содержит все переданные значения, включая пропуски.',
    },
  ],
  meaning: {
    purpose:
      'Показать изменение, диапазон, распределение или сравнение без потери точных данных и доступности.',
    dos: [
      'Выбирайте тип по смыслу данных: column принимает low/high, candlestick — OHLC.',
      'Задавайте понятное имя графика и стабильные ключи рядов и точек.',
      'Обозначайте пропуски null: линия прервётся, таблица сохранит пропуск.',
      'Передавайте locale и объясняйте единицы измерения в description.',
    ],
    donts: [
      'Не заменяйте пропуск нулём.',
      'Не сравнивайте суммы независимых кольцевых шкал.',
      'Не скрывайте значимую информацию только в цвете или hover.',
    ],
  },
  liveExample: {
    make: () => {
      const wrapper = document.createElement('div');
      const select = document.createElement('select');
      select.setAttribute('aria-label', 'Тип графика');
      for (const kind of kinds) {
        const option = document.createElement('option');
        option.value = kind;
        option.textContent = kind;
        select.append(option);
      }
      const chart = make();
      select.onchange = () => {
        chart.data = chartExamples[select.value as LabChartData['kind']];
        chart.label = `Пример ${select.value}`;
        chart.centerValue = select.value === 'ring' ? '100%' : '';
        chart.centerLabel = select.value === 'ring' ? 'Цель' : '';
      };
      wrapper.append(select, chart);
      return wrapper;
    },
    controls: [],
  },
  api: {
    events: [],
    slots: [],
    props: [
      {
        name: 'data',
        type: 'LabChartData',
        description:
          'Объединение девяти типов по kind; неверные числа, повторные ключи, обратные диапазоны и нарушенный OHLC отклоняются.',
      },
      {
        name: 'label / description',
        type: 'string',
        description: 'Обязательное доступное имя и видимое пояснение.',
      },
      {
        name: 'locale',
        type: 'string',
        default: "'en-US'",
        description: 'Локаль форматирования чисел. ru включает русские подписи интерфейса.',
      },
      {
        name: 'showLegend',
        type: 'boolean',
        default: 'true',
        description: 'Показывает легенду рядов.',
      },
      {
        name: 'centerLabel / centerValue',
        type: 'string',
        description:
          'Подпись и явное значение в центре donut/ring. У donut по умолчанию сумма долей; ring не суммирует независимые шкалы.',
      },
    ],
  },
};
