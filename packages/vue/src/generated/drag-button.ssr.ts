/**
 * СГЕНЕРИРОВАНО @labpics/adapter-codegen — НЕ РЕДАКТИРОВАТЬ вручную.
 * Источник истины: packages/adapter-codegen/manifest.generated.json,
 * выведенный из исходников @labpics/ui-core (тэги lab-*, @property, события).
 * Регенерация: pnpm --filter @labpics/adapter-codegen generate.
 * Правки вносить в генератор/манифест, иначе перегенерация их сотрёт.
 */
import { html, renderToString, ifDefined, noChange } from '@labpics/ui-core/ssr';
import '@labpics/ui-core/drag-button';
import type { LabDragButton } from '@labpics/ui-core/drag-button';

/** SSR-пропы <lab-drag-button> (атрибуты/свойства), взяты из класса ядра (LabDragButton). */
export type DragButtonSsrProps = Partial<Pick<LabDragButton, 'state' | 'disabled' | 'label' | 'confirmLabel' | 'successLabel' | 'errorLabel' | 'loadingLabel'>> & { 'aria-label'?: string; 'form'?: string };
/** SSR-слоты <lab-drag-button> — доверенный предрендеренный HTML; пользовательский текст нужно экранировать. */
export type DragButtonSsrSlots = Record<never, never>;

/**
 * Рендерит <lab-drag-button> в declarative-shadow-DOM строку. Элемент зарегистрирован серверно
 * (side-effect импорт выше), поэтому @lit-labs/ssr рендерит его shadow root — styled
 * first paint без FOUC. Внедряется сырой строкой (v-html / {@html} / innerHTML / set:html).
 */
export function renderDragButton(
  props: DragButtonSsrProps = {},
): string {
  return renderToString(html`<lab-drag-button
      state=${ifDefined(props.state)}
      .disabled=${props.disabled === undefined ? noChange : props.disabled}
      label=${ifDefined(props.label)}
      confirm-label=${ifDefined(props.confirmLabel)}
      success-label=${ifDefined(props.successLabel)}
      error-label=${ifDefined(props.errorLabel)}
      loading-label=${ifDefined(props.loadingLabel)}
      aria-label=${ifDefined(props['aria-label'])}
      form=${ifDefined(props['form'])}
    ></lab-drag-button>`);
}
