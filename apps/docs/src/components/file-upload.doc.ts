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
    'Авторская большая зона с иллюстрацией и компактное поле 40/48/56 px. Общие системный диалог, перетаскивание, проверка ограничений и FormData.',
  status: { kind: 'stable' },
  statesMatrix: {
    axes: [
      {
        name: 'Вид',
        attribute: 'variant',
        options: [
          { label: 'Drag’n’drop', value: 'dropzone' },
          { label: 'Input', value: 'input' },
        ],
      },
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
        'Два вида из общего авторского профиля. Большая зона использует векторные листы и accent Button; компактная строка показывает выбор или принятое имя файла. Перетаскивание доступно на web.',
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
        'Тип, размер и общее число файлов проверяются после любого способа выбора. Многострочные сообщения используют основной цвет текста и интервал Body 16/24; ошибка понятна из текста и объявляется вспомогательными технологиями.',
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
  liveExample: {
    make: () => {
      const root = document.createElement('div');
      root.className = 'live';
      const controls = document.createElement('div');
      controls.className = 'live-controls';
      controls.setAttribute('role', 'group');
      controls.setAttribute('aria-label', 'Настройки загрузки файлов');
      const form = example();
      const upload = form.querySelector('lab-file-upload');
      if (!upload) throw new Error('FileUpload example is missing');
      for (const [name, values] of [
        ['Вид', ['dropzone', 'input']],
        ['Размер поля', ['s', 'm', 'l']],
      ] as const) {
        const label = document.createElement('label');
        label.className = 'live-control';
        label.append(`${name} `);
        const select = document.createElement('select');
        for (const value of values) {
          const option = document.createElement('option');
          option.value = value;
          option.textContent = value;
          select.append(option);
        }
        select.value = name === 'Вид' ? upload.variant : upload.size;
        select.addEventListener('change', () =>
          upload.setAttribute(name === 'Вид' ? 'variant' : 'size', select.value),
        );
        label.append(select);
        controls.append(label);
      }
      root.append(controls, form);
      return root;
    },
    controls: [],
  },
  api: {
    props: [
      {
        name: 'variant / size',
        type: "'dropzone' | 'input' / 's' | 'm' | 'l'",
        default: 'dropzone / m',
        description:
          'Оба вида используют одни данные и действия. size задаёт высоту компактного поля 40/48/56 px; принятые файлы сохраняются при смене вида.',
      },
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
