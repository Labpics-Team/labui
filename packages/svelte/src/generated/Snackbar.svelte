<!-- СГЕНЕРИРОВАНО @labpics/adapter-codegen — НЕ РЕДАКТИРОВАТЬ вручную. -->
<!-- Источник истины: packages/adapter-codegen/manifest.generated.json, -->
<!-- выведенный из исходников @labpics/ui-core (тэги lab-*, @property, события). -->
<!-- Регенерация: pnpm --filter @labpics/adapter-codegen generate. -->
<!-- Правки вносить в генератор/манифест, иначе перегенерация их сотрёт. -->
<script lang="ts">
  import { renderElementParts } from '@labpics/ui-core/element-ssr';
  import '@labpics/ui-core/snackbar';
  import type { LabSnackbar } from '@labpics/ui-core/snackbar';
  import { type Snippet, untrack } from 'svelte';
  import { LAB_INPUTS_PROPERTY, type LabPropSpec, forwardEvents } from '../runtime/forward.js';

  /** Пропы <lab-snackbar> — типы взяты прямо из класса ядра (LabSnackbar). */
  interface Props {
    open?: LabSnackbar['open'];
    message?: LabSnackbar['message'];
    duration?: LabSnackbar['duration'];
    actionLabel?: LabSnackbar['actionLabel'];
    notificationKey?: LabSnackbar['notificationKey'];
    onLabAction?: (event: CustomEvent) => void;
    onLabError?: (event: CustomEvent) => void;
    onLabOpenChange?: (event: CustomEvent) => void;
    children?: Snippet;
    slots?: Readonly<Record<string, Snippet | undefined>>;
    [key: string]: unknown;
  }

  let { open: labInput0, message: labInput1, duration: labInput2, actionLabel: labInput3, notificationKey: labInput4, onLabAction: labInput5, onLabError: labInput6, onLabOpenChange: labInput7, children: labInput8, slots: labInput9, ...rest }: Props = $props();

  const specs: LabPropSpec[] = [
    { name: 'open', attr: 'open', kind: 'boolean' },
    { name: 'message', attr: 'message', kind: 'string' },
    { name: 'duration', attr: 'duration', kind: 'string' },
    { name: 'actionLabel', attr: 'action-label', kind: 'string' },
    { name: 'notificationKey', attr: 'notification-key', kind: 'string' },
  ];

  const server = untrack(() => renderElementParts('lab-snackbar', {
    specs, props: { open: labInput0, message: labInput1, duration: labInput2, actionLabel: labInput3, notificationKey: labInput4 }, attributes: rest,
  }));
  let namedContent: Readonly<Record<string, Snippet | undefined>> = $derived({ ...labInput9 });


  let el: HTMLElement | undefined = $state();

  $effect(() => forwardEvents(el, { 'lab-action': labInput5, 'lab-error': labInput6, 'lab-open-change': labInput7 }));
</script>

<lab-snackbar bind:this={el} {...server?.attributes} {...rest} {...server ? {} : { [LAB_INPUTS_PROPERTY]: { specs, props: { open: labInput0, message: labInput1, duration: labInput2, actionLabel: labInput3, notificationKey: labInput4 } } }}>
  {@html server?.shadowHtml ?? ''}
  {#each Object.entries(namedContent) as [name, content] (name)}
    {#if content}<div {...{ slot: name }} style="display:contents">{@render content()}</div>{/if}
  {/each}
</lab-snackbar>
