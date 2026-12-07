import '@labpics/ui-core/chat-bubble';
import { makeChatMediaExample } from '../examples/chat-media.js';
import type { ComponentDoc } from '../template/component-doc.js';
function make(attrs: Readonly<Record<string, string | boolean>> = {}) {
  const message = document.createElement('lab-chat-bubble');
  message.author = 'Команда проекта';
  message.timestamp = '12:40';
  const kind = String(attrs.kind ?? 'text');
  if (kind === 'file') {
    const link = document.createElement('a');
    link.href = 'data:text/plain;charset=utf-8,Lab%20UI';
    link.download = 'lab-ui.txt';
    link.textContent = 'Скачать lab-ui.txt';
    message.append(link);
  } else if (kind === 'voice') {
    message.text = 'Аудиосообщение';
    const transcript = document.createElement('details');
    const summary = document.createElement('summary');
    summary.textContent = 'Расшифровка';
    const text = document.createElement('p');
    text.textContent = 'Макет готов к проверке.';
    transcript.append(summary, text);
    message.append(transcript);
  } else if (kind === 'link') {
    const link = document.createElement('a');
    link.href =
      'https://www.figma.com/community/file/1527814209910933331/lab-ui-components-icons-guides-lab-ui-v2-1';
    link.textContent = 'Lab UI — исходная библиотека';
    message.append(link);
  } else if (kind === 'content' || kind === 'contented-text') {
    const preview = document.createElement('div');
    preview.textContent = 'Версия 2.1';
    preview.style.cssText =
      'padding:2rem;background:var(--lab-fill-quaternary);border-radius:.5rem;color:var(--lab-label-primary)';
    if (kind === 'contented-text') {
      preview.slot = 'media';
      message.text = 'Обновила компоненты и состояния.';
    }
    message.append(preview);
  } else message.text = 'Проверила сценарий целиком. Можно собирать следующую версию.';
  for (const [name, value] of Object.entries(attrs))
    if (value !== false) message.setAttribute(name, value === true ? '' : value);
  return message;
}
const kinds = ['text', 'contented-text', 'content', 'file', 'voice', 'link'].map((value) => ({
  label: value,
  value,
}));
export const chatBubbleDoc: ComponentDoc = {
  slug: 'chat-bubble',
  tag: 'lab-chat-bubble',
  title: 'Сообщение',
  summary: 'Входящее или исходящее сообщение с текстом, цитатой, вложением и статусом доставки.',
  status: { kind: 'stable' },
  statesMatrix: {
    axes: [
      {
        name: 'Направление',
        attribute: 'direction',
        options: [
          { label: 'Incoming', value: 'incoming' },
          { label: 'Outgoing', value: 'outgoing' },
        ],
      },
      { name: 'Содержимое', attribute: 'kind', options: kinds },
    ],
    make,
  },
  anatomy: [
    {
      index: 1,
      name: 'Оболочка',
      description:
        'Радиус 16 px и авторский хвостик у текстовой поверхности. Content показывает медиа без подложки; Contented-text соединяет медиа с нижней текстовой поверхностью.',
    },
    {
      index: 2,
      name: 'Содержимое',
      description:
        'Текст Geist 16/24. mediaItems собирает 1–4 превью с заданным aspectRatio (квадрат по умолчанию), Play 48/64 px, Video-indicator и Progress 2 px. attachment добавляет авторскую кнопку 44 px. Состояние остаётся у приложения.',
    },
    {
      index: 3,
      name: 'Контекст',
      description:
        'Автор и цитата в семи цветах, необязательная миниатюра 44 px, время и исходные знаки доставки. У Content статус лежит поверх медиа; изменение статуса не перемещает фокус.',
    },
  ],
  meaning: {
    purpose:
      'Показать сообщение в хронологической беседе и сохранить действия доступными с клавиатуры.',
    dos: [
      'Задавайте role=log и имя на уровне списка сообщений.',
      'Передавайте текстовую расшифровку для аудио.',
      'Сохраняйте неотправленный текст и показывайте повторную отправку как реальную кнопку.',
    ],
    donts: [
      'Не помещайте role=alert на каждое сообщение.',
      'Не запускайте медиа автоматически.',
      'Не делайте всю оболочку кнопкой с вложенными действиями.',
    ],
  },
  liveExample: {
    make: makeChatMediaExample,
    controls: [],
  },
  api: {
    props: [
      {
        name: 'mediaItems',
        type: 'readonly LabChatMediaItem[]',
        description:
          'До четырёх image/video с уникальными id, alt и posterSrc. aspectRatio — конечное положительное width/height, по умолчанию 1; доступны все исходные отношения от 1:2 до 3:1. playing/loading, duration/elapsed, sizeLabel и progress 0–100 — принятые данные без собственного проигрывателя. Ряд с видео прокручивается, сохраняя место управления.',
      },
      {
        name: 'attachment',
        type: 'LabChatAttachment',
        description:
          'id, title, description и kind: playback/document/video/file/image. Playback показывает play/pause по принятому playing; остальные части запрашивают open. progress задаёт компактный индикатор.',
      },
      {
        name: 'mediaLabels',
        type: 'Partial<LabChatMediaLabels>',
        description:
          'Подписи play/pause/download/open/loading/progress для локализации кнопок и прогресса.',
      },
      {
        name: 'direction / kind',
        type: 'LabChatDirection / LabChatContentKind',
        description: 'Направление и одна из шести композиций содержимого.',
      },
      {
        name: 'color',
        type: 'LabChatBubbleColor',
        default: 'blue',
        description:
          'orange/blue/mint/green/indigo/purple/pink для Additional и Link preview. Подпись сохраняет оттенок с поправкой для читаемости; заливка и граница используют авторский accent.',
      },
      {
        name: 'author / text / quote',
        description:
          'Автор, текст и цитата с author/text и необязательным thumbnail: {src, alt}. Цитата визуально сокращается до одной строки, полный текст доступен вспомогательным технологиям. Compose принимает quotePreview вместо URL.',
      },
      {
        name: 'timestamp / dateTime',
        type: 'string',
        description: 'Отображаемое время и машинная дата для time.',
      },
      {
        name: 'delivery / deliveryLabel',
        description:
          'sent — одиночный нейтральный знак, delivered — цветной одиночный, read — цветной двойной. sending/failed и deliveryLabel добавляют локализованную подпись. Content автоматически использует overlay статуса.',
      },
      {
        name: 'hideTail',
        type: 'boolean',
        default: 'false',
        description: 'Убирает хвостик для сгруппированных сообщений одного автора.',
      },
    ],
    events: [
      {
        name: 'media-action',
        description:
          '{ id, action: play | pause | download | open }. Запрос не меняет переданные данные. React: onMediaAction; Compose: onMediaAction и mediaPreview для изображения приложения.',
      },
    ],
    slots: [
      {
        name: 'default',
        description: 'Текст или реальные элементы вложения, файла, аудио и ссылки.',
      },
      {
        name: 'media',
        description:
          'Медиа в content и перед текстом в contented-text; сложную галерею составляет приложение.',
      },
      {
        name: 'status / actions',
        description: 'Дополнительный статус и действия: повторить, открыть, скачать.',
      },
    ],
  },
};
