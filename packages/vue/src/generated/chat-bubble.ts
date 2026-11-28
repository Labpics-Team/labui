/**
 * СГЕНЕРИРОВАНО @labpics/adapter-codegen — НЕ РЕДАКТИРОВАТЬ вручную.
 * Источник истины: packages/adapter-codegen/manifest.generated.json,
 * выведенный из исходников @labpics/ui-core (тэги lab-*, @property, события).
 * Регенерация: pnpm --filter @labpics/adapter-codegen generate.
 * Правки вносить в генератор/манифест, иначе перегенерация их сотрёт.
 */
import { type LabComponent, createLabComponent } from '../runtime/create-lab-component.js';
import '@labpics/ui-core/chat-bubble';
import type { LabChatBubble } from '@labpics/ui-core/chat-bubble';

/** Пропы <lab-chat-bubble>, взятые прямо из класса ядра (LabChatBubble). */
export type ChatBubbleProps = Pick<LabChatBubble, 'direction' | 'kind' | 'color' | 'author' | 'text' | 'timestamp' | 'dateTime' | 'delivery' | 'deliveryLabel' | 'quote' | 'hideTail' | 'mediaItems' | 'attachment' | 'mediaLabels'>;

/**
 * <ChatBubble> — тонкая Vue-обёртка над <lab-chat-bubble>.
 * События: onMediaAction.
 */
export const ChatBubble: LabComponent<ChatBubbleProps, 'media-action'> = createLabComponent<
  ChatBubbleProps,
  'media-action'
>('lab-chat-bubble', {
  specs: [
      { name: 'direction', attr: 'direction', kind: 'string' },
      { name: 'kind', attr: 'kind', kind: 'string' },
      { name: 'color', attr: 'color', kind: 'string' },
      { name: 'author', attr: 'author', kind: 'string' },
      { name: 'text', attr: 'text', kind: 'string' },
      { name: 'timestamp', attr: 'timestamp', kind: 'string' },
      { name: 'dateTime', attr: 'datetime', kind: 'string' },
      { name: 'delivery', attr: 'delivery', kind: 'string' },
      { name: 'deliveryLabel', attr: 'delivery-label', kind: 'string' },
      { name: 'quote', attr: 'quote', kind: 'prop' },
      { name: 'hideTail', attr: 'hide-tail', kind: 'boolean' },
      { name: 'mediaItems', attr: 'mediaItems', kind: 'prop' },
      { name: 'attachment', attr: 'attachment', kind: 'prop' },
      { name: 'mediaLabels', attr: 'mediaLabels', kind: 'prop' },
  ],
  events: ['media-action'],
  slotWrappers: {"media":"lab-chat-media"},
});
