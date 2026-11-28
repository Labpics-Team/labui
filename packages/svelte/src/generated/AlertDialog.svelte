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
    onOpenChange?: (event: CustomEvent) => void;
    content?: Snippet;
    trigger?: Snippet;
    children?: Snippet;
    slots?: Readonly<Record<string, Snippet | undefined>>;
    [key: string]: unknown;
  }

  let { size: labInput0, modal: labInput1, closable: labInput2, heading: labInput3, description: labInput4, open: labInput5, defaultOpen: labInput6, onOpenChange: labInput7, children: labInput8, slots: labInput9, content: labInput10, trigger: labInput11, ...rest }: Props = $props();

  const specs: LabPropSpec[] = [
    { name: 'size', attr: 'size', kind: 'string' },
    { name: 'modal', attr: 'modal', kind: 'prop' },
    { name: 'closable', attr: 'closable', kind: 'boolean' },
    { name: 'heading', attr: 'heading', kind: 'string' },
    { name: 'description', attr: 'description', kind: 'string' },
    { name: 'open', attr: 'open', kind: 'prop' },
    { name: 'defaultOpen', attr: 'default-open', kind: 'boolean' },
  ];

  const server = untrack(() => renderElementParts('lab-alert-dialog', {
    specs, props: { size: labInput0, modal: labInput1, closable: labInput2, heading: labInput3, description: labInput4, open: labInput5, defaultOpen: labInput6 }, attributes: rest,
  }));
  let namedContent: Readonly<Record<string, Snippet | undefined>> = $derived({ 'content': labInput10, 'trigger': labInput11, ...labInput9 });


  let el: HTMLElement | undefined = $state();

  $effect(() => forwardEvents(el, { 'open-change': labInput7 }));
</script>

<lab-alert-dialog bind:this={el} {...server?.attributes} {...rest} {...server ? {} : { [LAB_INPUTS_PROPERTY]: { specs, props: { size: labInput0, modal: labInput1, closable: labInput2, heading: labInput3, description: labInput4, open: labInput5, defaultOpen: labInput6 } } }}>
  {@html server?.shadowHtml ?? ''}
  {@render labInput8?.()}
  {#each Object.entries(namedContent) as [name, content] (name)}
    {#if content}<div {...{ slot: name }} style="display:contents">{@render content()}</div>{/if}
  {/each}
</lab-alert-dialog>
