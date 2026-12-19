import type { LabChartData, LabChartPoint, LabChartSegment } from '@labpics/ui-core';
const values = [78, 65, 71, 58, 77, 52, 58, 45, 52, 32, 44, 84, 59, 71, 46, 72];
const points: LabChartPoint[] = values.map((value, i) => ({
  key: `day-${i}`,
  label: `${i + 12} сен`,
  value,
}));
const segments: LabChartSegment[] = [
  { key: 'blue', label: 'Дизайн', value: 37.5, color: 'blue', emphasized: true },
  { key: 'orange', label: 'Разработка', value: 25, color: 'orange' },
  { key: 'indigo', label: 'Исследование', value: 20.8, color: 'indigo' },
  { key: 'purple', label: 'Проверка', value: 8.4, color: 'purple' },
  { key: 'pink', label: 'Документация', value: 4.2, color: 'pink' },
  { key: 'green', label: 'Поддержка', value: 1.6, color: 'green' },
  { key: 'teal', label: 'Обучение', value: 1.2, color: 'teal' },
  { key: 'mint', label: 'Прочее', value: 1.3, color: 'mint' },
];
/** Fixed illustrative data; examples do not pretend to report live business metrics. */
export const chartExamples: Record<LabChartData['kind'], LabChartData> = {
  line: { kind: 'line', series: [{ key: 'visits', label: 'Просмотры', points }] },
  bar: {
    kind: 'bar',
    series: [
      {
        key: 'activity',
        label: 'Активность',
        points: [
          1.8, 1.7, 1.8, 2.1, 0.6, 1.8, 1.6, 1.7, 1.9, 1.3, 1.8, 1.2, 2.3, 1.4, 1.2, 2.5, 0.6, 0.6,
          0.8, 1.2, 1.9, 1.7, 1.95, 1.7, 2.2,
        ].map((value, i) => ({ key: `hour-${i}`, label: String(i % 24).padStart(2, '0'), value })),
      },
    ],
  },
  column: {
    kind: 'column',
    series: [
      {
        key: 'range',
        label: 'Диапазон',
        points: values.map((v, i) => ({
          key: `range-${i}`,
          label: `${i + 12} сен`,
          low: (v - 30) / 20,
          high: v / 20,
          muted: i > 9,
        })),
      },
    ],
  },
  candlestick: {
    kind: 'candlestick',
    points: values.slice(0, 14).map((v, i) => {
      const open = v / 20;
      const close = (values[i + 1] ?? v) / 20;
      return {
        key: `candle-${i}`,
        label: `${i + 12} сен`,
        open,
        close,
        high: Math.max(open, close) + 0.3,
        low: Math.min(open, close) - 0.3,
      };
    }),
  },
  scatter: {
    kind: 'scatter',
    series: [
      {
        key: 'observations',
        label: 'Наблюдения',
        points: values.map((y, i) => ({
          key: `point-${i}`,
          label: `Наблюдение ${i + 1}`,
          x: i * 2 + 1,
          y,
        })),
      },
    ],
  },
  pie: { kind: 'pie', segments },
  donut: { kind: 'donut', segments },
  ring: {
    kind: 'ring',
    segments: [
      { key: 'design', label: 'Дизайн', value: 96, maximum: 100, color: 'blue' },
      { key: 'code', label: 'Код', value: 84, maximum: 100, color: 'orange' },
      { key: 'review', label: 'Проверка', value: 75, maximum: 100, color: 'indigo' },
    ],
  },
  radar: {
    kind: 'radar',
    axes: ['Качество', 'Удобство', 'Скорость', 'Полнота', 'Ясность', 'Доступность'].map(
      (label, i) => ({ key: `axis-${i}`, label, maximum: 100 }),
    ),
    series: [
      {
        key: 'current',
        label: 'Текущий вариант',
        values: [100, 76, 52, 32, 77, 30],
        color: 'blue',
      },
      {
        key: 'previous',
        label: 'Предыдущий вариант',
        values: [55, 95, 78, 80, 58, 96],
        color: 'red',
      },
    ],
  },
};
