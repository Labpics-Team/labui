<!-- СГЕНЕРИРОВАНО @labpics/adapter-codegen — НЕ РЕДАКТИРОВАТЬ вручную. -->
<!-- Источник истины: packages/adapter-codegen/manifest.generated.json, -->
<!-- выведенный из исходников @labpics/ui-core (тэги lab-*, @property, события). -->
<!-- Регенерация: pnpm --filter @labpics/adapter-codegen generate. -->
<!-- Правки вносить в генератор/манифест, иначе перегенерация их сотрёт. -->
<script lang="ts">
  import { renderElementParts } from '@labpics/ui-core/element-ssr';
  import '@labpics/ui-core/alert-dialog';
  import type { LabAlertDialog } from '@labpics/ui-core/alert-dialog';
  import { type Snippet, untrack } from 'svelte';
  import { LAB_INPUTS_PROPERTY, type LabPropSpec, forwardEvents } from '../runtime/forward.js';

  /** Пропы <lab-alert-dialog> — типы взяты прямо из класса ядра (LabAlertDialog). */
  interface Props {
    size?: LabAlertDialog['size'];
    modal?: LabAlertDialog['modal'];
    closable?: LabAlertDialog['closable'];
    heading?: LabAlertDialog['heading'];
    description?: LabAlertDialog['description'];
    open?: LabAlertDialog['open'];
    defaultOpen?: LabAlertDialog['defaultOpen'];
    confirmLabel?: LabAlertDialog['confirmLabel'];
    cancelLabel?: LabAlertDialog['cancelLabel'];
    danger?: LabAlertDialog['danger'];
    busy?: LabAlertDialog['busy'];
    onCancel?: (event: CustomEvent) => void;
    onConfirm?: (event: CustomEvent) => void;
    onOpenChange?: (event: CustomEvent) => void;
    content?: Snippet;
    trigger?: Snippet;
    children?: Snippet;
    slots?: Readonly<Record<string, Snippet | undefined>>;
    [key: string]: unknown;
  }

  let { size: labInput0, modal: labInput1, closable: labInput2, heading: labInput3, description: labInput4, open: labInput5, defaultOpen: labInput6, confirmLabel: labInput7, cancelLabel: labInput8, danger: labInput9, busy: labInput10, onCancel: labInput11, onConfirm: labInput12, onOpenChange: labInput13, children: labInput14, slots: labInput15, content: labInput16, trigger: labInput17, ...rest }: Props = $props();

  const specs: LabPropSpec[] = [
    { name: 'size', attr: 'size', kind: 'string' },
    { name: 'modal', attr: 'modal', kind: 'prop' },
    { name: 'closable', attr: 'closable', kind: 'boolean' },
    { name: 'heading', attr: 'heading', kind: 'string' },
    { name: 'description', attr: 'description', kind: 'string' },
    { name: 'open', attr: 'open', kind: 'prop' },
    { name: 'defaultOpen', attr: 'default-open', kind: 'boolean' },
    { name: 'confirmLabel', attr: 'confirm-label', kind: 'string' },
    { name: 'cancelLabel', attr: 'cancel-label', kind: 'string' },
    { name: 'danger', attr: 'danger', kind: 'boolean' },
    { name: 'busy', attr: 'busy', kind: 'boolean' },
  ];

  const server = untrack(() => renderElementParts('lab-alert-dialog', {
    specs, props: { size: labInput0, modal: labInput1, closable: labInput2, heading: labInput3, description: labInput4, open: labInput5, defaultOpen: labInput6, confirmLabel: labInput7, cancelLabel: labInput8, danger: labInput9, busy: labInput10 }, attributes: rest,
  }));
  let namedContent: Readonly<Record<string, Snippet | undefined>> = $derived({ 'content': labInput16, 'trigger': labInput17, ...labInput15 });


  let el: HTMLElement | undefined = $state();

  $effect(() => forwardEvents(el, { 'cancel': labInput11, 'confirm': labInput12, 'open-change': labInput13 }));
</script>

<lab-alert-dialog bind:this={el} {...server?.attributes} {...rest} {...server ? {} : { [LAB_INPUTS_PROPERTY]: { specs, props: { size: labInput0, modal: labInput1, closable: labInput2, heading: labInput3, description: labInput4, open: labInput5, defaultOpen: labInput6, confirmLabel: labInput7, cancelLabel: labInput8, danger: labInput9, busy: labInput10 } } }}>
  {@html server?.shadowHtml ?? ''}
  {@render labInput14?.()}
  {#each Object.entries(namedContent) as [name, content] (name)}
    {#if content}<div {...{ slot: name }} style="display:contents">{@render content()}</div>{/if}
  {/each}
</lab-alert-dialog>
