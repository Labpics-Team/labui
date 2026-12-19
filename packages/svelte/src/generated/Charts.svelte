<!-- СГЕНЕРИРОВАНО @labpics/adapter-codegen — НЕ РЕДАКТИРОВАТЬ вручную. -->
<!-- Источник истины: packages/adapter-codegen/manifest.generated.json, -->
<!-- выведенный из исходников @labpics/ui-core (тэги lab-*, @property, события). -->
<!-- Регенерация: pnpm --filter @labpics/adapter-codegen generate. -->
<!-- Правки вносить в генератор/манифест, иначе перегенерация их сотрёт. -->
<script lang="ts">
  import { renderElementParts } from '@labpics/ui-core/element-ssr';
  import '@labpics/ui-core/charts';
  import type { LabCharts } from '@labpics/ui-core/charts';
  import { type Snippet, untrack } from 'svelte';
  import { LAB_INPUTS_PROPERTY, type LabPropSpec, forwardEvents } from '../runtime/forward.js';

  /** Пропы <lab-charts> — типы взяты прямо из класса ядра (LabCharts). */
  interface Props {
    data?: LabCharts['data'];
    label?: LabCharts['label'];
    description?: LabCharts['description'];
    locale?: LabCharts['locale'];
    centerLabel?: LabCharts['centerLabel'];
    centerValue?: LabCharts['centerValue'];
    showLegend?: LabCharts['showLegend'];
    children?: Snippet;
    slots?: Readonly<Record<string, Snippet | undefined>>;
    [key: string]: unknown;
  }

  let { data: labInput0, label: labInput1, description: labInput2, locale: labInput3, centerLabel: labInput4, centerValue: labInput5, showLegend: labInput6, children: labInput7, slots: labInput8, ...rest }: Props = $props();

  const specs: LabPropSpec[] = [
    { name: 'data', attr: 'data', kind: 'prop' },
    { name: 'label', attr: 'label', kind: 'string' },
    { name: 'description', attr: 'description', kind: 'string' },
    { name: 'locale', attr: 'locale', kind: 'string' },
    { name: 'centerLabel', attr: 'center-label', kind: 'string' },
    { name: 'centerValue', attr: 'center-value', kind: 'string' },
    { name: 'showLegend', attr: 'show-legend', kind: 'boolean' },
  ];

  const server = untrack(() => renderElementParts('lab-charts', {
    specs, props: { data: labInput0, label: labInput1, description: labInput2, locale: labInput3, centerLabel: labInput4, centerValue: labInput5, showLegend: labInput6 }, attributes: rest,
  }));
  let namedContent: Readonly<Record<string, Snippet | undefined>> = $derived({ ...labInput8 });


  let el: HTMLElement | undefined = $state();

  $effect(() => forwardEvents(el, {  }));
</script>

<lab-charts bind:this={el} {...server?.attributes} {...rest} {...server ? {} : { [LAB_INPUTS_PROPERTY]: { specs, props: { data: labInput0, label: labInput1, description: labInput2, locale: labInput3, centerLabel: labInput4, centerValue: labInput5, showLegend: labInput6 } } }}>
  {@html server?.shadowHtml ?? ''}
  {#each Object.entries(namedContent) as [name, content] (name)}
    {#if content}<div {...{ slot: name }} style="display:contents">{@render content()}</div>{/if}
  {/each}
</lab-charts>
