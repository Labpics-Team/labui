<!-- СГЕНЕРИРОВАНО @labpics/adapter-codegen — НЕ РЕДАКТИРОВАТЬ вручную. -->
<!-- Источник истины: packages/adapter-codegen/manifest.generated.json, -->
<!-- выведенный из исходников @labpics/ui-core (тэги lab-*, @property, события). -->
<!-- Регенерация: pnpm --filter @labpics/adapter-codegen generate. -->
<!-- Правки вносить в генератор/манифест, иначе перегенерация их сотрёт. -->
<script lang="ts">
  import { renderElementParts } from '@labpics/ui-core/element-ssr';
  import '@labpics/ui-core/dock';
  import type { LabDock } from '@labpics/ui-core/dock';
  import { type Snippet, untrack } from 'svelte';
  import { LAB_INPUTS_PROPERTY, type LabPropSpec, forwardEvents } from '../runtime/forward.js';

  /** Пропы <lab-dock> — типы взяты прямо из класса ядра (LabDock). */
  interface Props {
    items?: LabDock['items'];
    label?: LabDock['label'];
    value?: LabDock['value'];
    disabled?: LabDock['disabled'];
    onActivate?: (event: CustomEvent) => void;
    children?: Snippet;
    slots?: Readonly<Record<string, Snippet | undefined>>;
    [key: string]: unknown;
  }

  let { items: labInput0, label: labInput1, value: labInput2, disabled: labInput3, onActivate: labInput4, children: labInput5, slots: labInput6, ...rest }: Props = $props();

  const specs: LabPropSpec[] = [
    { name: 'items', attr: 'items', kind: 'prop' },
    { name: 'label', attr: 'label', kind: 'string' },
    { name: 'value', attr: 'value', kind: 'string' },
    { name: 'disabled', attr: 'disabled', kind: 'boolean' },
  ];

  const server = untrack(() => renderElementParts('lab-dock', {
    specs, props: { items: labInput0, label: labInput1, value: labInput2, disabled: labInput3 }, attributes: rest,
  }));
  let namedContent: Readonly<Record<string, Snippet | undefined>> = $derived({ ...labInput6 });


  let el: HTMLElement | undefined = $state();

  $effect(() => forwardEvents(el, { 'activate': labInput4 }));
</script>

<lab-dock bind:this={el} {...server?.attributes} {...rest} {...server ? {} : { [LAB_INPUTS_PROPERTY]: { specs, props: { items: labInput0, label: labInput1, value: labInput2, disabled: labInput3 } } }}>
  {@html server?.shadowHtml ?? ''}
  {@render labInput5?.()}
  {#each Object.entries(namedContent) as [name, content] (name)}
    {#if content}<div {...{ slot: name }} style="display:contents">{@render content()}</div>{/if}
  {/each}
</lab-dock>
