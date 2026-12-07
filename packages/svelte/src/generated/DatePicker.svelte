<!-- СГЕНЕРИРОВАНО @labpics/adapter-codegen — НЕ РЕДАКТИРОВАТЬ вручную. -->
<!-- Источник истины: packages/adapter-codegen/manifest.generated.json, -->
<!-- выведенный из исходников @labpics/ui-core (тэги lab-*, @property, события). -->
<!-- Регенерация: pnpm --filter @labpics/adapter-codegen generate. -->
<!-- Правки вносить в генератор/манифест, иначе перегенерация их сотрёт. -->
<script lang="ts">
  import { renderElementParts } from '@labpics/ui-core/element-ssr';
  import '@labpics/ui-core/date-picker';
  import type { LabDatePicker } from '@labpics/ui-core/date-picker';
  import { type Snippet, untrack } from 'svelte';
  import { LAB_INPUTS_PROPERTY, type LabPropSpec, forwardEvents } from '../runtime/forward.js';

  /** Пропы <lab-date-picker> — типы взяты прямо из класса ядра (LabDatePicker). */
  interface Props {
    size?: LabDatePicker['size'];
    value?: LabDatePicker['value'];
    defaultValue?: LabDatePicker['defaultValue'];
    selectionMode?: LabDatePicker['selectionMode'];
    defaultFocusedValue?: LabDatePicker['defaultFocusedValue'];
    min?: LabDatePicker['min'];
    max?: LabDatePicker['max'];
    unavailableDates?: LabDatePicker['unavailableDates'];
    indicators?: LabDatePicker['indicators'];
    locale?: LabDatePicker['locale'];
    startOfWeek?: LabDatePicker['startOfWeek'];
    messages?: LabDatePicker['messages'];
    label?: LabDatePicker['label'];
    name?: LabDatePicker['name'];
    disabled?: LabDatePicker['disabled'];
    readonly?: LabDatePicker['readonly'];
    required?: LabDatePicker['required'];
    invalid?: LabDatePicker['invalid'];
    open?: LabDatePicker['open'];
    defaultOpen?: LabDatePicker['defaultOpen'];
    placeholder?: LabDatePicker['placeholder'];
    helper?: LabDatePicker['helper'];
    error?: LabDatePicker['error'];
    onFocusChange?: (event: CustomEvent) => void;
    onOpenChange?: (event: CustomEvent) => void;
    onValueChange?: (event: CustomEvent) => void;
    children?: Snippet;
    slots?: Readonly<Record<string, Snippet | undefined>>;
    [key: string]: unknown;
  }

  let { size: labInput0, value: labInput1, defaultValue: labInput2, selectionMode: labInput3, defaultFocusedValue: labInput4, min: labInput5, max: labInput6, unavailableDates: labInput7, indicators: labInput8, locale: labInput9, startOfWeek: labInput10, messages: labInput11, label: labInput12, name: labInput13, disabled: labInput14, readonly: labInput15, required: labInput16, invalid: labInput17, open: labInput18, defaultOpen: labInput19, placeholder: labInput20, helper: labInput21, error: labInput22, onFocusChange: labInput23, onOpenChange: labInput24, onValueChange: labInput25, children: labInput26, slots: labInput27, ...rest }: Props = $props();

  const specs: LabPropSpec[] = [
    { name: 'size', attr: 'size', kind: 'string' },
    { name: 'value', attr: 'value', kind: 'prop' },
    { name: 'defaultValue', attr: 'default-value', kind: 'prop' },
    { name: 'selectionMode', attr: 'selection-mode', kind: 'string' },
    { name: 'defaultFocusedValue', attr: 'default-focused-value', kind: 'string' },
    { name: 'min', attr: 'min', kind: 'string' },
    { name: 'max', attr: 'max', kind: 'string' },
    { name: 'unavailableDates', attr: 'unavailable-dates', kind: 'prop' },
    { name: 'indicators', attr: 'indicators', kind: 'prop' },
    { name: 'locale', attr: 'locale', kind: 'string' },
    { name: 'startOfWeek', attr: 'start-of-week', kind: 'string' },
    { name: 'messages', attr: 'messages', kind: 'prop' },
    { name: 'label', attr: 'label', kind: 'string' },
    { name: 'name', attr: 'name', kind: 'string' },
    { name: 'disabled', attr: 'disabled', kind: 'boolean' },
    { name: 'readonly', attr: 'readonly', kind: 'boolean' },
    { name: 'required', attr: 'required', kind: 'boolean' },
    { name: 'invalid', attr: 'invalid', kind: 'boolean' },
    { name: 'open', attr: 'open', kind: 'prop' },
    { name: 'defaultOpen', attr: 'default-open', kind: 'boolean' },
    { name: 'placeholder', attr: 'placeholder', kind: 'string' },
    { name: 'helper', attr: 'helper', kind: 'string' },
    { name: 'error', attr: 'error', kind: 'string' },
  ];

  const server = untrack(() => renderElementParts('lab-date-picker', {
    specs, props: { size: labInput0, value: labInput1, defaultValue: labInput2, selectionMode: labInput3, defaultFocusedValue: labInput4, min: labInput5, max: labInput6, unavailableDates: labInput7, indicators: labInput8, locale: labInput9, startOfWeek: labInput10, messages: labInput11, label: labInput12, name: labInput13, disabled: labInput14, readonly: labInput15, required: labInput16, invalid: labInput17, open: labInput18, defaultOpen: labInput19, placeholder: labInput20, helper: labInput21, error: labInput22 }, attributes: rest,
  }));
  let namedContent: Readonly<Record<string, Snippet | undefined>> = $derived({ ...labInput27 });


  let el: HTMLElement | undefined = $state();

  $effect(() => forwardEvents(el, { 'focus-change': labInput23, 'open-change': labInput24, 'value-change': labInput25 }));
</script>

<lab-date-picker bind:this={el} {...server?.attributes} {...rest} {...server ? {} : { [LAB_INPUTS_PROPERTY]: { specs, props: { size: labInput0, value: labInput1, defaultValue: labInput2, selectionMode: labInput3, defaultFocusedValue: labInput4, min: labInput5, max: labInput6, unavailableDates: labInput7, indicators: labInput8, locale: labInput9, startOfWeek: labInput10, messages: labInput11, label: labInput12, name: labInput13, disabled: labInput14, readonly: labInput15, required: labInput16, invalid: labInput17, open: labInput18, defaultOpen: labInput19, placeholder: labInput20, helper: labInput21, error: labInput22 } } }}>
  {@html server?.shadowHtml ?? ''}
  {#each Object.entries(namedContent) as [name, content] (name)}
    {#if content}<div {...{ slot: name }} style="display:contents">{@render content()}</div>{/if}
  {/each}
</lab-date-picker>
