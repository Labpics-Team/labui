/**
 * СГЕНЕРИРОВАНО @labpics/adapter-codegen — НЕ РЕДАКТИРОВАТЬ вручную.
 * Источник истины: packages/adapter-codegen/manifest.generated.json,
 * выведенный из исходников @labpics/ui-core (тэги lab-*, @property, события).
 * Регенерация: pnpm --filter @labpics/adapter-codegen generate.
 * Правки вносить в генератор/манифест, иначе перегенерация их сотрёт.
 */
import { html, renderToString, ifDefined, noChange, unsafeHTML } from '@labpics/ui-core/ssr';
import '@labpics/ui-core/kbd';
import type { LabKbd } from '@labpics/ui-core/kbd';

/** SSR-пропы <lab-kbd> (атрибуты/свойства), взяты из класса ядра (LabKbd). */
export type KbdSsrProps = Partial<Pick<LabKbd, 'size' | 'keys'>> & { 'aria-label'?: string; 'form'?: string };
/** SSR-слоты <lab-kbd> — доверенный предрендеренный HTML; пользовательский текст нужно экранировать. */
export type KbdSsrSlots = { default?: string };

/**
 * Рендерит <lab-kbd> в declarative-shadow-DOM строку. Элемент зарегистрирован серверно
 * (side-effect импорт выше), поэтому @lit-labs/ssr рендерит его shadow root — styled
 * first paint без FOUC. Внедряется сырой строкой (v-html / {@html} / innerHTML / set:html).
 */
export function renderKbd(
  props: KbdSsrProps = {},
  slots: KbdSsrSlots = {},
): string {
  return renderToString(html`<lab-kbd
      size=${ifDefined(props.size)}
      .keys=${props.keys === undefined ? noChange : props.keys}
      aria-label=${ifDefined(props['aria-label'])}
      form=${ifDefined(props['form'])}
    >${unsafeHTML(slots.default ?? '')}</lab-kbd>`);
}
