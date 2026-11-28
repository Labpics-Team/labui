/**
 * Генератор Svelte 5-обёрток: по одному `src/generated/<Pascal>.svelte` на компонент
 * + барель-`index.ts` (реэкспорт). Svelte-библиотека распространяется исходными
 * `.svelte` (компилирует потребитель через svelte-package).
 *
 * Проброс: объявленные пропы → DOM input binding до connection,
 * события → forwardEvents (on:-директивы избегаем — deprecated в Svelte 5; вешаем
 * addEventListener в $effect), статические именованные слоты → snippet-пропы,
 * контент по умолчанию → {@render children}. Нативные атрибуты → {...rest}.
 */
import { join } from 'node:path';
import { adapterSrc } from '../paths.js';
import type { ComponentMeta, Manifest, PropMeta } from '../types.js';
import { generatedHeader, writeIfChanged } from './shared.js';

/** kebab → PascalCase: 'value-change' → 'ValueChange'. */
function pascal(name: string): string {
  return name
    .split('-')
    .map((s) => s.charAt(0).toUpperCase() + s.slice(1))
    .join('');
}

/** kebab → camelCase: 'icon-on' → 'iconOn' (имя snippet-пропа для слота). */
function camel(name: string): string {
  const p = pascal(name);
  return p.charAt(0).toLowerCase() + p.slice(1);
}

/** Имя обработчика события: 'value-change' → 'onValueChange'. */
function handlerName(event: string): string {
  return `on${pascal(event)}`;
}

function specLiteral(p: PropMeta): string {
  return `    { name: '${p.name}', attr: '${p.attr}', kind: '${p.kind}' },`;
}

function componentFile(c: ComponentMeta): string {
  const propNames = c.props.map((p) => p.name);
  const handlerNames = c.events.map(handlerName);
  const propNameSet = new Set(propNames);
  // Именованные слоты → snippet-пропы (camelCase-имя → kebab-слот). Слот, чьё имя
  // совпадает с одноимённым пропом (напр. tooltip: проп content + слот content), из
  // типизированных snippet-пропов ИСКЛЮЧАЕМ — иначе коллизия в едином Props-интерфейсе
  // (проп string vs snippet). Имена с коллизией и динамические имена доступны
  // через единый slots: Record<string, Snippet>.
  const namedSlots = c.slots.named
    .filter((slot) => !propNameSet.has(camel(slot)))
    .map((slot) => ({ slot, prop: camel(slot) }));

  const propDecls = c.props.map((p) => `    ${p.name}?: ${c.className}['${p.name}'];`).join('\n');
  const eventDecls = handlerNames.map((h) => `    ${h}?: (event: CustomEvent) => void;`).join('\n');
  const slotDecls = namedSlots.map((s) => `    ${s.prop}?: Snippet;`).join('\n');

  // children деструктурируем ВСЕГДA (иначе Snippet ушёл бы в ...rest и спреднулся
  // атрибутом); рендерим только при наличии default/динамического слота.
  const inputs = [
    ...propNames,
    ...handlerNames,
    'children',
    'slots',
    ...namedSlots.map((s) => s.prop),
  ];
  // Public names never become local bindings: `state` otherwise shadows the
  // $state rune through Svelte's store syntax, and props such as `server` or
  // `untrack` can collide with the wrapper itself. A private namespace avoids
  // maintaining a growing list of Svelte runes and generator identifiers.
  const bindings = new Map(inputs.map((name, i) => [name, `labInput${i}`]));
  const destructure = inputs.map((name) => `${name}: ${bindings.get(name)}`);
  const valuesObj = propNames.map((name) => `${name}: ${bindings.get(name)}`).join(', ');
  const eventsObj = c.events.map((e) => `'${e}': ${bindings.get(handlerName(e))}`).join(', ');
  const specs = c.props.map(specLiteral).join('\n');

  const namedValues = namedSlots.map((s) => `'${s.slot}': ${bindings.get(s.prop)}`).join(', ');
  const slotWrappers = c.slots.wrappers;
  const wrapperDeclaration = slotWrappers
    ? `\n  const slotWrappers: Readonly<Record<string, string>> = ${JSON.stringify(slotWrappers)};\n`
    : '';
  const namedSlotContent = slotWrappers
    ? '{@const wrapperServer = slotWrappers[name] ? renderElementParts(slotWrappers[name], { specs: [], props: {} }) : undefined}<svelte:element this={slotWrappers[name] ?? "div"} {...{ slot: name }} style={slotWrappers[name] ? undefined : "display:contents"}>{@html wrapperServer?.shadowHtml ?? ""}{@render content()}</svelte:element>'
    : '<div {...{ slot: name }} style="display:contents">{@render content()}</div>';
  const namedSlotMarkup = `  {#each Object.entries(namedContent) as [name, content] (name)}
    {#if content}${namedSlotContent}{/if}
  {/each}`;
  const renderChildren = c.slots.default || c.slots.dynamic;
  const childrenMarkup = renderChildren ? `\n  {@render ${bindings.get('children')}?.()}` : '';

  const propsBlock = [
    propDecls,
    eventDecls,
    slotDecls,
    '    children?: Snippet;',
    '    slots?: Readonly<Record<string, Snippet | undefined>>;',
  ]
    .filter((s) => s.length > 0)
    .join('\n');

  return `${generatedHeader('line')}
<script lang="ts">
  import { renderElementParts } from '@labpics/ui-core/element-ssr';
  import '@labpics/ui-core/${c.subpath}';
  import type { ${c.className} } from '@labpics/ui-core/${c.subpath}';
  import { type Snippet, untrack } from 'svelte';
  import { LAB_INPUTS_PROPERTY, type LabPropSpec, forwardEvents } from '../runtime/forward.js';

  /** Пропы <${c.tag}> — типы взяты прямо из класса ядра (${c.className}). */
  interface Props {
${propsBlock}
    [key: string]: unknown;
  }

  let { ${destructure.join(', ')}, ...rest }: Props = $props();

  const specs: LabPropSpec[] = [
${specs}
  ];

  const server = untrack(() => renderElementParts('${c.tag}', {
    specs, props: { ${valuesObj} }, attributes: rest,
  }));
  let namedContent: Readonly<Record<string, Snippet | undefined>> = $derived({ ${namedValues}${namedValues ? ', ' : ''}...${bindings.get('slots')} });
${wrapperDeclaration}

  let el: HTMLElement | undefined = $state();

  $effect(() => forwardEvents(el, { ${eventsObj} }));
</script>

<${c.tag} bind:this={el} {...server?.attributes} {...rest} {...server ? {} : { [LAB_INPUTS_PROPERTY]: { specs, props: { ${valuesObj} } } }}>
  {@html server?.shadowHtml ?? ''}${childrenMarkup}
${namedSlotMarkup}
</${c.tag}>
`;
}

function barrelFile(components: readonly ComponentMeta[]): string {
  const lines = components.map(
    (c) => `export { default as ${c.pascal} } from './${c.pascal}.svelte';`,
  );
  return `${generatedHeader()}\n${lines.join('\n')}\n`;
}

/** Генерирует все Svelte-файлы. Возвращает список изменённых путей. */
export function generateSvelte(manifest: Manifest): string[] {
  const outDir = join(adapterSrc('svelte'), 'generated');
  const changed: string[] = [];
  for (const c of manifest.components) {
    const path = join(outDir, `${c.pascal}.svelte`);
    if (writeIfChanged(path, componentFile(c))) changed.push(path);
  }
  const indexPath = join(outDir, 'index.ts');
  if (writeIfChanged(indexPath, barrelFile(manifest.components))) changed.push(indexPath);
  return changed;
}
