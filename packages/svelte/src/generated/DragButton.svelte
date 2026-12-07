<!-- СГЕНЕРИРОВАНО @labpics/adapter-codegen — НЕ РЕДАКТИРОВАТЬ вручную. -->
<!-- Источник истины: packages/adapter-codegen/manifest.generated.json, -->
<!-- выведенный из исходников @labpics/ui-core (тэги lab-*, @property, события). -->
<!-- Регенерация: pnpm --filter @labpics/adapter-codegen generate. -->
<!-- Правки вносить в генератор/манифест, иначе перегенерация их сотрёт. -->
<script lang="ts">
  import { renderElementParts } from '@labpics/ui-core/element-ssr';
  import '@labpics/ui-core/drag-button';
  import type { LabDragButton } from '@labpics/ui-core/drag-button';
  import { type Snippet, untrack } from 'svelte';
  import { LAB_INPUTS_PROPERTY, type LabPropSpec, forwardEvents } from '../runtime/forward.js';

  /** Пропы <lab-drag-button> — типы взяты прямо из класса ядра (LabDragButton). */
  interface Props {
    state?: LabDragButton['state'];
    disabled?: LabDragButton['disabled'];
    label?: LabDragButton['label'];
    confirmLabel?: LabDragButton['confirmLabel'];
    successLabel?: LabDragButton['successLabel'];
    errorLabel?: LabDragButton['errorLabel'];
    loadingLabel?: LabDragButton['loadingLabel'];
    onConfirm?: (event: CustomEvent) => void;
    children?: Snippet;
    slots?: Readonly<Record<string, Snippet | undefined>>;
    [key: string]: unknown;
  }

  let { state: labInput0, disabled: labInput1, label: labInput2, confirmLabel: labInput3, successLabel: labInput4, errorLabel: labInput5, loadingLabel: labInput6, onConfirm: labInput7, children: labInput8, slots: labInput9, ...rest }: Props = $props();

  const specs: LabPropSpec[] = [
    { name: 'state', attr: 'state', kind: 'string' },
    { name: 'disabled', attr: 'disabled', kind: 'boolean' },
    { name: 'label', attr: 'label', kind: 'string' },
    { name: 'confirmLabel', attr: 'confirm-label', kind: 'string' },
    { name: 'successLabel', attr: 'success-label', kind: 'string' },
    { name: 'errorLabel', attr: 'error-label', kind: 'string' },
    { name: 'loadingLabel', attr: 'loading-label', kind: 'string' },
  ];

  const server = untrack(() => renderElementParts('lab-drag-button', {
    specs, props: { state: labInput0, disabled: labInput1, label: labInput2, confirmLabel: labInput3, successLabel: labInput4, errorLabel: labInput5, loadingLabel: labInput6 }, attributes: rest,
  }));
  let namedContent: Readonly<Record<string, Snippet | undefined>> = $derived({ ...labInput9 });


  let el: HTMLElement | undefined = $state();

  $effect(() => forwardEvents(el, { 'confirm': labInput7 }));
</script>

<lab-drag-button bind:this={el} {...server?.attributes} {...rest} {...server ? {} : { [LAB_INPUTS_PROPERTY]: { specs, props: { state: labInput0, disabled: labInput1, label: labInput2, confirmLabel: labInput3, successLabel: labInput4, errorLabel: labInput5, loadingLabel: labInput6 } } }}>
  {@html server?.shadowHtml ?? ''}
  {#each Object.entries(namedContent) as [name, content] (name)}
    {#if content}<div {...{ slot: name }} style="display:contents">{@render content()}</div>{/if}
  {/each}
</lab-drag-button>
