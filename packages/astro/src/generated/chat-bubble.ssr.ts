/**
 * СГЕНЕРИРОВАНО @labpics/adapter-codegen — НЕ РЕДАКТИРОВАТЬ вручную.
 * Источник истины: packages/adapter-codegen/manifest.generated.json,
 * выведенный из исходников @labpics/ui-core (тэги lab-*, @property, события).
 * Регенерация: pnpm --filter @labpics/adapter-codegen generate.
 * Правки вносить в генератор/манифест, иначе перегенерация их сотрёт.
 */
import { html, renderToString, ifDefined, noChange, unsafeHTML } from '@labpics/ui-core/ssr';
import '@labpics/ui-core/chat-bubble';
import type { LabChatBubble } from '@labpics/ui-core/chat-bubble';

/** SSR-пропы <lab-chat-bubble> (атрибуты/свойства), взяты из класса ядра (LabChatBubble). */
export type ChatBubbleSsrProps = Partial<Pick<LabChatBubble, 'direction' | 'kind' | 'color' | 'author' | 'text' | 'timestamp' | 'dateTime' | 'delivery' | 'deliveryLabel' | 'quote' | 'hideTail' | 'mediaItems' | 'attachment' | 'mediaLabels'>> & { 'aria-label'?: string; 'form'?: string };
/** SSR-слоты <lab-chat-bubble> — доверенный предрендеренный HTML; пользовательский текст нужно экранировать. */
export type ChatBubbleSsrSlots = { default?: string; actions?: string; media?: string; status?: string };

/**
 * Рендерит <lab-chat-bubble> в declarative-shadow-DOM строку. Элемент зарегистрирован серверно
 * (side-effect импорт выше), поэтому @lit-labs/ssr рендерит его shadow root — styled
 * first paint без FOUC. Внедряется сырой строкой (v-html / {@html} / innerHTML / set:html).
 */
export function renderChatBubble(
  props: ChatBubbleSsrProps = {},
  slots: ChatBubbleSsrSlots = {},
): string {
  return renderToString(html`<lab-chat-bubble
      direction=${ifDefined(props.direction)}
      kind=${ifDefined(props.kind)}
      color=${ifDefined(props.color)}
      author=${ifDefined(props.author)}
      text=${ifDefined(props.text)}
      timestamp=${ifDefined(props.timestamp)}
      datetime=${ifDefined(props.dateTime)}
      delivery=${ifDefined(props.delivery)}
      delivery-label=${ifDefined(props.deliveryLabel)}
      .quote=${props.quote === undefined ? noChange : props.quote}
      .hideTail=${props.hideTail === undefined ? noChange : props.hideTail}
      .mediaItems=${props.mediaItems === undefined ? noChange : props.mediaItems}
      .attachment=${props.attachment === undefined ? noChange : props.attachment}
      .mediaLabels=${props.mediaLabels === undefined ? noChange : props.mediaLabels}
      aria-label=${ifDefined(props['aria-label'])}
      form=${ifDefined(props['form'])}
    >${slots.actions ? html`<span slot="actions">${unsafeHTML(slots.actions)}</span>` : ''}${slots.media ? html`<lab-chat-media slot="media">${unsafeHTML(slots.media)}</lab-chat-media>` : ''}${slots.status ? html`<span slot="status">${unsafeHTML(slots.status)}</span>` : ''}${unsafeHTML(slots.default ?? '')}</lab-chat-bubble>`);
}
