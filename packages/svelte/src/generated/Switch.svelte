<!-- СГЕНЕРИРОВАНО @labpics/adapter-codegen — НЕ РЕДАКТИРОВАТЬ вручную. -->
<!-- Источник истины: packages/adapter-codegen/manifest.generated.json, -->
<!-- выведенный из исходников @labpics/ui-core (тэги lab-*, @property, события). -->
<!-- Регенерация: pnpm --filter @labpics/adapter-codegen generate. -->
<!-- Правки вносить в генератор/манифест, иначе перегенерация их сотрёт. -->
<script lang="ts">
  import { renderElementParts } from '@labpics/ui-core/element-ssr';
  import '@labpics/ui-core/switch';
  import type { LabSwitch } from '@labpics/ui-core/switch';
  import { type Snippet, untrack } from 'svelte';
  import { LAB_INPUTS_PROPERTY, type LabPropSpec, forwardEvents } from '../runtime/forward.js';

  /** Пропы <lab-switch> — типы взяты прямо из класса ядра (LabSwitch). */
  interface Props {
    type?: LabSwitch['type'];
    size?: LabSwitch['size'];
    checked?: LabSwitch['checked'];
    defaultChecked?: LabSwitch['defaultChecked'];
    controlled?: LabSwitch['controlled'];
    disabled?: LabSwitch['disabled'];
    required?: LabSwitch['required'];
    icon?: LabSwitch['icon'];
    name?: LabSwitch['name'];
    value?: LabSwitch['value'];
    onCheckedChange?: (event: CustomEvent) => void;
    iconOff?: Snippet;
    iconOn?: Snippet;
    labelStart?: Snippet;
    children?: Snippet;
    slots?: Readonly<Record<string, Snippet | undefined>>;
    [key: string]: unknown;
  }

  let { type: labInput0, size: labInput1, checked: labInput2, defaultChecked: labInput3, controlled: labInput4, disabled: labInput5, required: labInput6, icon: labInput7, name: labInput8, value: labInput9, onCheckedChange: labInput10, children: labInput11, slots: labInput12, iconOff: labInput13, iconOn: labInput14, labelStart: labInput15, ...rest }: Props = $props();

  const specs: LabPropSpec[] = [
    { name: 'type', attr: 'type', kind: 'string' },
    { name: 'size', attr: 'size', kind: 'string' },
    { name: 'checked', attr: 'checked', kind: 'boolean' },
    { name: 'defaultChecked', attr: 'default-checked', kind: 'boolean' },
    { name: 'controlled', attr: 'controlled', kind: 'boolean' },
    { name: 'disabled', attr: 'disabled', kind: 'boolean' },
    { name: 'required', attr: 'required', kind: 'boolean' },
    { name: 'icon', attr: 'icon', kind: 'boolean' },
    { name: 'name', attr: 'name', kind: 'string' },
    { name: 'value', attr: 'value', kind: 'string' },
  ];

  const server = untrack(() => renderElementParts('lab-switch', {
    specs, props: { type: labInput0, size: labInput1, checked: labInput2, defaultChecked: labInput3, controlled: labInput4, disabled: labInput5, required: labInput6, icon: labInput7, name: labInput8, value: labInput9 }, attributes: rest,
  }));
  let namedContent: Readonly<Record<string, Snippet | undefined>> = $derived({ 'icon-off': labInput13, 'icon-on': labInput14, 'label-start': labInput15, ...labInput12 });


  let el: HTMLElement | undefined = $state();

  $effect(() => forwardEvents(el, { 'checked-change': labInput10 }));
</script>

<lab-switch bind:this={el} {...server?.attributes} {...rest} {...server ? {} : { [LAB_INPUTS_PROPERTY]: { specs, props: { type: labInput0, size: labInput1, checked: labInput2, defaultChecked: labInput3, controlled: labInput4, disabled: labInput5, required: labInput6, icon: labInput7, name: labInput8, value: labInput9 } } }}>
  {@html server?.shadowHtml ?? ''}
  {@render labInput11?.()}
  {#each Object.entries(namedContent) as [name, content] (name)}
    {#if content}<div {...{ slot: name }} style="display:contents">{@render content()}</div>{/if}
  {/each}
</lab-switch>
