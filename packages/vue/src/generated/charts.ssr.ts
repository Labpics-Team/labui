/**
 * СГЕНЕРИРОВАНО @labpics/adapter-codegen — НЕ РЕДАКТИРОВАТЬ вручную.
 * Источник истины: packages/adapter-codegen/manifest.generated.json,
 * выведенный из исходников @labpics/ui-core (тэги lab-*, @property, события).
 * Регенерация: pnpm --filter @labpics/adapter-codegen generate.
 * Правки вносить в генератор/манифест, иначе перегенерация их сотрёт.
 */
import { html, renderToString, ifDefined, noChange } from '@labpics/ui-core/ssr';
import '@labpics/ui-core/charts';
import type { LabCharts } from '@labpics/ui-core/charts';

/** SSR-пропы <lab-charts> (атрибуты/свойства), взяты из класса ядра (LabCharts). */
export type ChartsSsrProps = Partial<Pick<LabCharts, 'data' | 'label' | 'description' | 'locale' | 'centerLabel' | 'centerValue' | 'showLegend'>> & { 'aria-label'?: string; 'form'?: string };
/** SSR-слоты <lab-charts> — доверенный предрендеренный HTML; пользовательский текст нужно экранировать. */
export type ChartsSsrSlots = Record<never, never>;

/**
 * Рендерит <lab-charts> в declarative-shadow-DOM строку. Элемент зарегистрирован серверно
 * (side-effect импорт выше), поэтому @lit-labs/ssr рендерит его shadow root — styled
 * first paint без FOUC. Внедряется сырой строкой (v-html / {@html} / innerHTML / set:html).
 */
export function renderCharts(
  props: ChartsSsrProps = {},
): string {
  return renderToString(html`<lab-charts
      .data=${props.data === undefined ? noChange : props.data}
      label=${ifDefined(props.label)}
      description=${ifDefined(props.description)}
      locale=${ifDefined(props.locale)}
      center-label=${ifDefined(props.centerLabel)}
      center-value=${ifDefined(props.centerValue)}
      .showLegend=${props.showLegend === undefined ? noChange : props.showLegend}
      aria-label=${ifDefined(props['aria-label'])}
      form=${ifDefined(props['form'])}
    ></lab-charts>`);
}
