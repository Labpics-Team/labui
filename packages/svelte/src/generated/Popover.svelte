<!-- СГЕНЕРИРОВАНО @labpics/adapter-codegen — НЕ РЕДАКТИРОВАТЬ вручную. -->
<!-- Источник истины: packages/adapter-codegen/manifest.generated.json, -->
<!-- выведенный из исходников @labpics/ui-core (тэги lab-*, @property, события). -->
<!-- Регенерация: pnpm --filter @labpics/adapter-codegen generate. -->
<!-- Правки вносить в генератор/манифест, иначе перегенерация их сотрёт. -->
<script lang="ts">
  import { renderElementParts } from '@labpics/ui-core/element-ssr';
  import '@labpics/ui-core/popover';
  import type { LabPopover } from '@labpics/ui-core/popover';
  import { type Snippet, untrack } from 'svelte';
  import { LAB_INPUTS_PROPERTY, type LabPropSpec, forwardEvents } from '../runtime/forward.js';

  /** Пропы <lab-popover> — типы взяты прямо из класса ядра (LabPopover). */
  interface Props {
    open?: LabPopover['open'];
    defaultOpen?: LabPopover['defaultOpen'];
    placement?: LabPopover['placement'];
    size?: LabPopover['size'];
    modal?: LabPopover['modal'];
    closable?: LabPopover['closable'];
    arrow?: LabPopover['arrow'];
    heading?: LabPopover['heading'];
    description?: LabPopover['description'];
    onOpenChange?: (event: CustomEvent) => void;
    content?: Snippet;
    trigger?: Snippet;
    children?: Snippet;
    slots?: Readonly<Record<string, Snippet | undefined>>;
    [key: string]: unknown;
  }

  let { open: labInput0, defaultOpen: labInput1, placement: labInput2, size: labInput3, modal: labInput4, closable: labInput5, arrow: labInput6, heading: labInput7, description: labInput8, onOpenChange: labInput9, children: labInput10, slots: labInput11, content: labInput12, trigger: labInput13, ...rest }: Props = $props();

  const specs: LabPropSpec[] = [
    { name: 'open', attr: 'open', kind: 'prop' },
    { name: 'defaultOpen', attr: 'default-open', kind: 'boolean' },
    { name: 'placement', attr: 'placement', kind: 'string' },
    { name: 'size', attr: 'size', kind: 'string' },
    { name: 'modal', attr: 'modal', kind: 'boolean' },
    { name: 'closable', attr: 'closable', kind: 'boolean' },
    { name: 'arrow', attr: 'arrow', kind: 'boolean' },
    { name: 'heading', attr: 'heading', kind: 'string' },
    { name: 'description', attr: 'description', kind: 'string' },
  ];

  const server = untrack(() => renderElementParts('lab-popover', {
    specs, props: { open: labInput0, defaultOpen: labInput1, placement: labInput2, size: labInput3, modal: labInput4, closable: labInput5, arrow: labInput6, heading: labInput7, description: labInput8 }, attributes: rest,
  }));
  let namedContent: Readonly<Record<string, Snippet | undefined>> = $derived({ 'content': labInput12, 'trigger': labInput13, ...labInput11 });


  let el: HTMLElement | undefined = $state();

  $effect(() => forwardEvents(el, { 'open-change': labInput9 }));
</script>

<lab-popover bind:this={el} {...server?.attributes} {...rest} {...server ? {} : { [LAB_INPUTS_PROPERTY]: { specs, props: { open: labInput0, defaultOpen: labInput1, placement: labInput2, size: labInput3, modal: labInput4, closable: labInput5, arrow: labInput6, heading: labInput7, description: labInput8 } } }}>
  {@html server?.shadowHtml ?? ''}
  {@render labInput10?.()}
  {#each Object.entries(namedContent) as [name, content] (name)}
    {#if content}<div {...{ slot: name }} style="display:contents">{@render content()}</div>{/if}
  {/each}
</lab-popover>
