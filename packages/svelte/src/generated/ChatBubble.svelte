<!-- СГЕНЕРИРОВАНО @labpics/adapter-codegen — НЕ РЕДАКТИРОВАТЬ вручную. -->
<!-- Источник истины: packages/adapter-codegen/manifest.generated.json, -->
<!-- выведенный из исходников @labpics/ui-core (тэги lab-*, @property, события). -->
<!-- Регенерация: pnpm --filter @labpics/adapter-codegen generate. -->
<!-- Правки вносить в генератор/манифест, иначе перегенерация их сотрёт. -->
<script lang="ts">
  import { renderElementParts } from '@labpics/ui-core/element-ssr';
  import '@labpics/ui-core/chat-bubble';
  import type { LabChatBubble } from '@labpics/ui-core/chat-bubble';
  import { type Snippet, untrack } from 'svelte';
  import { LAB_INPUTS_PROPERTY, type LabPropSpec, forwardEvents } from '../runtime/forward.js';

  /** Пропы <lab-chat-bubble> — типы взяты прямо из класса ядра (LabChatBubble). */
  interface Props {
    direction?: LabChatBubble['direction'];
    kind?: LabChatBubble['kind'];
    color?: LabChatBubble['color'];
    author?: LabChatBubble['author'];
    text?: LabChatBubble['text'];
    timestamp?: LabChatBubble['timestamp'];
    dateTime?: LabChatBubble['dateTime'];
    delivery?: LabChatBubble['delivery'];
    deliveryLabel?: LabChatBubble['deliveryLabel'];
    quote?: LabChatBubble['quote'];
    hideTail?: LabChatBubble['hideTail'];
    mediaItems?: LabChatBubble['mediaItems'];
    attachment?: LabChatBubble['attachment'];
    mediaLabels?: LabChatBubble['mediaLabels'];
    onMediaAction?: (event: CustomEvent) => void;
    actions?: Snippet;
    media?: Snippet;
    status?: Snippet;
    children?: Snippet;
    slots?: Readonly<Record<string, Snippet | undefined>>;
    [key: string]: unknown;
  }

  let { direction: labInput0, kind: labInput1, color: labInput2, author: labInput3, text: labInput4, timestamp: labInput5, dateTime: labInput6, delivery: labInput7, deliveryLabel: labInput8, quote: labInput9, hideTail: labInput10, mediaItems: labInput11, attachment: labInput12, mediaLabels: labInput13, onMediaAction: labInput14, children: labInput15, slots: labInput16, actions: labInput17, media: labInput18, status: labInput19, ...rest }: Props = $props();

  const specs: LabPropSpec[] = [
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
  ];

  const server = untrack(() => renderElementParts('lab-chat-bubble', {
    specs, props: { direction: labInput0, kind: labInput1, color: labInput2, author: labInput3, text: labInput4, timestamp: labInput5, dateTime: labInput6, delivery: labInput7, deliveryLabel: labInput8, quote: labInput9, hideTail: labInput10, mediaItems: labInput11, attachment: labInput12, mediaLabels: labInput13 }, attributes: rest,
  }));
  let namedContent: Readonly<Record<string, Snippet | undefined>> = $derived({ 'actions': labInput17, 'media': labInput18, 'status': labInput19, ...labInput16 });

  const slotWrappers: Readonly<Record<string, string>> = {"media":"lab-chat-media"};


  let el: HTMLElement | undefined = $state();

  $effect(() => forwardEvents(el, { 'media-action': labInput14 }));
</script>

<lab-chat-bubble bind:this={el} {...server?.attributes} {...rest} {...server ? {} : { [LAB_INPUTS_PROPERTY]: { specs, props: { direction: labInput0, kind: labInput1, color: labInput2, author: labInput3, text: labInput4, timestamp: labInput5, dateTime: labInput6, delivery: labInput7, deliveryLabel: labInput8, quote: labInput9, hideTail: labInput10, mediaItems: labInput11, attachment: labInput12, mediaLabels: labInput13 } } }}>
  {@html server?.shadowHtml ?? ''}
  {@render labInput15?.()}
  {#each Object.entries(namedContent) as [name, content] (name)}
    {#if content}{@const wrapperServer = slotWrappers[name] ? renderElementParts(slotWrappers[name], { specs: [], props: {} }) : undefined}<svelte:element this={slotWrappers[name] ?? "div"} {...{ slot: name }} style={slotWrappers[name] ? undefined : "display:contents"}>{@html wrapperServer?.shadowHtml ?? ""}{@render content()}</svelte:element>{/if}
  {/each}
</lab-chat-bubble>
