import '@labpics/ui-core/chat-bubble';
import '@labpics/ui-materials/material.css';
import {
  type LabChatContentKind,
  type LabChatDelivery,
  type LabChatDirection,
  type LabChatMediaAction,
  type LabChatMediaItem,
  chatBubbleColor,
} from '@labpics/ui-core/chat-bubble/contract';
import { ChatBubble } from '@labpics/ui-react/chat-bubble';
import { createRoot } from 'react-dom/client';

const query = new URLSearchParams(location.search);
const kind = (query.get('kind') ?? 'text') as LabChatContentKind;
const direction = (query.get('direction') ?? 'outgoing') as LabChatDirection;
const delivery = (query.get('delivery') ?? 'read') as LabChatDelivery;
const color = chatBubbleColor(query.get('color') ?? 'blue');
document.documentElement.dataset.theme = query.get('theme') ?? 'light';
document.documentElement.dataset.contrast = query.get('contrast') ?? 'normal';
document.documentElement.dir = query.get('rtl') === '1' ? 'rtl' : 'ltr';
if (query.get('scale') === '2') document.documentElement.style.fontSize = '32px';
const poster = `data:image/svg+xml,${encodeURIComponent(
  query.get('media') === 'white'
    ? '<svg xmlns="http://www.w3.org/2000/svg" width="560" height="560"><rect width="560" height="560" fill="white"/></svg>'
    : '<svg xmlns="http://www.w3.org/2000/svg" width="560" height="560" viewBox="0 0 560 560"><rect width="560" height="560" fill="#16272e"/><circle cx="365" cy="175" r="150" fill="#246060"/><path d="M0 430L180 250L365 470L560 340V560H0Z" fill="#26504d"/></svg>',
)}`;
const record = (renderer: string, action: string) => {
  const output = document.getElementById(`${renderer}-actions`);
  if (output) output.textContent = `${output.textContent}${action};`;
};
const author = query.get('signature') === '0' ? undefined : 'Daniil Eroshov';
const quote =
  query.get('reply') === '0'
    ? undefined
    : {
        author: 'Daniil Eroshov',
        text: 'Этот компонент идеально адаптирован под все сценарии написания и вложенности компонентов.',
        thumbnail: { src: poster, alt: '' },
      };
const mediaItems: readonly LabChatMediaItem[] =
  kind === 'content' || kind === 'contented-text'
    ? [
        {
          id: 'preview',
          kind: query.get('video') === '1' ? 'video' : 'image',
          alt: 'Эскиз',
          posterSrc: poster,
          aspectRatio: Number(query.get('ratio') ?? '1'),
          duration: '00:10',
          sizeLabel: '1 MB',
        },
      ]
    : [];
const text =
  kind === 'content'
    ? undefined
    : 'Этот компонент идеально адаптирован под все сценарии написания и вложенности компонентов. Текст переносится автоматически, включая последнюю строку.';
const message = document.createElement('lab-chat-bubble');
Object.assign(message, {
  kind,
  direction,
  delivery,
  color,
  author: author ?? '',
  quote: quote ?? null,
  mediaItems,
  text: text ?? '',
  timestamp: '00:00',
});
message.addEventListener('media-action', (event) =>
  record('lit', (event as CustomEvent<LabChatMediaAction>).detail.action),
);
if (query.get('custom-status') === '1') {
  const retry = document.createElement('button');
  retry.type = 'button';
  retry.slot = 'status';
  retry.textContent = 'Retry';
  retry.addEventListener('click', () => record('lit', 'retry'));
  message.append(retry);
}
if (kind === 'link') {
  const link = document.createElement('a');
  link.href =
    'https://www.figma.com/community/file/1527814209910933331/lab-ui-components-icons-guides-lab-ui-v2-1';
  link.textContent = 'Lab UI Design System';
  const img = document.createElement('img');
  img.src = poster;
  img.alt = 'Обложка ссылки';
  img.className = 'preview-image';
  message.append(link, img);
}
document.getElementById('lit-root')?.append(message);
createRoot(document.getElementById('react-root') as HTMLElement).render(
  <ChatBubble
    kind={kind}
    direction={direction}
    delivery={delivery}
    color={color}
    author={author}
    quote={quote}
    mediaItems={mediaItems}
    text={text}
    timestamp="00:00"
    onMediaAction={({ action }) => record('react', action)}
    status={
      query.get('custom-status') === '1' ? (
        <button type="button" onClick={() => record('react', 'retry')}>
          Retry
        </button>
      ) : undefined
    }
  >
    {kind === 'link' && (
      <>
        <a href="https://www.figma.com/community/file/1527814209910933331/lab-ui-components-icons-guides-lab-ui-v2-1">
          Lab UI Design System
        </a>
        <img className="preview-image" src={poster} alt="Обложка ссылки" />
      </>
    )}
  </ChatBubble>,
);
