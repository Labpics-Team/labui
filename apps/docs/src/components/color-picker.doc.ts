import '@labpics/ui-core/color-picker';
import type { ComponentDoc } from '../template/component-doc.js';
function example(attrs: Readonly<Record<string, string | boolean>> = {}): HTMLElement {
  const root = document.createElement('section');
  const preview = document.createElement('div');
  preview.style.cssText =
    'height:48px;max-width:390px;border-radius:12px;background:#1f6ded;margin-bottom:16px';
  preview.setAttribute('aria-hidden', 'true');
  const color = document.createElement('lab-color-picker');
  color.locale = 'ru-RU';
  color.label = 'Цвет проекта';
  for (const [key, value] of Object.entries(attrs))
    if (value !== false) color.setAttribute(key, value === true ? '' : value);
  const output = document.createElement('p');
  output.setAttribute('role', 'status');
  output.textContent = '#1f6ded';
  color.addEventListener('value-change', (event) => {
    const value = (event as CustomEvent<{ value: string }>).detail.value;
    preview.style.background = value;
    output.textContent = value;
  });
  root.append(preview, color, output);
  return root;
}
export const colorPickerDoc: ComponentDoc = {
  slug: 'color-picker',
  tag: 'lab-color-picker',
  title: 'Color Picker',
  summary:
    'Авторские Grid, Spectrum и Sliders во всех пяти моделях: HSB, HSL, LCH, RGB и HEX. Цвет, охват и прозрачность сохраняются при смене редактора.',
  status: { kind: 'stable' },
  statesMatrix: {
    axes: [
      {
        name: 'Представление',
        attribute: 'default-view',
        options: [
          { label: 'Grid', value: 'grid' },
          { label: 'Spectrum', value: 'spectrum' },
          { label: 'Sliders', value: 'sliders' },
        ],
      },
      {
        name: 'Модель',
        attribute: 'default-format',
        options: ['hsb', 'hsl', 'lch', 'rgb', 'hex'].map((value) => ({
          label: value.toUpperCase(),
          value,
        })),
      },
    ],
    make: example,
  },
  anatomy: [
    {
      index: 1,
      name: 'Панель',
      description:
        'Авторские 390 px, отступ 24 px, радиус 32 px и материал Elevated. Геометрия, типографика, 120 цветов палитры и обе иконки происходят из одного профиля Figma.',
    },
    {
      index: 2,
      name: 'Spectrum',
      description:
        'HSB/HSL редактируются в плоскости насыщенности и яркости/светлоты. LCH показывает две настоящие плоскости: Lightness–Chroma и Hue–Chroma.',
    },
    {
      index: 3,
      name: 'Модели и каналы',
      description:
        'Точные числа, клавиатурные ползунки и прозрачность. Цветовой охват P3/Rec. 2020 показывается на графике; выбор модели не обрезает исходное значение.',
    },
  ],
  meaning: {
    purpose:
      'Редактирование конкретного цвета в палитре, теме или оформлении продукта. На web состояние передаётся CSS-цветом; на native LabColorValue хранит исходные координаты без округления. RGB/HEX — редакторы sRGB: явное редактирование в них переводит цвет в sRGB.',
    dos: [
      'Храните значение из value-change, включая альфа-канал и исходное цветовое пространство.',
      'Для управляемого выбора принимайте запрос присвоением value.',
      'Преобразуйте цвет в нужный охват только на границе экспорта.',
      'Для закрываемой панели задайте dismissible и обработайте close; в React передайте onClose.',
    ],
    donts: [
      'Не храните только HEX, если продукт принимает P3 или LCH.',
      'Не принимайте CSS var() вместо конкретного цвета.',
      'Не обещайте системную пипетку на всех платформах: web использует доступный EyeDropper, native принимает платформенное действие onEyeDrop.',
    ],
  },
  liveExample: { make: () => example(), controls: [] },
  api: {
    props: [
      {
        name: 'value / default-value',
        type: 'string | null',
        default: '#1f6ded',
        description:
          'Конкретный CSS-цвет. null оставляет локальное состояние Lit; в React опускают value. Поддерживаются HEX, RGB, HSL, LCH, display-p3 и rec2020. Неверный цвет не принимается.',
      },
      {
        name: 'format / default-format',
        type: "'hsb' | 'hsl' | 'lch' | 'rgb' | 'hex' | null",
        default: 'hsb',
        description: 'Управляемая либо начальная модель. Изменение модели не меняет цвет.',
      },
      {
        name: 'view / default-view',
        type: "'grid' | 'spectrum' | 'sliders' | null",
        default: 'spectrum',
        description: 'Управляемое либо начальное представление.',
      },
      {
        name: 'label / locale / messages',
        description:
          'Видимая подпись и русские/английские служебные тексты либо собственный перевод.',
      },
      {
        name: 'name / disabled / readonly / required / invalid',
        description:
          'Стандартная форма и состояния. Отказ controlled-потребителя сохраняет принятый цвет в ползунках и FormData. Сброс отменяем и восстанавливает default-value.',
      },
      {
        name: 'dismissible',
        type: 'boolean',
        default: 'false',
        description: 'Показывает авторскую кнопку закрытия. В React кнопка появляется при onClose.',
      },
    ],
    events: [
      {
        name: 'value-change',
        description:
          'detail { value: string } — запрос принять конкретный CSS-цвет без скрытого сужения цветового охвата.',
      },
      {
        name: 'format-change / view-change',
        description:
          'detail { format } либо { view }. В controlled-режиме потребитель принимает новое представление явно.',
      },
      { name: 'close', description: 'Просьба закрыть содержащую редактор панель.' },
    ],
    slots: [],
  },
};
