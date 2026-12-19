/**
 * СГЕНЕРИРОВАНО @labpics/adapter-codegen — НЕ РЕДАКТИРОВАТЬ вручную.
 * Источник истины: packages/adapter-codegen/manifest.generated.json,
 * выведенный из исходников @labpics/ui-core (тэги lab-*, @property, события).
 * Регенерация: pnpm --filter @labpics/adapter-codegen generate.
 * Правки вносить в генератор/манифест, иначе перегенерация их сотрёт.
 */
import { html, renderToString, ifDefined, noChange, unsafeHTML } from '@labpics/ui-core/ssr';
import '@labpics/ui-core/menu';
import type { LabMenu } from '@labpics/ui-core/menu';

/** SSR-пропы <lab-menu> (атрибуты/свойства), взяты из класса ядра (LabMenu). */
export type MenuSsrProps = Partial<Pick<LabMenu, 'items' | 'label' | 'size' | 'placement' | 'disabled' | 'open' | 'defaultOpen'>> & { 'aria-label'?: string; 'form'?: string };
/** SSR-слоты <lab-menu> — доверенный предрендеренный HTML; пользовательский текст нужно экранировать. */
export type MenuSsrSlots = { default?: string; trigger?: string; dynamic?: Readonly<Record<string, string>> };

/**
 * Рендерит <lab-menu> в declarative-shadow-DOM строку. Элемент зарегистрирован серверно
 * (side-effect импорт выше), поэтому @lit-labs/ssr рендерит его shadow root — styled
 * first paint без FOUC. Внедряется сырой строкой (v-html / {@html} / innerHTML / set:html).
 */
export function renderMenu(
  props: MenuSsrProps = {},
  slots: MenuSsrSlots = {},
): string {
  return renderToString(html`<lab-menu
      .items=${props.items === undefined ? noChange : props.items}
      label=${ifDefined(props.label)}
      size=${ifDefined(props.size)}
      placement=${ifDefined(props.placement)}
      .disabled=${props.disabled === undefined ? noChange : props.disabled}
      .open=${props.open === undefined ? noChange : props.open}
      .defaultOpen=${props.defaultOpen === undefined ? noChange : props.defaultOpen}
      aria-label=${ifDefined(props['aria-label'])}
      form=${ifDefined(props['form'])}
    >${slots.trigger ? html`<span slot="trigger">${unsafeHTML(slots.trigger)}</span>` : ''}${Object.entries(slots.dynamic ?? {}).map(([name, content]) => html`<span slot=${name}>${unsafeHTML(content)}</span>`)}${unsafeHTML(slots.default ?? '')}</lab-menu>`);
}
