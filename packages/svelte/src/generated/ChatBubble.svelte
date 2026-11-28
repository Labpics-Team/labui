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

  let { direction: labInput0, kind: labInput1, author: labInput2, text: labInput3, timestamp: labInput4, dateTime: labInput5, delivery: labInput6, deliveryLabel: labInput7, quote: labInput8, hideTail: labInput9, mediaItems: labInput10, attachment: labInput11, mediaLabels: labInput12, onMediaAction: labInput13, children: labInput14, slots: labInput15, actions: labInput16, media: labInput17, status: labInput18, ...rest }: Props = $props();

  const specs: LabPropSpec[] = [
    { name: 'direction', attr: 'direction', kind: 'string' },
    { name: 'kind', attr: 'kind', kind: 'string' },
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
    specs, props: { direction: labInput0, kind: labInput1, author: labInput2, text: labInput3, timestamp: labInput4, dateTime: labInput5, delivery: labInput6, deliveryLabel: labInput7, quote: labInput8, hideTail: labInput9, mediaItems: labInput10, attachment: labInput11, mediaLabels: labInput12 }, attributes: rest,
  }));
  let namedContent: Readonly<Record<string, Snippet | undefined>> = $derived({ 'actions': labInput16, 'media': labInput17, 'status': labInput18, ...labInput15 });

  const slotWrappers: Readonly<Record<string, string>> = {"media":"lab-chat-media"};


  let el: HTMLElement | undefined = $state();

  $effect(() => forwardEvents(el, { 'media-action': labInput13 }));
</script>

<lab-chat-bubble bind:this={el} {...server?.attributes} {...rest} {...server ? {} : { [LAB_INPUTS_PROPERTY]: { specs, props: { direction: labInput0, kind: labInput1, author: labInput2, text: labInput3, timestamp: labInput4, dateTime: labInput5, delivery: labInput6, deliveryLabel: labInput7, quote: labInput8, hideTail: labInput9, mediaItems: labInput10, attachment: labInput11, mediaLabels: labInput12 } } }}>
  {@html server?.shadowHtml ?? ''}
  {@render labInput14?.()}
  {#each Object.entries(namedContent) as [name, content] (name)}
    {#if content}{@const wrapperServer = slotWrappers[name] ? renderElementParts(slotWrappers[name], { specs: [], props: {} }) : undefined}<svelte:element this={slotWrappers[name] ?? "div"} {...{ slot: name }} style={slotWrappers[name] ? undefined : "display:contents"}>{@html wrapperServer?.shadowHtml ?? ""}{@render content()}</svelte:element>{/if}
  {/each}
</lab-chat-bubble>
