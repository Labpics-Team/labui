<!-- СГЕНЕРИРОВАНО @labpics/adapter-codegen — НЕ РЕДАКТИРОВАТЬ вручную. -->
<!-- Источник истины: packages/adapter-codegen/manifest.generated.json, -->
<!-- выведенный из исходников @labpics/ui-core (тэги lab-*, @property, события). -->
<!-- Регенерация: pnpm --filter @labpics/adapter-codegen generate. -->
<!-- Правки вносить в генератор/манифест, иначе перегенерация их сотрёт. -->
<script lang="ts">
  import { renderElementParts } from '@labpics/ui-core/element-ssr';
  import '@labpics/ui-core/alert';
  import type { LabAlert } from '@labpics/ui-core/alert';
  import { type Snippet, untrack } from 'svelte';
  import { LAB_INPUTS_PROPERTY, type LabPropSpec, forwardEvents } from '../runtime/forward.js';

  /** Пропы <lab-alert> — типы взяты прямо из класса ядра (LabAlert). */
  interface Props {
    heading?: LabAlert['heading'];
    description?: LabAlert['description'];
    tone?: LabAlert['tone'];
    priority?: LabAlert['priority'];
    dismissible?: LabAlert['dismissible'];
    dismissLabel?: LabAlert['dismissLabel'];
    hideIcon?: LabAlert['hideIcon'];
    stackCount?: LabAlert['stackCount'];
    open?: LabAlert['open'];
    defaultOpen?: LabAlert['defaultOpen'];
    onLabOpenChange?: (event: CustomEvent) => void;
    icon?: Snippet;
    children?: Snippet;
    slots?: Readonly<Record<string, Snippet | undefined>>;
    [key: string]: unknown;
  }

  let { heading: labInput0, description: labInput1, tone: labInput2, priority: labInput3, dismissible: labInput4, dismissLabel: labInput5, hideIcon: labInput6, stackCount: labInput7, open: labInput8, defaultOpen: labInput9, onLabOpenChange: labInput10, children: labInput11, slots: labInput12, icon: labInput13, ...rest }: Props = $props();

  const specs: LabPropSpec[] = [
    { name: 'heading', attr: 'heading', kind: 'string' },
    { name: 'description', attr: 'description', kind: 'string' },
    { name: 'tone', attr: 'tone', kind: 'string' },
    { name: 'priority', attr: 'priority', kind: 'string' },
    { name: 'dismissible', attr: 'dismissible', kind: 'boolean' },
    { name: 'dismissLabel', attr: 'dismiss-label', kind: 'string' },
    { name: 'hideIcon', attr: 'hide-icon', kind: 'boolean' },
    { name: 'stackCount', attr: 'stack-count', kind: 'string' },
    { name: 'open', attr: 'open', kind: 'boolean' },
    { name: 'defaultOpen', attr: 'default-open', kind: 'boolean' },
  ];

  const server = untrack(() => renderElementParts('lab-alert', {
    specs, props: { heading: labInput0, description: labInput1, tone: labInput2, priority: labInput3, dismissible: labInput4, dismissLabel: labInput5, hideIcon: labInput6, stackCount: labInput7, open: labInput8, defaultOpen: labInput9 }, attributes: rest,
  }));
  let namedContent: Readonly<Record<string, Snippet | undefined>> = $derived({ 'icon': labInput13, ...labInput12 });


  let el: HTMLElement | undefined = $state();

  $effect(() => forwardEvents(el, { 'lab-open-change': labInput10 }));
</script>

<lab-alert bind:this={el} {...server?.attributes} {...rest} {...server ? {} : { [LAB_INPUTS_PROPERTY]: { specs, props: { heading: labInput0, description: labInput1, tone: labInput2, priority: labInput3, dismissible: labInput4, dismissLabel: labInput5, hideIcon: labInput6, stackCount: labInput7, open: labInput8, defaultOpen: labInput9 } } }}>
  {@html server?.shadowHtml ?? ''}
  {@render labInput11?.()}
  {#each Object.entries(namedContent) as [name, content] (name)}
    {#if content}<div {...{ slot: name }} style="display:contents">{@render content()}</div>{/if}
  {/each}
</lab-alert>
