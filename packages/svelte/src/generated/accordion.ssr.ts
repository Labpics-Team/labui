/**
 * СГЕНЕРИРОВАНО @labpics/adapter-codegen — НЕ РЕДАКТИРОВАТЬ вручную.
 * Источник истины: packages/adapter-codegen/manifest.generated.json,
 * выведенный из исходников @labpics/ui-core (тэги lab-*, @property, события).
 * Регенерация: pnpm --filter @labpics/adapter-codegen generate.
 * Правки вносить в генератор/манифест, иначе перегенерация их сотрёт.
 */
import { html, renderToString, ifDefined, noChange, unsafeHTML } from '@labpics/ui-core/ssr';
import '@labpics/ui-core/accordion';
import type { LabAccordion } from '@labpics/ui-core/accordion';

/** SSR-пропы <lab-accordion> (атрибуты/свойства), взяты из класса ядра (LabAccordion). */
export type AccordionSsrProps = Partial<Pick<LabAccordion, 'orientation' | 'size' | 'multiple' | 'collapsible' | 'disabled' | 'headingLevel' | 'value' | 'defaultValue' | 'items'>> & { 'aria-label'?: string; 'form'?: string };
/** SSR-слоты <lab-accordion> — доверенный предрендеренный HTML; пользовательский текст нужно экранировать. */
export type AccordionSsrSlots = { default?: string; dynamic?: Readonly<Record<string, string>> };

/**
 * Рендерит <lab-accordion> в declarative-shadow-DOM строку. Элемент зарегистрирован серверно
 * (side-effect импорт выше), поэтому @lit-labs/ssr рендерит его shadow root — styled
 * first paint без FOUC. Внедряется сырой строкой (v-html / {@html} / innerHTML / set:html).
 */
export function renderAccordion(
  props: AccordionSsrProps = {},
  slots: AccordionSsrSlots = {},
): string {
  return renderToString(html`<lab-accordion
      orientation=${ifDefined(props.orientation)}
      size=${ifDefined(props.size)}
      .multiple=${props.multiple === undefined ? noChange : props.multiple}
      .collapsible=${props.collapsible === undefined ? noChange : props.collapsible}
      .disabled=${props.disabled === undefined ? noChange : props.disabled}
      heading-level=${ifDefined(props.headingLevel)}
      .value=${props.value === undefined ? noChange : props.value}
      .defaultValue=${props.defaultValue === undefined ? noChange : props.defaultValue}
      .items=${props.items === undefined ? noChange : props.items}
      aria-label=${ifDefined(props['aria-label'])}
      form=${ifDefined(props['form'])}
    >${Object.entries(slots.dynamic ?? {}).map(([name, content]) => html`<span slot=${name}>${unsafeHTML(content)}</span>`)}${unsafeHTML(slots.default ?? '')}</lab-accordion>`);
}
