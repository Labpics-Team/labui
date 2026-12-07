<!-- СГЕНЕРИРОВАНО @labpics/adapter-codegen — НЕ РЕДАКТИРОВАТЬ вручную. -->
<!-- Источник истины: packages/adapter-codegen/manifest.generated.json, -->
<!-- выведенный из исходников @labpics/ui-core (тэги lab-*, @property, события). -->
<!-- Регенерация: pnpm --filter @labpics/adapter-codegen generate. -->
<!-- Правки вносить в генератор/манифест, иначе перегенерация их сотрёт. -->
<script lang="ts">
  import { renderElementParts } from '@labpics/ui-core/element-ssr';
  import '@labpics/ui-core/data-table';
  import type { LabDataTable } from '@labpics/ui-core/data-table';
  import { type Snippet, untrack } from 'svelte';
  import { LAB_INPUTS_PROPERTY, type LabPropSpec, forwardEvents } from '../runtime/forward.js';

  /** Пропы <lab-data-table> — типы взяты прямо из класса ядра (LabDataTable). */
  interface Props {
    columns?: LabDataTable['columns'];
    rows?: LabDataTable['rows'];
    caption?: LabDataTable['caption'];
    size?: LabDataTable['size'];
    striped?: LabDataTable['striped'];
    separated?: LabDataTable['separated'];
    selectable?: LabDataTable['selectable'];
    stickyHeader?: LabDataTable['stickyHeader'];
    busy?: LabDataTable['busy'];
    selectedKeys?: LabDataTable['selectedKeys'];
    defaultSelectedKeys?: LabDataTable['defaultSelectedKeys'];
    sort?: LabDataTable['sort'];
    translations?: LabDataTable['translations'];
    renderCell?: LabDataTable['renderCell'];
    onSelectionChange?: (event: CustomEvent) => void;
    onSortChange?: (event: CustomEvent) => void;
    bottom?: Snippet;
    empty?: Snippet;
    top?: Snippet;
    children?: Snippet;
    slots?: Readonly<Record<string, Snippet | undefined>>;
    [key: string]: unknown;
  }

  let { columns: labInput0, rows: labInput1, caption: labInput2, size: labInput3, striped: labInput4, separated: labInput5, selectable: labInput6, stickyHeader: labInput7, busy: labInput8, selectedKeys: labInput9, defaultSelectedKeys: labInput10, sort: labInput11, translations: labInput12, renderCell: labInput13, onSelectionChange: labInput14, onSortChange: labInput15, children: labInput16, slots: labInput17, bottom: labInput18, empty: labInput19, top: labInput20, ...rest }: Props = $props();

  const specs: LabPropSpec[] = [
    { name: 'columns', attr: 'columns', kind: 'prop' },
    { name: 'rows', attr: 'rows', kind: 'prop' },
    { name: 'caption', attr: 'caption', kind: 'string' },
    { name: 'size', attr: 'size', kind: 'string' },
    { name: 'striped', attr: 'striped', kind: 'boolean' },
    { name: 'separated', attr: 'separated', kind: 'boolean' },
    { name: 'selectable', attr: 'selectable', kind: 'boolean' },
    { name: 'stickyHeader', attr: 'sticky-header', kind: 'boolean' },
    { name: 'busy', attr: 'busy', kind: 'boolean' },
    { name: 'selectedKeys', attr: 'selectedKeys', kind: 'prop' },
    { name: 'defaultSelectedKeys', attr: 'defaultSelectedKeys', kind: 'prop' },
    { name: 'sort', attr: 'sort', kind: 'prop' },
    { name: 'translations', attr: 'translations', kind: 'prop' },
    { name: 'renderCell', attr: 'renderCell', kind: 'prop' },
  ];

  const server = untrack(() => renderElementParts('lab-data-table', {
    specs, props: { columns: labInput0, rows: labInput1, caption: labInput2, size: labInput3, striped: labInput4, separated: labInput5, selectable: labInput6, stickyHeader: labInput7, busy: labInput8, selectedKeys: labInput9, defaultSelectedKeys: labInput10, sort: labInput11, translations: labInput12, renderCell: labInput13 }, attributes: rest,
  }));
  let namedContent: Readonly<Record<string, Snippet | undefined>> = $derived({ 'bottom': labInput18, 'empty': labInput19, 'top': labInput20, ...labInput17 });


  let el: HTMLElement | undefined = $state();

  $effect(() => forwardEvents(el, { 'selection-change': labInput14, 'sort-change': labInput15 }));
</script>

<lab-data-table bind:this={el} {...server?.attributes} {...rest} {...server ? {} : { [LAB_INPUTS_PROPERTY]: { specs, props: { columns: labInput0, rows: labInput1, caption: labInput2, size: labInput3, striped: labInput4, separated: labInput5, selectable: labInput6, stickyHeader: labInput7, busy: labInput8, selectedKeys: labInput9, defaultSelectedKeys: labInput10, sort: labInput11, translations: labInput12, renderCell: labInput13 } } }}>
  {@html server?.shadowHtml ?? ''}
  {@render labInput16?.()}
  {#each Object.entries(namedContent) as [name, content] (name)}
    {#if content}<div {...{ slot: name }} style="display:contents">{@render content()}</div>{/if}
  {/each}
</lab-data-table>
