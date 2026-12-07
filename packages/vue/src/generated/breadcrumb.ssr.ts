/**
 * СГЕНЕРИРОВАНО @labpics/adapter-codegen — НЕ РЕДАКТИРОВАТЬ вручную.
 * Источник истины: packages/adapter-codegen/manifest.generated.json,
 * выведенный из исходников @labpics/ui-core (тэги lab-*, @property, события).
 * Регенерация: pnpm --filter @labpics/adapter-codegen generate.
 * Правки вносить в генератор/манифест, иначе перегенерация их сотрёт.
 */
import { html, renderToString, ifDefined, noChange } from '@labpics/ui-core/ssr';
import '@labpics/ui-core/breadcrumb';
import type { LabBreadcrumb } from '@labpics/ui-core/breadcrumb';

/** SSR-пропы <lab-breadcrumb> (атрибуты/свойства), взяты из класса ядра (LabBreadcrumb). */
export type BreadcrumbSsrProps = Partial<Pick<LabBreadcrumb, 'size' | 'separator' | 'items' | 'maxItems' | 'label' | 'expandLabel'>> & { 'aria-label'?: string; 'form'?: string };
/** SSR-слоты <lab-breadcrumb> — доверенный предрендеренный HTML; пользовательский текст нужно экранировать. */
export type BreadcrumbSsrSlots = Record<never, never>;

/**
 * Рендерит <lab-breadcrumb> в declarative-shadow-DOM строку. Элемент зарегистрирован серверно
 * (side-effect импорт выше), поэтому @lit-labs/ssr рендерит его shadow root — styled
 * first paint без FOUC. Внедряется сырой строкой (v-html / {@html} / innerHTML / set:html).
 */
export function renderBreadcrumb(
  props: BreadcrumbSsrProps = {},
): string {
  return renderToString(html`<lab-breadcrumb
      size=${ifDefined(props.size)}
      separator=${ifDefined(props.separator)}
      .items=${props.items === undefined ? noChange : props.items}
      max-items=${ifDefined(props.maxItems)}
      label=${ifDefined(props.label)}
      expand-label=${ifDefined(props.expandLabel)}
      aria-label=${ifDefined(props['aria-label'])}
      form=${ifDefined(props['form'])}
    ></lab-breadcrumb>`);
}
