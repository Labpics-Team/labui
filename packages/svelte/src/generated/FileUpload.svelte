<!-- СГЕНЕРИРОВАНО @labpics/adapter-codegen — НЕ РЕДАКТИРОВАТЬ вручную. -->
<!-- Источник истины: packages/adapter-codegen/manifest.generated.json, -->
<!-- выведенный из исходников @labpics/ui-core (тэги lab-*, @property, события). -->
<!-- Регенерация: pnpm --filter @labpics/adapter-codegen generate. -->
<!-- Правки вносить в генератор/манифест, иначе перегенерация их сотрёт. -->
<script lang="ts">
  import { renderElementParts } from '@labpics/ui-core/element-ssr';
  import '@labpics/ui-core/file-upload';
  import type { LabFileUpload } from '@labpics/ui-core/file-upload';
  import { type Snippet, untrack } from 'svelte';
  import { LAB_INPUTS_PROPERTY, type LabPropSpec, forwardEvents } from '../runtime/forward.js';

  /** Пропы <lab-file-upload> — типы взяты прямо из класса ядра (LabFileUpload). */
  interface Props {
    value?: LabFileUpload['value'];
    defaultValue?: LabFileUpload['defaultValue'];
    accept?: LabFileUpload['accept'];
    maxFiles?: LabFileUpload['maxFiles'];
    minFileSize?: LabFileUpload['minFileSize'];
    maxFileSize?: LabFileUpload['maxFileSize'];
    allowDrop?: LabFileUpload['allowDrop'];
    label?: LabFileUpload['label'];
    description?: LabFileUpload['description'];
    locale?: LabFileUpload['locale'];
    name?: LabFileUpload['name'];
    messages?: LabFileUpload['messages'];
    disabled?: LabFileUpload['disabled'];
    readonly?: LabFileUpload['readonly'];
    required?: LabFileUpload['required'];
    invalid?: LabFileUpload['invalid'];
    error?: LabFileUpload['error'];
    onValueChange?: (event: CustomEvent) => void;
    children?: Snippet;
    slots?: Readonly<Record<string, Snippet | undefined>>;
    [key: string]: unknown;
  }

  let { value: labInput0, defaultValue: labInput1, accept: labInput2, maxFiles: labInput3, minFileSize: labInput4, maxFileSize: labInput5, allowDrop: labInput6, label: labInput7, description: labInput8, locale: labInput9, name: labInput10, messages: labInput11, disabled: labInput12, readonly: labInput13, required: labInput14, invalid: labInput15, error: labInput16, onValueChange: labInput17, children: labInput18, slots: labInput19, ...rest }: Props = $props();

  const specs: LabPropSpec[] = [
    { name: 'value', attr: 'value', kind: 'prop' },
    { name: 'defaultValue', attr: 'defaultValue', kind: 'prop' },
    { name: 'accept', attr: 'accept', kind: 'string' },
    { name: 'maxFiles', attr: 'max-files', kind: 'string' },
    { name: 'minFileSize', attr: 'min-file-size', kind: 'string' },
    { name: 'maxFileSize', attr: 'max-file-size', kind: 'string' },
    { name: 'allowDrop', attr: 'allow-drop', kind: 'boolean' },
    { name: 'label', attr: 'label', kind: 'string' },
    { name: 'description', attr: 'description', kind: 'string' },
    { name: 'locale', attr: 'locale', kind: 'string' },
    { name: 'name', attr: 'name', kind: 'string' },
    { name: 'messages', attr: 'messages', kind: 'prop' },
    { name: 'disabled', attr: 'disabled', kind: 'boolean' },
    { name: 'readonly', attr: 'readonly', kind: 'boolean' },
    { name: 'required', attr: 'required', kind: 'boolean' },
    { name: 'invalid', attr: 'invalid', kind: 'boolean' },
    { name: 'error', attr: 'error', kind: 'string' },
  ];

  const server = untrack(() => renderElementParts('lab-file-upload', {
    specs, props: { value: labInput0, defaultValue: labInput1, accept: labInput2, maxFiles: labInput3, minFileSize: labInput4, maxFileSize: labInput5, allowDrop: labInput6, label: labInput7, description: labInput8, locale: labInput9, name: labInput10, messages: labInput11, disabled: labInput12, readonly: labInput13, required: labInput14, invalid: labInput15, error: labInput16 }, attributes: rest,
  }));
  let namedContent: Readonly<Record<string, Snippet | undefined>> = $derived({ ...labInput19 });


  let el: HTMLElement | undefined = $state();

  $effect(() => forwardEvents(el, { 'value-change': labInput17 }));
</script>

<lab-file-upload bind:this={el} {...server?.attributes} {...rest} {...server ? {} : { [LAB_INPUTS_PROPERTY]: { specs, props: { value: labInput0, defaultValue: labInput1, accept: labInput2, maxFiles: labInput3, minFileSize: labInput4, maxFileSize: labInput5, allowDrop: labInput6, label: labInput7, description: labInput8, locale: labInput9, name: labInput10, messages: labInput11, disabled: labInput12, readonly: labInput13, required: labInput14, invalid: labInput15, error: labInput16 } } }}>
  {@html server?.shadowHtml ?? ''}
  {#each Object.entries(namedContent) as [name, content] (name)}
    {#if content}<div {...{ slot: name }} style="display:contents">{@render content()}</div>{/if}
  {/each}
</lab-file-upload>
