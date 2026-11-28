import '@labpics/ui-core/file-upload';
import type { ComponentDoc } from '../template/component-doc.js';

function example(attrs: Readonly<Record<string, string | boolean>> = {}): HTMLElement {
  const form = document.createElement('form');
  const upload = document.createElement('lab-file-upload');
  upload.locale = 'ru-RU';
  upload.label = 'Материалы исследования';
  upload.name = 'attachments';
  upload.description = 'До трёх PDF или изображений, не более 10 МБ каждый.';
  upload.accept = '.pdf,image/*';
  upload.maxFiles = 3;
  upload.maxFileSize = 10 * 1024 * 1024;
  for (const [key, value] of Object.entries(attrs))
    if (value !== false) upload.setAttribute(key, value === true ? '' : value);
  const output = document.createElement('p');
  output.setAttribute('role', 'status');
  output.textContent = 'Файлы не выбраны.';
  upload.addEventListener('value-change', () => {
    queueMicrotask(() => {
      const files = new FormData(form).getAll('attachments') as File[];
      output.textContent = files.length
        ? `Готово к отправке: ${files.map((file) => file.name).join(', ')}`
        : 'Файлы не выбраны.';
    });
  });
  form.append(upload, output);
  return form;
}

export const fileUploadDoc: ComponentDoc = {
  slug: 'file-upload',
  tag: 'lab-file-upload',
  title: 'File Upload',
  summary:
    'Выбор настоящих файлов: системный диалог, перетаскивание, проверка ограничений и отправка через FormData.',
  status: { kind: 'stable' },
  statesMatrix: {
    axes: [
      {
        name: 'Состояние',
        attribute: 'disabled',
        options: [
          { label: 'Доступен', value: false },
          { label: 'Недоступен', value: true },
        ],
      },
    ],
    make: example,
  },
  anatomy: [
    {
      index: 1,
      name: 'Зона выбора',
      description:
        'Композиция общих Card, Input и Button. Видимая кнопка открывает системный диалог; перетаскивание доступно на web.',
    },
    {
      index: 2,
      name: 'Принятые файлы',
      description:
        'Имя, размер и удаление. Неподходящие файлы не попадают в отправляемое значение.',
    },
    {
      index: 3,
      name: 'Ошибки',
      description:
        'Тип, размер и общее число файлов проверяются после любого способа выбора. Сообщения объявляются вспомогательными технологиями.',
    },
  ],
  meaning: {
    purpose:
      'Подготовить локальные файлы к отправке приложением. Компонент не выбирает сервер и не загружает данные в сеть. Native открывает системный диалог через FileKit; чтение LabUploadFile выполняется порциями с явным пределом либо readBytes(maxBytes).',
    dos: [
      'Задавайте допустимые типы, размер и число файлов из требований продукта.',
      'Проверяйте содержимое и ограничения повторно на сервере.',
      'Для SSR оставляйте выбор пустым: File не является JSON-данными. Уже загруженные документы показывайте как отдельные данные приложения.',
    ],
    donts: [
      'Не считайте расширение или MIME доказательством содержимого файла.',
      'Не сериализуйте File в атрибуты HTML.',
      'Не читайте большие файлы целиком ради отображения имени.',
    ],
  },
  liveExample: { make: () => example(), controls: [] },
  api: {
    props: [
      {
        name: 'value / defaultValue',
        type: 'readonly File[] | null',
        description:
          'Свойство JavaScript. null оставляет локальное состояние Lit, [] задаёт пустой controlled-выбор. В React опускают value для локального состояния.',
      },
      {
        name: 'accept',
        type: 'string',
        description: 'Список расширений или MIME через запятую: .pdf,image/*.',
      },
      {
        name: 'max-files / min-file-size / max-file-size',
        type: 'number',
        description:
          'Общий предел количества и включительные границы размера в байтах. Неверные ограничения отключают выбор.',
      },
      {
        name: 'name / form',
        type: 'string',
        description:
          'Принятые File отправляются повторяющимся именем стандартной формы. Пустой выбор не добавляет фиктивный файл.',
      },
      {
        name: 'disabled / readonly / required / invalid / error',
        description:
          'Стандартные состояния. readonly сохраняет отправку ранее выбранных файлов и не блокирует форму требованием нового выбора.',
      },
      {
        name: 'locale / messages / label / description',
        description: 'Русские и английские служебные подписи либо собственные сообщения.',
      },
    ],
    events: [
      {
        name: 'value-change',
        description:
          'detail { value: File[], rejectedFiles: { file, errors }[] }. Один запрос на выбор. Controlled-потребитель явно принимает новый value; отказ сохраняет список и FormData.',
      },
    ],
    slots: [],
  },
};
