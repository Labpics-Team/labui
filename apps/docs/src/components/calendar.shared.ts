import '@labpics/ui-core/calendar';
import '@labpics/ui-core/date-picker';
import type { ComponentDoc } from '../template/component-doc.js';

export function dateExample(
  picker: boolean,
  attrs: Readonly<Record<string, string | boolean>> = {},
): HTMLElement {
  const section = document.createElement('section');
  const calendar = picker
    ? document.createElement('lab-date-picker')
    : document.createElement('lab-calendar');
  calendar.label = picker ? 'Период исследования' : 'Календарь исследования';
  calendar.locale = 'ru-RU';
  calendar.startOfWeek = 1;
  calendar.defaultFocusedValue = '2025-05-15';
  calendar.min = '2025-05-01';
  calendar.max = '2025-06-30';
  calendar.unavailableDates = ['2025-05-20'];
  calendar.indicators = { '2025-05-14': 2, '2025-05-16': 3 };
  calendar.defaultValue = ['2025-05-15'];
  for (const [key, value] of Object.entries(attrs))
    if (value !== false) calendar.setAttribute(key, value === true ? '' : value);
  const output = document.createElement('p');
  output.setAttribute('role', 'status');
  output.textContent = 'Выбрано: 2025-05-15';
  calendar.addEventListener('value-change', (event) => {
    const value = (event as CustomEvent<{ value: string[] }>).detail.value;
    output.textContent = value.length ? `Выбрано: ${value.join(' — ')}` : 'Дата не выбрана';
  });
  section.append(calendar, output);
  return section;
}

export const dateApi: ComponentDoc['api'] = {
  props: [
    {
      name: 'value / default-value',
      type: 'readonly string[] | null',
      description:
        'ISO YYYY-MM-DD. null оставляет локальное состояние; [] явно задаёт пустое controlled-значение. В React value опускают для локального состояния.',
    },
    {
      name: 'selection-mode',
      type: "'single' | 'range'",
      default: 'single',
      description:
        'Одна дата либо непрерывный диапазон. Первый выбор диапазона содержит одну дату, завершённый — две.',
    },
    {
      name: 'min / max / unavailable-dates',
      type: 'string / string / readonly string[]',
      description:
        'Включительные границы и недоступные дни. Диапазон не проходит через недоступную дату.',
    },
    {
      name: 'default-focused-value',
      type: 'string',
      description:
        'Начальный месяц без принудительного выбора даты. Передавайте в SSR для независимости от текущего времени.',
    },
    {
      name: 'size',
      type: "'s' | 'm'",
      default: 'm',
      description:
        'Авторские Small 320 px и Medium 400 px. Сетка остаётся доступной при сужении контейнера и увеличении шрифта.',
    },
    {
      name: 'locale / start-of-week / messages',
      description:
        'Названия дат через Intl; 0 — воскресенье, 1 — понедельник. Служебные подписи встроены для русского и английского, остальные задаются messages.',
    },
    {
      name: 'indicators',
      type: 'Record<string, number>',
      description: 'Число событий по ISO-дате, от 0 до 5 авторских точек.',
    },
    {
      name: 'disabled / readonly / required / invalid / name',
      description:
        'Состояния поля и стандартная форма. Полный диапазон отправляет два значения одного name; form.reset() восстанавливает default-value без события изменения.',
    },
  ],
  events: [
    {
      name: 'value-change',
      description:
        'detail { value, complete }. В controlled-режиме это запрос: присвойте новый value, чтобы принять его.',
    },
    {
      name: 'focus-change',
      description: 'detail { focusedValue }. Навигация меняет фокус, сохраняя выбранную дату.',
    },
  ],
  slots: [],
};
