<!-- СГЕНЕРИРОВАНО @labpics/adapter-codegen — НЕ РЕДАКТИРОВАТЬ вручную. -->
<!-- Источник истины: packages/adapter-codegen/manifest.generated.json, -->
<!-- выведенный из исходников @labpics/ui-core (тэги lab-*, @property, события). -->
<!-- Регенерация: pnpm --filter @labpics/adapter-codegen generate. -->
<!-- Правки вносить в генератор/манифест, иначе перегенерация их сотрёт. -->
<script lang="ts">
  import { renderElementParts } from '@labpics/ui-core/element-ssr';
  import '@labpics/ui-core/color-picker';
  import type { LabColorPicker } from '@labpics/ui-core/color-picker';
  import { type Snippet, untrack } from 'svelte';
  import { LAB_INPUTS_PROPERTY, type LabPropSpec, forwardEvents } from '../runtime/forward.js';

  /** Пропы <lab-color-picker> — типы взяты прямо из класса ядра (LabColorPicker). */
  interface Props {
    value?: LabColorPicker['value'];
    defaultValue?: LabColorPicker['defaultValue'];
    format?: LabColorPicker['format'];
    defaultFormat?: LabColorPicker['defaultFormat'];
    view?: LabColorPicker['view'];
    defaultView?: LabColorPicker['defaultView'];
    label?: LabColorPicker['label'];
    locale?: LabColorPicker['locale'];
    messages?: LabColorPicker['messages'];
    name?: LabColorPicker['name'];
    disabled?: LabColorPicker['disabled'];
    readonly?: LabColorPicker['readonly'];
    required?: LabColorPicker['required'];
    invalid?: LabColorPicker['invalid'];
    dismissible?: LabColorPicker['dismissible'];
    onClose?: (event: CustomEvent) => void;
    onFormatChange?: (event: CustomEvent) => void;
    onValueChange?: (event: CustomEvent) => void;
    onViewChange?: (event: CustomEvent) => void;
    children?: Snippet;
    slots?: Readonly<Record<string, Snippet | undefined>>;
    [key: string]: unknown;
  }

  let { value: labInput0, defaultValue: labInput1, format: labInput2, defaultFormat: labInput3, view: labInput4, defaultView: labInput5, label: labInput6, locale: labInput7, messages: labInput8, name: labInput9, disabled: labInput10, readonly: labInput11, required: labInput12, invalid: labInput13, dismissible: labInput14, onClose: labInput15, onFormatChange: labInput16, onValueChange: labInput17, onViewChange: labInput18, children: labInput19, slots: labInput20, ...rest }: Props = $props();

  const specs: LabPropSpec[] = [
    { name: 'value', attr: 'value', kind: 'string' },
    { name: 'defaultValue', attr: 'default-value', kind: 'string' },
    { name: 'format', attr: 'format', kind: 'string' },
    { name: 'defaultFormat', attr: 'default-format', kind: 'string' },
    { name: 'view', attr: 'view', kind: 'string' },
    { name: 'defaultView', attr: 'default-view', kind: 'string' },
    { name: 'label', attr: 'label', kind: 'string' },
    { name: 'locale', attr: 'locale', kind: 'string' },
    { name: 'messages', attr: 'messages', kind: 'prop' },
    { name: 'name', attr: 'name', kind: 'string' },
    { name: 'disabled', attr: 'disabled', kind: 'boolean' },
    { name: 'readonly', attr: 'readonly', kind: 'boolean' },
    { name: 'required', attr: 'required', kind: 'boolean' },
    { name: 'invalid', attr: 'invalid', kind: 'boolean' },
    { name: 'dismissible', attr: 'dismissible', kind: 'boolean' },
  ];

  const server = untrack(() => renderElementParts('lab-color-picker', {
    specs, props: { value: labInput0, defaultValue: labInput1, format: labInput2, defaultFormat: labInput3, view: labInput4, defaultView: labInput5, label: labInput6, locale: labInput7, messages: labInput8, name: labInput9, disabled: labInput10, readonly: labInput11, required: labInput12, invalid: labInput13, dismissible: labInput14 }, attributes: rest,
  }));
  let namedContent: Readonly<Record<string, Snippet | undefined>> = $derived({ ...labInput20 });


  let el: HTMLElement | undefined = $state();

  $effect(() => forwardEvents(el, { 'close': labInput15, 'format-change': labInput16, 'value-change': labInput17, 'view-change': labInput18 }));
</script>

<lab-color-picker bind:this={el} {...server?.attributes} {...rest} {...server ? {} : { [LAB_INPUTS_PROPERTY]: { specs, props: { value: labInput0, defaultValue: labInput1, format: labInput2, defaultFormat: labInput3, view: labInput4, defaultView: labInput5, label: labInput6, locale: labInput7, messages: labInput8, name: labInput9, disabled: labInput10, readonly: labInput11, required: labInput12, invalid: labInput13, dismissible: labInput14 } } }}>
  {@html server?.shadowHtml ?? ''}
  {#each Object.entries(namedContent) as [name, content] (name)}
    {#if content}<div {...{ slot: name }} style="display:contents">{@render content()}</div>{/if}
  {/each}
</lab-color-picker>
