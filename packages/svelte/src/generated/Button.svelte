<!-- СГЕНЕРИРОВАНО @labpics/adapter-codegen — НЕ РЕДАКТИРОВАТЬ вручную. -->
<!-- Источник истины: packages/adapter-codegen/manifest.generated.json, -->
<!-- выведенный из исходников @labpics/ui-core (тэги lab-*, @property, события). -->
<!-- Регенерация: pnpm --filter @labpics/adapter-codegen generate. -->
<!-- Правки вносить в генератор/манифест, иначе перегенерация их сотрёт. -->
<script lang="ts">
  import { renderElementParts } from '@labpics/ui-core/element-ssr';
  import '@labpics/ui-core/button';
  import type { LabButton } from '@labpics/ui-core/button';
  import { type Snippet, untrack } from 'svelte';
  import { LAB_INPUTS_PROPERTY, type LabPropSpec, forwardEvents } from '../runtime/forward.js';

  /** Пропы <lab-button> — типы взяты прямо из класса ядра (LabButton). */
  interface Props {
    type?: LabButton['type'];
    kind?: LabButton['kind'];
    size?: LabButton['size'];
    icon?: LabButton['icon'];
    loading?: LabButton['loading'];
    disabled?: LabButton['disabled'];
    htmlType?: LabButton['htmlType'];
    name?: LabButton['name'];
    value?: LabButton['value'];
    formAction?: LabButton['formAction'];
    formMethod?: LabButton['formMethod'];
    formEnctype?: LabButton['formEnctype'];
    formTarget?: LabButton['formTarget'];
    formNoValidate?: LabButton['formNoValidate'];
    description?: Snippet;
    iconEnd?: Snippet;
    children?: Snippet;
    slots?: Readonly<Record<string, Snippet | undefined>>;
    [key: string]: unknown;
  }

  let { type: labInput0, kind: labInput1, size: labInput2, icon: labInput3, loading: labInput4, disabled: labInput5, htmlType: labInput6, name: labInput7, value: labInput8, formAction: labInput9, formMethod: labInput10, formEnctype: labInput11, formTarget: labInput12, formNoValidate: labInput13, children: labInput14, slots: labInput15, description: labInput16, iconEnd: labInput17, ...rest }: Props = $props();

  const specs: LabPropSpec[] = [
    { name: 'type', attr: 'type', kind: 'string' },
    { name: 'kind', attr: 'kind', kind: 'string' },
    { name: 'size', attr: 'size', kind: 'string' },
    { name: 'icon', attr: 'icon', kind: 'boolean' },
    { name: 'loading', attr: 'loading', kind: 'boolean' },
    { name: 'disabled', attr: 'disabled', kind: 'boolean' },
    { name: 'htmlType', attr: 'html-type', kind: 'string' },
    { name: 'name', attr: 'name', kind: 'string' },
    { name: 'value', attr: 'value', kind: 'string' },
    { name: 'formAction', attr: 'formaction', kind: 'string' },
    { name: 'formMethod', attr: 'formmethod', kind: 'string' },
    { name: 'formEnctype', attr: 'formenctype', kind: 'string' },
    { name: 'formTarget', attr: 'formtarget', kind: 'string' },
    { name: 'formNoValidate', attr: 'formnovalidate', kind: 'boolean' },
  ];

  const server = untrack(() => renderElementParts('lab-button', {
    specs, props: { type: labInput0, kind: labInput1, size: labInput2, icon: labInput3, loading: labInput4, disabled: labInput5, htmlType: labInput6, name: labInput7, value: labInput8, formAction: labInput9, formMethod: labInput10, formEnctype: labInput11, formTarget: labInput12, formNoValidate: labInput13 }, attributes: rest,
  }));
  let namedContent: Readonly<Record<string, Snippet | undefined>> = $derived({ 'description': labInput16, 'icon-end': labInput17, ...labInput15 });

  const slotWrappers: Readonly<Record<string, string>> = {"icon":"lab-button-icon","icon-end":"lab-button-icon"};


  let el: HTMLElement | undefined = $state();

  $effect(() => forwardEvents(el, {  }));
</script>

<lab-button bind:this={el} {...server?.attributes} {...rest} {...server ? {} : { [LAB_INPUTS_PROPERTY]: { specs, props: { type: labInput0, kind: labInput1, size: labInput2, icon: labInput3, loading: labInput4, disabled: labInput5, htmlType: labInput6, name: labInput7, value: labInput8, formAction: labInput9, formMethod: labInput10, formEnctype: labInput11, formTarget: labInput12, formNoValidate: labInput13 } } }}>
  {@html server?.shadowHtml ?? ''}
  {@render labInput14?.()}
  {#each Object.entries(namedContent) as [name, content] (name)}
    {#if content}{@const wrapperServer = slotWrappers[name] ? renderElementParts(slotWrappers[name], { specs: [], props: {} }) : undefined}<svelte:element this={slotWrappers[name] ?? "div"} {...{ slot: name }} style={slotWrappers[name] ? undefined : "display:contents"}>{@html wrapperServer?.shadowHtml ?? ""}{@render content()}</svelte:element>{/if}
  {/each}
</lab-button>
