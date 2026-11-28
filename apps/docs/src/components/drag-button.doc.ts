import '@labpics/ui-core/drag-button';
import type { ComponentDoc } from '../template/component-doc.js';
function make(attrs: Readonly<Record<string, string | boolean>> = {}) {
  const element = document.createElement('lab-drag-button');
  element.style.inlineSize = 'min(32rem, 100%)';
  for (const [name, value] of Object.entries(attrs))
    if (value !== false && !(name === 'disabled' && value === ''))
      element.setAttribute(name, value === true ? '' : value);
  return element;
}
export const dragButtonDoc: ComponentDoc = {
  slug: 'drag-button',
  tag: 'lab-drag-button',
  title: 'Подтверждение перетаскиванием',
  summary:
    'Явное подтверждение действия: перетаскивание до края, клавиатура или обычная активация кнопки.',
  status: { kind: 'stable' },
  statesMatrix: {
    axes: [
      {
        name: 'Состояние',
        attribute: 'state',
        options: ['idle', 'loading', 'success', 'error'].map((value) => ({ label: value, value })),
      },
      {
        name: 'Доступность',
        attribute: 'disabled',
        options: [
          { label: 'Enabled', value: '' },
          { label: 'Disabled', value: 'true' },
        ],
      },
    ],
    make,
  },
  anatomy: [
    {
      index: 1,
      name: 'Дорожка',
      description: 'Высота 56 px, радиус 20 px, внутренний отступ 4 px. Длина следует контейнеру.',
    },
    {
      index: 2,
      name: 'Кнопка',
      description:
        'Авторский Button M 48 × 48 px, радиус 16 px. Для success/error занимает всю дорожку.',
    },
    {
      index: 3,
      name: 'Подпись',
      description: 'Geist Medium 16/24; во время перетаскивания постепенно скрывается.',
    },
  ],
  meaning: {
    purpose:
      'Предложить осознанное подтверждение с понятным жестом и равноценным способом без перетаскивания.',
    dos: [
      'Формулируйте действие в confirmLabel.',
      'Обновляйте state после ответа приложения.',
      'Сохраняйте обработчик операции идемпотентным.',
    ],
    donts: [
      'Не используйте жест как проверку личности или защиту от случайного нажатия.',
      'Не подтверждайте операцию только по изменению внешнего state.',
    ],
  },
  liveExample: {
    make: () => {
      const wrapper = document.createElement('div');
      const button = make();
      button.label = 'Отправить';
      const message = document.createElement('output');
      message.textContent = 'Ожидает подтверждения';
      button.addEventListener('confirm', (event) => {
        button.state = 'success';
        message.textContent = `Подтверждено: ${(event as CustomEvent<{ source: string }>).detail.source}`;
      });
      const reset = document.createElement('button');
      reset.type = 'button';
      reset.textContent = 'Сначала';
      reset.onclick = () => {
        button.state = 'idle';
        message.textContent = 'Ожидает подтверждения';
      };
      wrapper.append(button, message, reset);
      return wrapper;
    },
    controls: [],
  },
  api: {
    slots: [],
    props: [
      {
        name: 'state',
        type: "'idle' | 'loading' | 'success' | 'error'",
        default: "'idle'",
        description: 'Принятое состояние приложения. Компонент не симулирует запрос или результат.',
      },
      {
        name: 'disabled',
        type: 'boolean',
        default: 'false',
        description: 'Запрещает подтверждение всеми способами.',
      },
      {
        name: 'label / confirmLabel',
        type: 'string',
        description: 'Видимая подсказка и доступное имя действия.',
      },
      {
        name: 'loadingLabel / successLabel / errorLabel',
        type: 'string',
        description: 'Локализуемые подписи ожидания, результата и повторной попытки.',
      },
    ],
    events: [
      {
        name: 'confirm',
        type: "{ source: 'drag' | 'activation' }",
        description:
          'Одно событие после полного жеста или активации. Незавершённый жест, Escape и pointercancel не подтверждают действие.',
      },
    ],
  },
};
