<!-- СГЕНЕРИРОВАНО @labpics/adapter-codegen — НЕ РЕДАКТИРОВАТЬ вручную. -->
<!-- Источник истины: packages/adapter-codegen/manifest.generated.json, -->
<!-- выведенный из исходников @labpics/ui-core (тэги lab-*, @property, события). -->
<!-- Регенерация: pnpm --filter @labpics/adapter-codegen generate. -->
<!-- Правки вносить в генератор/манифест, иначе перегенерация их сотрёт. -->
<script lang="ts">
  import { renderElementParts } from '@labpics/ui-core/element-ssr';
  import '@labpics/ui-core/timeline';
  import type { LabTimeline } from '@labpics/ui-core/timeline';
  import { type Snippet, untrack } from 'svelte';
  import { LAB_INPUTS_PROPERTY, type LabPropSpec, forwardEvents } from '../runtime/forward.js';

  /** Пропы <lab-timeline> — типы взяты прямо из класса ядра (LabTimeline). */
  interface Props {
    items?: LabTimeline['items'];
    orientation?: LabTimeline['orientation'];
    label?: LabTimeline['label'];
    children?: Snippet;
    slots?: Readonly<Record<string, Snippet | undefined>>;
    [key: string]: unknown;
  }

  let { items: labInput0, orientation: labInput1, label: labInput2, children: labInput3, slots: labInput4, ...rest }: Props = $props();

  const specs: LabPropSpec[] = [
    { name: 'items', attr: 'items', kind: 'prop' },
    { name: 'orientation', attr: 'orientation', kind: 'string' },
    { name: 'label', attr: 'label', kind: 'string' },
  ];

  const server = untrack(() => renderElementParts('lab-timeline', {
    specs, props: { items: labInput0, orientation: labInput1, label: labInput2 }, attributes: rest,
  }));
  let namedContent: Readonly<Record<string, Snippet | undefined>> = $derived({ ...labInput4 });


  let el: HTMLElement | undefined = $state();

  $effect(() => forwardEvents(el, {  }));
</script>

<lab-timeline bind:this={el} {...server?.attributes} {...rest} {...server ? {} : { [LAB_INPUTS_PROPERTY]: { specs, props: { items: labInput0, orientation: labInput1, label: labInput2 } } }}>
  {@html server?.shadowHtml ?? ''}
  {@render labInput3?.()}
  {#each Object.entries(namedContent) as [name, content] (name)}
    {#if content}<div {...{ slot: name }} style="display:contents">{@render content()}</div>{/if}
  {/each}
</lab-timeline>
