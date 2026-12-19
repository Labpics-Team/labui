<!-- СГЕНЕРИРОВАНО @labpics/adapter-codegen — НЕ РЕДАКТИРОВАТЬ вручную. -->
<!-- Источник истины: packages/adapter-codegen/manifest.generated.json, -->
<!-- выведенный из исходников @labpics/ui-core (тэги lab-*, @property, события). -->
<!-- Регенерация: pnpm --filter @labpics/adapter-codegen generate. -->
<!-- Правки вносить в генератор/манифест, иначе перегенерация их сотрёт. -->
<script lang="ts">
  import { renderElementParts } from '@labpics/ui-core/element-ssr';
  import '@labpics/ui-core/context-menu';
  import type { LabContextMenu } from '@labpics/ui-core/context-menu';
  import { type Snippet, untrack } from 'svelte';
  import { LAB_INPUTS_PROPERTY, type LabPropSpec, forwardEvents } from '../runtime/forward.js';

  /** Пропы <lab-context-menu> — типы взяты прямо из класса ядра (LabContextMenu). */
  interface Props {
    items?: LabContextMenu['items'];
    label?: LabContextMenu['label'];
    size?: LabContextMenu['size'];
    placement?: LabContextMenu['placement'];
    disabled?: LabContextMenu['disabled'];
    open?: LabContextMenu['open'];
    defaultOpen?: LabContextMenu['defaultOpen'];
    onCheckedChange?: (event: CustomEvent) => void;
    onOpenChange?: (event: CustomEvent) => void;
    onSelect?: (event: CustomEvent) => void;
    trigger?: Snippet;
    children?: Snippet;
    slots?: Readonly<Record<string, Snippet | undefined>>;
    [key: string]: unknown;
  }

  let { items: labInput0, label: labInput1, size: labInput2, placement: labInput3, disabled: labInput4, open: labInput5, defaultOpen: labInput6, onCheckedChange: labInput7, onOpenChange: labInput8, onSelect: labInput9, children: labInput10, slots: labInput11, trigger: labInput12, ...rest }: Props = $props();

  const specs: LabPropSpec[] = [
    { name: 'items', attr: 'items', kind: 'prop' },
    { name: 'label', attr: 'label', kind: 'string' },
    { name: 'size', attr: 'size', kind: 'string' },
    { name: 'placement', attr: 'placement', kind: 'string' },
    { name: 'disabled', attr: 'disabled', kind: 'boolean' },
    { name: 'open', attr: 'open', kind: 'prop' },
    { name: 'defaultOpen', attr: 'default-open', kind: 'boolean' },
  ];

  const server = untrack(() => renderElementParts('lab-context-menu', {
    specs, props: { items: labInput0, label: labInput1, size: labInput2, placement: labInput3, disabled: labInput4, open: labInput5, defaultOpen: labInput6 }, attributes: rest,
  }));
  let namedContent: Readonly<Record<string, Snippet | undefined>> = $derived({ 'trigger': labInput12, ...labInput11 });


  let el: HTMLElement | undefined = $state();

  $effect(() => forwardEvents(el, { 'checked-change': labInput7, 'open-change': labInput8, 'select': labInput9 }));
</script>

<lab-context-menu bind:this={el} {...server?.attributes} {...rest} {...server ? {} : { [LAB_INPUTS_PROPERTY]: { specs, props: { items: labInput0, label: labInput1, size: labInput2, placement: labInput3, disabled: labInput4, open: labInput5, defaultOpen: labInput6 } } }}>
  {@html server?.shadowHtml ?? ''}
  {@render labInput10?.()}
  {#each Object.entries(namedContent) as [name, content] (name)}
    {#if content}<div {...{ slot: name }} style="display:contents">{@render content()}</div>{/if}
  {/each}
</lab-context-menu>
