/**
 * СГЕНЕРИРОВАНО @labpics/adapter-codegen — НЕ РЕДАКТИРОВАТЬ вручную.
 * Источник истины: packages/adapter-codegen/manifest.generated.json,
 * выведенный из исходников @labpics/ui-core (тэги lab-*, @property, события).
 * Регенерация: pnpm --filter @labpics/adapter-codegen generate.
 * Правки вносить в генератор/манифест, иначе перегенерация их сотрёт.
 */
import { html, renderToString, ifDefined, noChange, unsafeHTML } from '@labpics/ui-core/ssr';
import '@labpics/ui-core/tooltip';
import type { LabTooltip } from '@labpics/ui-core/tooltip';

/** SSR-пропы <lab-tooltip> (атрибуты/свойства), взяты из класса ядра (LabTooltip). */
export type TooltipSsrProps = Partial<Pick<LabTooltip, 'open' | 'defaultOpen' | 'placement' | 'size' | 'type' | 'tail' | 'content' | 'openDelay' | 'closeDelay' | 'disabled' | 'arrow'>> & { 'aria-label'?: string; 'form'?: string };
/** SSR-слоты <lab-tooltip> — доверенный предрендеренный HTML; пользовательский текст нужно экранировать. */
export type TooltipSsrSlots = { default?: string; content?: string; trigger?: string };

/**
 * Рендерит <lab-tooltip> в declarative-shadow-DOM строку. Элемент зарегистрирован серверно
 * (side-effect импорт выше), поэтому @lit-labs/ssr рендерит его shadow root — styled
 * first paint без FOUC. Внедряется сырой строкой (v-html / {@html} / innerHTML / set:html).
 */
export function renderTooltip(
  props: TooltipSsrProps = {},
  slots: TooltipSsrSlots = {},
): string {
  return renderToString(html`<lab-tooltip
      .open=${props.open === undefined ? noChange : props.open}
      .defaultOpen=${props.defaultOpen === undefined ? noChange : props.defaultOpen}
      placement=${ifDefined(props.placement)}
      size=${ifDefined(props.size)}
      type=${ifDefined(props.type)}
      tail=${ifDefined(props.tail)}
      content=${ifDefined(props.content)}
      open-delay=${ifDefined(props.openDelay)}
      close-delay=${ifDefined(props.closeDelay)}
      .disabled=${props.disabled === undefined ? noChange : props.disabled}
      .arrow=${props.arrow === undefined ? noChange : props.arrow}
      aria-label=${ifDefined(props['aria-label'])}
      form=${ifDefined(props['form'])}
    >${slots.content ? html`<span slot="content">${unsafeHTML(slots.content)}</span>` : ''}${slots.trigger ? html`<span slot="trigger">${unsafeHTML(slots.trigger)}</span>` : ''}${unsafeHTML(slots.default ?? '')}</lab-tooltip>`);
}
