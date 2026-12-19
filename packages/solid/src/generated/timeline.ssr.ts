/**
 * СГЕНЕРИРОВАНО @labpics/adapter-codegen — НЕ РЕДАКТИРОВАТЬ вручную.
 * Источник истины: packages/adapter-codegen/manifest.generated.json,
 * выведенный из исходников @labpics/ui-core (тэги lab-*, @property, события).
 * Регенерация: pnpm --filter @labpics/adapter-codegen generate.
 * Правки вносить в генератор/манифест, иначе перегенерация их сотрёт.
 */
import { html, renderToString, ifDefined, noChange, unsafeHTML } from '@labpics/ui-core/ssr';
import '@labpics/ui-core/timeline';
import type { LabTimeline } from '@labpics/ui-core/timeline';

/** SSR-пропы <lab-timeline> (атрибуты/свойства), взяты из класса ядра (LabTimeline). */
export type TimelineSsrProps = Partial<Pick<LabTimeline, 'items' | 'orientation' | 'label'>> & { 'aria-label'?: string; 'form'?: string };
/** SSR-слоты <lab-timeline> — доверенный предрендеренный HTML; пользовательский текст нужно экранировать. */
export type TimelineSsrSlots = { default?: string; dynamic?: Readonly<Record<string, string>> };

/**
 * Рендерит <lab-timeline> в declarative-shadow-DOM строку. Элемент зарегистрирован серверно
 * (side-effect импорт выше), поэтому @lit-labs/ssr рендерит его shadow root — styled
 * first paint без FOUC. Внедряется сырой строкой (v-html / {@html} / innerHTML / set:html).
 */
export function renderTimeline(
  props: TimelineSsrProps = {},
  slots: TimelineSsrSlots = {},
): string {
  return renderToString(html`<lab-timeline
      .items=${props.items === undefined ? noChange : props.items}
      orientation=${ifDefined(props.orientation)}
      label=${ifDefined(props.label)}
      aria-label=${ifDefined(props['aria-label'])}
      form=${ifDefined(props['form'])}
    >${Object.entries(slots.dynamic ?? {}).map(([name, content]) => html`<span slot=${name}>${unsafeHTML(content)}</span>`)}${unsafeHTML(slots.default ?? '')}</lab-timeline>`);
}
