import '@labpics/ui-core/chat-bubble';
import '@labpics/ui-core/tooltip';
import type {
  LabChatAttachment,
  LabChatMediaAction,
  LabChatMediaItem,
} from '@labpics/ui-core/chat-bubble/contract';
import { ChatBubble } from '@labpics/ui-react/chat-bubble';
import { Tooltip } from '@labpics/ui-react/tooltip';
import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { makeChatMediaExample } from '../examples/chat-media.js';
import { requiredElement } from './required-element';

const poster = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="560" height="560" viewBox="0 0 560 560"><rect width="560" height="560" fill="#16272e"/><circle cx="365" cy="175" r="150" fill="#246060"/><path d="M0 430L180 250L365 470L560 340V560H0Z" fill="#26504d"/></svg>')}`;
const video: LabChatMediaItem = {
  id: 'clip',
  kind: 'video',
  alt: 'Обновление макета',
  posterSrc: poster,
  duration: '00:10',
  sizeLabel: '12.0 KB',
  progress: 30,
};
const voice: LabChatAttachment = {
  id: 'voice',
  kind: 'playback',
  title: 'Комментарий дизайнера',
  description: 'Аудио · 00:10',
  progress: 30,
};
const items = (quantity: number): LabChatMediaItem[] =>
  Array.from({ length: quantity }, (_, index) =>
    index === 0
      ? video
      : { id: `image-${index}`, kind: 'image', alt: `Макет ${index + 1}`, posterSrc: poster },
  );
const labels = {
  play: 'Воспроизвести',
  pause: 'Приостановить',
  download: 'Загрузить',
  open: 'Открыть',
  progress: 'Прогресс',
  loading: 'Загрузка',
};
const root = requiredElement('#lit-root');
root.innerHTML =
  '<h2>Core</h2><div class="controls"><label><input type="checkbox" data-accept>Принимать запрос</label><label>Количество<select data-quantity><option>1</option><option>2</option><option>3</option><option>4</option></select></label><button type="button" data-loading>Загрузка</button><button type="button" data-progress>Прогресс 75%</button><button type="button" data-rtl>RTL</button><button type="button" data-tail>Bubble</button><button type="button" data-edge>У края</button></div><div class="message"></div><output data-request></output><div class="tooltip-example"></div>';
const message = document.createElement('lab-chat-bubble');
message.text = 'Материалы для проверки';
message.author = 'Дизайн';
message.timestamp = '12:40';
message.mediaItems = items(1);
message.attachment = voice;
message.mediaLabels = labels;
const accept = requiredElement<HTMLInputElement>('[data-accept]', root);
message.addEventListener('media-action', (event) => {
  const detail = (event as CustomEvent<LabChatMediaAction>).detail;
  requiredElement('[data-request]', root).textContent = JSON.stringify(detail);
  if (!accept.checked || (detail.action !== 'play' && detail.action !== 'pause')) return;
  if (detail.id === 'voice') message.attachment = { ...voice, playing: detail.action === 'play' };
  else
    message.mediaItems = message.mediaItems.map((item) =>
      item.id === detail.id
        ? { ...item, playing: detail.action === 'play', elapsed: '00:03' }
        : item,
    );
});
requiredElement('.message', root).append(message);
const tooltip = document.createElement('lab-tooltip');
tooltip.textContent = 'Подсказка';
tooltip.content = 'Действие обрабатывает приложение';
tooltip.type = 'inverted';
tooltip.placement = 'top-start';
tooltip.openDelay = 0;
requiredElement('.tooltip-example', root).append(tooltip);
requiredElement<HTMLSelectElement>('[data-quantity]', root).addEventListener('change', (event) => {
  message.mediaItems = items(Number((event.currentTarget as HTMLSelectElement).value));
});
requiredElement('[data-loading]', root).addEventListener('click', () => {
  message.mediaItems = message.mediaItems.map((item) => ({ ...item, loading: !item.loading }));
});
requiredElement('[data-progress]', root).addEventListener('click', () => {
  message.mediaItems = message.mediaItems.map((item) => ({ ...item, progress: 75 }));
});
requiredElement('[data-rtl]', root).addEventListener('click', () => {
  message.dir = message.dir === 'rtl' ? 'ltr' : 'rtl';
  requiredElement<HTMLElement>('.tooltip-example', root).dir = message.dir;
});
requiredElement('[data-tail]', root).addEventListener('click', () => {
  tooltip.tail = tooltip.tail === 'chevron' ? 'bubble' : 'chevron';
});
requiredElement('[data-edge]', root).addEventListener('click', () => {
  requiredElement('.tooltip-example', root).toggleAttribute('data-edge');
});

function Harness() {
  const [media, setMedia] = useState(items(1));
  const [attachment, setAttachment] = useState(voice);
  const [accept, setAccept] = useState(false);
  const [request, setRequest] = useState('');
  const [rtl, setRtl] = useState(false);
  const [bubble, setBubble] = useState(false);
  const [edge, setEdge] = useState(false);
  function action(detail: LabChatMediaAction) {
    setRequest(JSON.stringify(detail));
    if (!accept || (detail.action !== 'play' && detail.action !== 'pause')) return;
    if (detail.id === 'voice') setAttachment({ ...voice, playing: detail.action === 'play' });
    else
      setMedia((current) =>
        current.map((item) =>
          item.id === detail.id
            ? { ...item, playing: detail.action === 'play', elapsed: '00:03' }
            : item,
        ),
      );
  }
  return (
    <>
      <h2>React</h2>
      <div className="controls">
        <label>
          <input
            type="checkbox"
            checked={accept}
            onChange={(event) => setAccept(event.currentTarget.checked)}
          />
          Принимать запрос
        </label>
        <label>
          Количество
          <select
            value={media.length}
            onChange={(event) => setMedia(items(Number(event.currentTarget.value)))}
          >
            <option>1</option>
            <option>2</option>
            <option>3</option>
            <option>4</option>
          </select>
        </label>
        <button
          type="button"
          onClick={() =>
            setMedia((current) => current.map((item) => ({ ...item, loading: !item.loading })))
          }
        >
          Загрузка
        </button>
        <button
          type="button"
          onClick={() => setMedia((current) => current.map((item) => ({ ...item, progress: 75 })))}
        >
          Прогресс 75%
        </button>
        <button type="button" onClick={() => setRtl(!rtl)}>
          RTL
        </button>
        <button type="button" onClick={() => setBubble(!bubble)}>
          Bubble
        </button>
        <button type="button" onClick={() => setEdge(!edge)}>
          У края
        </button>
      </div>
      <div className="message">
        <ChatBubble
          author="Дизайн"
          timestamp="12:40"
          text="Материалы для проверки"
          mediaItems={media}
          attachment={attachment}
          mediaLabels={labels}
          onMediaAction={action}
          dir={rtl ? 'rtl' : 'ltr'}
        />
      </div>
      <output data-request="">{request}</output>
      <div className="tooltip-example" data-edge={edge ? '' : undefined} dir={rtl ? 'rtl' : 'ltr'}>
        <Tooltip
          content="Действие обрабатывает приложение"
          type="inverted"
          tail={bubble ? 'bubble' : 'chevron'}
          placement="top-start"
          openDelay={0}
        >
          Подсказка
        </Tooltip>
      </div>
    </>
  );
}
createRoot(requiredElement('#react-root')).render(<Harness />);
requiredElement('#documented-example').append(makeChatMediaExample());
