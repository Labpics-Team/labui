import '@labpics/ui-core/chat-bubble';
import type { LabChatMediaAction, LabChatMediaItem } from '@labpics/ui-core/chat-bubble/contract';

const poster = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="560" height="560"><rect width="560" height="560" fill="#16272e"/><circle cx="365" cy="175" r="150" fill="#246060"/><path d="M0 430L180 250L365 470L560 340V560H0Z" fill="#26504d"/></svg>')}`;
/** A deterministic player-state example: no decoder, upload or network is simulated. */
export function makeChatMediaExample(): HTMLElement {
  const root = document.createElement('div');
  root.style.cssText = 'display:grid;gap:16px;max-width:560px;width:100%;min-width:0';
  const message = document.createElement('lab-chat-bubble');
  message.kind = 'contented-text';
  message.author = 'Дизайн';
  message.color = 'mint';
  message.quote = {
    author: 'Команда',
    text: 'Проверь новую композицию и состояние загрузки.',
    thumbnail: { src: poster, alt: '' },
  };
  message.timestamp = '12:40';
  message.delivery = 'read';
  message.text = 'Материалы для проверки';
  const video: LabChatMediaItem = {
    id: 'preview',
    kind: 'video',
    alt: 'Обновление макета',
    posterSrc: poster,
    aspectRatio: 16 / 9,
    duration: '00:10',
    elapsed: '00:03',
    sizeLabel: '12.0 KB',
    progress: 30,
  };
  message.mediaItems = [video, { id: 'cover', kind: 'image', alt: 'Обложка', posterSrc: poster }];
  message.attachment = {
    id: 'comment',
    kind: 'playback',
    title: 'Комментарий дизайнера',
    description: 'Аудио · 00:10',
    progress: 30,
  };
  const output = document.createElement('output');
  output.setAttribute('aria-live', 'polite');
  message.addEventListener('media-action', (event) => {
    const { id, action } = (event as CustomEvent<LabChatMediaAction>).detail;
    if (action === 'play' || action === 'pause') {
      message.mediaItems = message.mediaItems.map((item) =>
        item.id === id ? { ...item, playing: action === 'play' } : item,
      );
      if (message.attachment?.id === id)
        message.attachment = { ...message.attachment, playing: action === 'play' };
      output.textContent =
        action === 'play'
          ? 'Приложение приняло состояние «воспроизводится»'
          : 'Приложение приняло состояние «пауза»';
    } else
      output.textContent =
        action === 'download'
          ? 'Приложение получило запрос загрузки'
          : 'Приложение получило запрос открытия';
  });
  const controls = document.createElement('div');
  controls.style.cssText = 'display:flex;gap:16px;flex-wrap:wrap';
  const countLabel = document.createElement('label');
  countLabel.textContent = 'Количество вложений ';
  const count = document.createElement('select');
  for (const value of [1, 2, 3, 4]) {
    const option = document.createElement('option');
    option.value = String(value);
    option.textContent = String(value);
    count.append(option);
  }
  count.value = '2';
  count.addEventListener('change', () => {
    message.mediaItems = Array.from({ length: Number(count.value) }, (_, index) =>
      index === 0
        ? { ...video, ...message.mediaItems[0] }
        : { id: `image-${index}`, kind: 'image', alt: `Макет ${index + 1}`, posterSrc: poster },
    );
  });
  countLabel.append(count);
  const progressLabel = document.createElement('label');
  progressLabel.textContent = 'Позиция воспроизведения ';
  const progress = document.createElement('input');
  progress.type = 'range';
  progress.min = '0';
  progress.max = '100';
  progress.value = '30';
  progress.addEventListener('input', () => {
    const value = Number(progress.value);
    message.mediaItems = message.mediaItems.map((item) =>
      item.kind === 'video'
        ? {
            ...item,
            progress: value,
            elapsed: `00:${String(Math.floor(value / 10)).padStart(2, '0')}`,
          }
        : item,
    );
  });
  progressLabel.append(progress);
  const fileLabel = document.createElement('label');
  fileLabel.textContent = 'Тип вложения ';
  const kind = document.createElement('select');
  const kinds = ['playback', 'document', 'video', 'file', 'image'] as const;
  for (const value of kinds) {
    const option = document.createElement('option');
    option.value = value;
    option.textContent = value;
    kind.append(option);
  }
  kind.addEventListener('change', () => {
    const selected = kinds.find((value) => value === kind.value);
    if (selected && message.attachment)
      message.attachment = { ...message.attachment, kind: selected, playing: false };
  });
  fileLabel.append(kind);
  controls.append(countLabel, progressLabel, fileLabel);
  root.append(message, controls, output);
  return root;
}
