/**
 * СГЕНЕРИРОВАНО @labpics/adapter-codegen — НЕ РЕДАКТИРОВАТЬ вручную.
 * Источник истины: packages/adapter-codegen/manifest.generated.json,
 * выведенный из исходников @labpics/ui-core (тэги lab-*, @property, события).
 * Регенерация: pnpm --filter @labpics/adapter-codegen generate.
 * Правки вносить в генератор/манифест, иначе перегенерация их сотрёт.
 */
import { html, renderToString, ifDefined, noChange, unsafeHTML } from '@labpics/ui-core/ssr';
import '@labpics/ui-core/dock';
import type { LabDock } from '@labpics/ui-core/dock';

/** SSR-пропы <lab-dock> (атрибуты/свойства), взяты из класса ядра (LabDock). */
export type DockSsrProps = Partial<Pick<LabDock, 'items' | 'label' | 'value' | 'disabled'>> & { 'aria-label'?: string; 'form'?: string };
/** SSR-слоты <lab-dock> — доверенный предрендеренный HTML; пользовательский текст нужно экранировать. */
export type DockSsrSlots = { default?: string; dynamic?: Readonly<Record<string, string>> };

/**
 * Рендерит <lab-dock> в declarative-shadow-DOM строку. Элемент зарегистрирован серверно
 * (side-effect импорт выше), поэтому @lit-labs/ssr рендерит его shadow root — styled
 * first paint без FOUC. Внедряется сырой строкой (v-html / {@html} / innerHTML / set:html).
 */
export function renderDock(
  props: DockSsrProps = {},
  slots: DockSsrSlots = {},
): string {
  return renderToString(html`<lab-dock
      .items=${props.items === undefined ? noChange : props.items}
      label=${ifDefined(props.label)}
      value=${ifDefined(props.value)}
      .disabled=${props.disabled === undefined ? noChange : props.disabled}
      aria-label=${ifDefined(props['aria-label'])}
      form=${ifDefined(props['form'])}
    >${Object.entries(slots.dynamic ?? {}).map(([name, content]) => html`<span slot=${name}>${unsafeHTML(content)}</span>`)}${unsafeHTML(slots.default ?? '')}</lab-dock>`);
}
