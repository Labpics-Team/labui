<!-- СГЕНЕРИРОВАНО @labpics/adapter-codegen — НЕ РЕДАКТИРОВАТЬ вручную. -->
<!-- Источник истины: packages/adapter-codegen/manifest.generated.json, -->
<!-- выведенный из исходников @labpics/ui-core (тэги lab-*, @property, события). -->
<!-- Регенерация: pnpm --filter @labpics/adapter-codegen generate. -->
<!-- Правки вносить в генератор/манифест, иначе перегенерация их сотрёт. -->
<script lang="ts">
  import { renderElementParts } from '@labpics/ui-core/element-ssr';
  import '@labpics/ui-core/badge';
  import type { LabBadge } from '@labpics/ui-core/badge';
  import { type Snippet, untrack } from 'svelte';
  import { LAB_INPUTS_PROPERTY, type LabPropSpec, forwardEvents } from '../runtime/forward.js';

  /** Пропы <lab-badge> — типы взяты прямо из класса ядра (LabBadge). */
  interface Props {
    color?: LabBadge['color'];
    type?: LabBadge['type'];
    disabled?: LabBadge['disabled'];
    dot?: Snippet;
    icon?: Snippet;
    iconEnd?: Snippet;
    children?: Snippet;
    slots?: Readonly<Record<string, Snippet | undefined>>;
    [key: string]: unknown;
  }

  let { color: labInput0, type: labInput1, disabled: labInput2, children: labInput3, slots: labInput4, dot: labInput5, icon: labInput6, iconEnd: labInput7, ...rest }: Props = $props();

  const specs: LabPropSpec[] = [
    { name: 'color', attr: 'color', kind: 'string' },
    { name: 'type', attr: 'type', kind: 'string' },
    { name: 'disabled', attr: 'disabled', kind: 'boolean' },
  ];

  const server = untrack(() => renderElementParts('lab-badge', {
    specs, props: { color: labInput0, type: labInput1, disabled: labInput2 }, attributes: rest,
  }));
  let namedContent: Readonly<Record<string, Snippet | undefined>> = $derived({ 'dot': labInput5, 'icon': labInput6, 'icon-end': labInput7, ...labInput4 });

  const slotWrappers: Readonly<Record<string, string>> = {"icon":"lab-button-icon","icon-end":"lab-button-icon"};


  let el: HTMLElement | undefined = $state();

  $effect(() => forwardEvents(el, {  }));
</script>

<lab-badge bind:this={el} {...server?.attributes} {...rest} {...server ? {} : { [LAB_INPUTS_PROPERTY]: { specs, props: { color: labInput0, type: labInput1, disabled: labInput2 } } }}>
  {@html server?.shadowHtml ?? ''}
  {@render labInput3?.()}
  {#each Object.entries(namedContent) as [name, content] (name)}
    {#if content}{@const wrapperServer = slotWrappers[name] ? renderElementParts(slotWrappers[name], { specs: [], props: {} }) : undefined}<svelte:element this={slotWrappers[name] ?? "div"} {...{ slot: name }} style={slotWrappers[name] ? undefined : "display:contents"}>{@html wrapperServer?.shadowHtml ?? ""}{@render content()}</svelte:element>{/if}
  {/each}
</lab-badge>
