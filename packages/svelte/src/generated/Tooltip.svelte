<!-- СГЕНЕРИРОВАНО @labpics/adapter-codegen — НЕ РЕДАКТИРОВАТЬ вручную. -->
<!-- Источник истины: packages/adapter-codegen/manifest.generated.json, -->
<!-- выведенный из исходников @labpics/ui-core (тэги lab-*, @property, события). -->
<!-- Регенерация: pnpm --filter @labpics/adapter-codegen generate. -->
<!-- Правки вносить в генератор/манифест, иначе перегенерация их сотрёт. -->
<script lang="ts">
  import { renderElementParts } from '@labpics/ui-core/element-ssr';
  import '@labpics/ui-core/tooltip';
  import type { LabTooltip } from '@labpics/ui-core/tooltip';
  import { type Snippet, untrack } from 'svelte';
  import { LAB_INPUTS_PROPERTY, type LabPropSpec, forwardEvents } from '../runtime/forward.js';

  /** Пропы <lab-tooltip> — типы взяты прямо из класса ядра (LabTooltip). */
  interface Props {
    open?: LabTooltip['open'];
    defaultOpen?: LabTooltip['defaultOpen'];
    placement?: LabTooltip['placement'];
    size?: LabTooltip['size'];
    type?: LabTooltip['type'];
    tail?: LabTooltip['tail'];
    content?: LabTooltip['content'];
    openDelay?: LabTooltip['openDelay'];
    closeDelay?: LabTooltip['closeDelay'];
    disabled?: LabTooltip['disabled'];
    arrow?: LabTooltip['arrow'];
    onOpenChange?: (event: CustomEvent) => void;
    trigger?: Snippet;
    children?: Snippet;
    slots?: Readonly<Record<string, Snippet | undefined>>;
    [key: string]: unknown;
  }

  let { open: labInput0, defaultOpen: labInput1, placement: labInput2, size: labInput3, type: labInput4, tail: labInput5, content: labInput6, openDelay: labInput7, closeDelay: labInput8, disabled: labInput9, arrow: labInput10, onOpenChange: labInput11, children: labInput12, slots: labInput13, trigger: labInput14, ...rest }: Props = $props();

  const specs: LabPropSpec[] = [
    { name: 'open', attr: 'open', kind: 'prop' },
    { name: 'defaultOpen', attr: 'default-open', kind: 'boolean' },
    { name: 'placement', attr: 'placement', kind: 'string' },
    { name: 'size', attr: 'size', kind: 'string' },
    { name: 'type', attr: 'type', kind: 'string' },
    { name: 'tail', attr: 'tail', kind: 'string' },
    { name: 'content', attr: 'content', kind: 'string' },
    { name: 'openDelay', attr: 'open-delay', kind: 'string' },
    { name: 'closeDelay', attr: 'close-delay', kind: 'string' },
    { name: 'disabled', attr: 'disabled', kind: 'boolean' },
    { name: 'arrow', attr: 'arrow', kind: 'boolean' },
  ];

  const server = untrack(() => renderElementParts('lab-tooltip', {
    specs, props: { open: labInput0, defaultOpen: labInput1, placement: labInput2, size: labInput3, type: labInput4, tail: labInput5, content: labInput6, openDelay: labInput7, closeDelay: labInput8, disabled: labInput9, arrow: labInput10 }, attributes: rest,
  }));
  let namedContent: Readonly<Record<string, Snippet | undefined>> = $derived({ 'trigger': labInput14, ...labInput13 });


  let el: HTMLElement | undefined = $state();

  $effect(() => forwardEvents(el, { 'open-change': labInput11 }));
</script>

<lab-tooltip bind:this={el} {...server?.attributes} {...rest} {...server ? {} : { [LAB_INPUTS_PROPERTY]: { specs, props: { open: labInput0, defaultOpen: labInput1, placement: labInput2, size: labInput3, type: labInput4, tail: labInput5, content: labInput6, openDelay: labInput7, closeDelay: labInput8, disabled: labInput9, arrow: labInput10 } } }}>
  {@html server?.shadowHtml ?? ''}
  {@render labInput12?.()}
  {#each Object.entries(namedContent) as [name, content] (name)}
    {#if content}<div {...{ slot: name }} style="display:contents">{@render content()}</div>{/if}
  {/each}
</lab-tooltip>
