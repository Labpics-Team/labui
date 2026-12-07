<!-- СГЕНЕРИРОВАНО @labpics/adapter-codegen — НЕ РЕДАКТИРОВАТЬ вручную. -->
<!-- Источник истины: packages/adapter-codegen/manifest.generated.json, -->
<!-- выведенный из исходников @labpics/ui-core (тэги lab-*, @property, события). -->
<!-- Регенерация: pnpm --filter @labpics/adapter-codegen generate. -->
<!-- Правки вносить в генератор/манифест, иначе перегенерация их сотрёт. -->
<script lang="ts">
  import { renderElementParts } from '@labpics/ui-core/element-ssr';
  import '@labpics/ui-core/menubar';
  import type { LabMenubar } from '@labpics/ui-core/menubar';
  import { type Snippet, untrack } from 'svelte';
  import { LAB_INPUTS_PROPERTY, type LabPropSpec, forwardEvents } from '../runtime/forward.js';

  /** Пропы <lab-menubar> — типы взяты прямо из класса ядра (LabMenubar). */
  interface Props {
    menus?: LabMenubar['menus'];
    label?: LabMenubar['label'];
    disabled?: LabMenubar['disabled'];
    onCheckedChange?: (event: CustomEvent) => void;
    onOpenChange?: (event: CustomEvent) => void;
    onSelect?: (event: CustomEvent) => void;
    children?: Snippet;
    slots?: Readonly<Record<string, Snippet | undefined>>;
    [key: string]: unknown;
  }

  let { menus: labInput0, label: labInput1, disabled: labInput2, onCheckedChange: labInput3, onOpenChange: labInput4, onSelect: labInput5, children: labInput6, slots: labInput7, ...rest }: Props = $props();

  const specs: LabPropSpec[] = [
    { name: 'menus', attr: 'menus', kind: 'prop' },
    { name: 'label', attr: 'label', kind: 'string' },
    { name: 'disabled', attr: 'disabled', kind: 'boolean' },
  ];

  const server = untrack(() => renderElementParts('lab-menubar', {
    specs, props: { menus: labInput0, label: labInput1, disabled: labInput2 }, attributes: rest,
  }));
  let namedContent: Readonly<Record<string, Snippet | undefined>> = $derived({ ...labInput7 });


  let el: HTMLElement | undefined = $state();

  $effect(() => forwardEvents(el, { 'checked-change': labInput3, 'open-change': labInput4, 'select': labInput5 }));
</script>

<lab-menubar bind:this={el} {...server?.attributes} {...rest} {...server ? {} : { [LAB_INPUTS_PROPERTY]: { specs, props: { menus: labInput0, label: labInput1, disabled: labInput2 } } }}>
  {@html server?.shadowHtml ?? ''}
  {@render labInput6?.()}
  {#each Object.entries(namedContent) as [name, content] (name)}
    {#if content}<div {...{ slot: name }} style="display:contents">{@render content()}</div>{/if}
  {/each}
</lab-menubar>
