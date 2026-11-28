<!-- СГЕНЕРИРОВАНО @labpics/adapter-codegen — НЕ РЕДАКТИРОВАТЬ вручную. -->
<!-- Источник истины: packages/adapter-codegen/manifest.generated.json, -->
<!-- выведенный из исходников @labpics/ui-core (тэги lab-*, @property, события). -->
<!-- Регенерация: pnpm --filter @labpics/adapter-codegen generate. -->
<!-- Правки вносить в генератор/манифест, иначе перегенерация их сотрёт. -->
<script lang="ts">
  import { renderElementParts } from '@labpics/ui-core/element-ssr';
  import '@labpics/ui-core/tags-input';
  import type { LabTagsInput } from '@labpics/ui-core/tags-input';
  import { type Snippet, untrack } from 'svelte';
  import { LAB_INPUTS_PROPERTY, type LabPropSpec, forwardEvents } from '../runtime/forward.js';

  /** Пропы <lab-tags-input> — типы взяты прямо из класса ядра (LabTagsInput). */
  interface Props {
    type?: LabTagsInput['type'];
    size?: LabTagsInput['size'];
    label?: LabTagsInput['label'];
    labelHidden?: LabTagsInput['labelHidden'];
    helper?: LabTagsInput['helper'];
    error?: LabTagsInput['error'];
    placeholder?: LabTagsInput['placeholder'];
    max?: LabTagsInput['max'];
    delimiter?: LabTagsInput['delimiter'];
    editable?: LabTagsInput['editable'];
    addOnPaste?: LabTagsInput['addOnPaste'];
    allowDuplicates?: LabTagsInput['allowDuplicates'];
    value?: LabTagsInput['value'];
    defaultValue?: LabTagsInput['defaultValue'];
    readonly?: LabTagsInput['readonly'];
    disabled?: LabTagsInput['disabled'];
    required?: LabTagsInput['required'];
    invalid?: LabTagsInput['invalid'];
    name?: LabTagsInput['name'];
    onInputValueChange?: (event: CustomEvent) => void;
    onValueChange?: (event: CustomEvent) => void;
    onValueInvalid?: (event: CustomEvent) => void;
    children?: Snippet;
    slots?: Readonly<Record<string, Snippet | undefined>>;
    [key: string]: unknown;
  }

  let { type: labInput0, size: labInput1, label: labInput2, labelHidden: labInput3, helper: labInput4, error: labInput5, placeholder: labInput6, max: labInput7, delimiter: labInput8, editable: labInput9, addOnPaste: labInput10, allowDuplicates: labInput11, value: labInput12, defaultValue: labInput13, readonly: labInput14, disabled: labInput15, required: labInput16, invalid: labInput17, name: labInput18, onInputValueChange: labInput19, onValueChange: labInput20, onValueInvalid: labInput21, children: labInput22, slots: labInput23, ...rest }: Props = $props();

  const specs: LabPropSpec[] = [
    { name: 'type', attr: 'type', kind: 'string' },
    { name: 'size', attr: 'size', kind: 'string' },
    { name: 'label', attr: 'label', kind: 'string' },
    { name: 'labelHidden', attr: 'label-hidden', kind: 'boolean' },
    { name: 'helper', attr: 'helper', kind: 'string' },
    { name: 'error', attr: 'error', kind: 'string' },
    { name: 'placeholder', attr: 'placeholder', kind: 'string' },
    { name: 'max', attr: 'max', kind: 'string' },
    { name: 'delimiter', attr: 'delimiter', kind: 'string' },
    { name: 'editable', attr: 'editable', kind: 'boolean' },
    { name: 'addOnPaste', attr: 'add-on-paste', kind: 'boolean' },
    { name: 'allowDuplicates', attr: 'allow-duplicates', kind: 'boolean' },
    { name: 'value', attr: 'value', kind: 'prop' },
    { name: 'defaultValue', attr: 'default-value', kind: 'prop' },
    { name: 'readonly', attr: 'readonly', kind: 'boolean' },
    { name: 'disabled', attr: 'disabled', kind: 'boolean' },
    { name: 'required', attr: 'required', kind: 'boolean' },
    { name: 'invalid', attr: 'invalid', kind: 'boolean' },
    { name: 'name', attr: 'name', kind: 'string' },
  ];

  const server = untrack(() => renderElementParts('lab-tags-input', {
    specs, props: { type: labInput0, size: labInput1, label: labInput2, labelHidden: labInput3, helper: labInput4, error: labInput5, placeholder: labInput6, max: labInput7, delimiter: labInput8, editable: labInput9, addOnPaste: labInput10, allowDuplicates: labInput11, value: labInput12, defaultValue: labInput13, readonly: labInput14, disabled: labInput15, required: labInput16, invalid: labInput17, name: labInput18 }, attributes: rest,
  }));
  let namedContent: Readonly<Record<string, Snippet | undefined>> = $derived({ ...labInput23 });


  let el: HTMLElement | undefined = $state();

  $effect(() => forwardEvents(el, { 'input-value-change': labInput19, 'value-change': labInput20, 'value-invalid': labInput21 }));
</script>

<lab-tags-input bind:this={el} {...server?.attributes} {...rest} {...server ? {} : { [LAB_INPUTS_PROPERTY]: { specs, props: { type: labInput0, size: labInput1, label: labInput2, labelHidden: labInput3, helper: labInput4, error: labInput5, placeholder: labInput6, max: labInput7, delimiter: labInput8, editable: labInput9, addOnPaste: labInput10, allowDuplicates: labInput11, value: labInput12, defaultValue: labInput13, readonly: labInput14, disabled: labInput15, required: labInput16, invalid: labInput17, name: labInput18 } } }}>
  {@html server?.shadowHtml ?? ''}
  {#each Object.entries(namedContent) as [name, content] (name)}
    {#if content}<div {...{ slot: name }} style="display:contents">{@render content()}</div>{/if}
  {/each}
</lab-tags-input>
