<!-- СГЕНЕРИРОВАНО @labpics/adapter-codegen — НЕ РЕДАКТИРОВАТЬ вручную. -->
<!-- Источник истины: packages/adapter-codegen/manifest.generated.json, -->
<!-- выведенный из исходников @labpics/ui-core (тэги lab-*, @property, события). -->
<!-- Регенерация: pnpm --filter @labpics/adapter-codegen generate. -->
<!-- Правки вносить в генератор/манифест, иначе перегенерация их сотрёт. -->
<script lang="ts">
  import { renderElementParts } from '@labpics/ui-core/element-ssr';
  import '@labpics/ui-core/calendar';
  import type { LabCalendar } from '@labpics/ui-core/calendar';
  import { type Snippet, untrack } from 'svelte';
  import { LAB_INPUTS_PROPERTY, type LabPropSpec, forwardEvents } from '../runtime/forward.js';

  /** Пропы <lab-calendar> — типы взяты прямо из класса ядра (LabCalendar). */
  interface Props {
    size?: LabCalendar['size'];
    value?: LabCalendar['value'];
    defaultValue?: LabCalendar['defaultValue'];
    selectionMode?: LabCalendar['selectionMode'];
    defaultFocusedValue?: LabCalendar['defaultFocusedValue'];
    min?: LabCalendar['min'];
    max?: LabCalendar['max'];
    unavailableDates?: LabCalendar['unavailableDates'];
    indicators?: LabCalendar['indicators'];
    locale?: LabCalendar['locale'];
    startOfWeek?: LabCalendar['startOfWeek'];
    messages?: LabCalendar['messages'];
    label?: LabCalendar['label'];
    name?: LabCalendar['name'];
    disabled?: LabCalendar['disabled'];
    readonly?: LabCalendar['readonly'];
    required?: LabCalendar['required'];
    invalid?: LabCalendar['invalid'];
    onFocusChange?: (event: CustomEvent) => void;
    onOpenChange?: (event: CustomEvent) => void;
    onValueChange?: (event: CustomEvent) => void;
    children?: Snippet;
    slots?: Readonly<Record<string, Snippet | undefined>>;
    [key: string]: unknown;
  }

  let { size: labInput0, value: labInput1, defaultValue: labInput2, selectionMode: labInput3, defaultFocusedValue: labInput4, min: labInput5, max: labInput6, unavailableDates: labInput7, indicators: labInput8, locale: labInput9, startOfWeek: labInput10, messages: labInput11, label: labInput12, name: labInput13, disabled: labInput14, readonly: labInput15, required: labInput16, invalid: labInput17, onFocusChange: labInput18, onOpenChange: labInput19, onValueChange: labInput20, children: labInput21, slots: labInput22, ...rest }: Props = $props();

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
  ];

  const server = untrack(() => renderElementParts('lab-calendar', {
    specs, props: { size: labInput0, value: labInput1, defaultValue: labInput2, selectionMode: labInput3, defaultFocusedValue: labInput4, min: labInput5, max: labInput6, unavailableDates: labInput7, indicators: labInput8, locale: labInput9, startOfWeek: labInput10, messages: labInput11, label: labInput12, name: labInput13, disabled: labInput14, readonly: labInput15, required: labInput16, invalid: labInput17 }, attributes: rest,
  }));
  let namedContent: Readonly<Record<string, Snippet | undefined>> = $derived({ ...labInput22 });


  let el: HTMLElement | undefined = $state();

  $effect(() => forwardEvents(el, { 'focus-change': labInput18, 'open-change': labInput19, 'value-change': labInput20 }));
</script>

<lab-calendar bind:this={el} {...server?.attributes} {...rest} {...server ? {} : { [LAB_INPUTS_PROPERTY]: { specs, props: { size: labInput0, value: labInput1, defaultValue: labInput2, selectionMode: labInput3, defaultFocusedValue: labInput4, min: labInput5, max: labInput6, unavailableDates: labInput7, indicators: labInput8, locale: labInput9, startOfWeek: labInput10, messages: labInput11, label: labInput12, name: labInput13, disabled: labInput14, readonly: labInput15, required: labInput16, invalid: labInput17 } } }}>
  {@html server?.shadowHtml ?? ''}
  {#each Object.entries(namedContent) as [name, content] (name)}
    {#if content}<div {...{ slot: name }} style="display:contents">{@render content()}</div>{/if}
  {/each}
</lab-calendar>
