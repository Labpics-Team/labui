/**
 * СГЕНЕРИРОВАНО @labpics/adapter-codegen — НЕ РЕДАКТИРОВАТЬ вручную.
 * Источник истины: packages/adapter-codegen/manifest.generated.json,
 * выведенный из исходников @labpics/ui-core (тэги lab-*, @property, события).
 * Регенерация: pnpm --filter @labpics/adapter-codegen generate.
 * Правки вносить в генератор/манифест, иначе перегенерация их сотрёт.
 */
import { html, renderToString, ifDefined, noChange } from '@labpics/ui-core/ssr';
import '@labpics/ui-core/calendar';
import type { LabCalendar } from '@labpics/ui-core/calendar';

/** SSR-пропы <lab-calendar> (атрибуты/свойства), взяты из класса ядра (LabCalendar). */
export type CalendarSsrProps = Partial<Pick<LabCalendar, 'size' | 'value' | 'defaultValue' | 'selectionMode' | 'defaultFocusedValue' | 'min' | 'max' | 'unavailableDates' | 'indicators' | 'locale' | 'startOfWeek' | 'messages' | 'label' | 'name' | 'disabled' | 'readonly' | 'required' | 'invalid'>> & { 'aria-label'?: string; 'form'?: string };
/** SSR-слоты <lab-calendar> — доверенный предрендеренный HTML; пользовательский текст нужно экранировать. */
export type CalendarSsrSlots = Record<never, never>;

/**
 * Рендерит <lab-calendar> в declarative-shadow-DOM строку. Элемент зарегистрирован серверно
 * (side-effect импорт выше), поэтому @lit-labs/ssr рендерит его shadow root — styled
 * first paint без FOUC. Внедряется сырой строкой (v-html / {@html} / innerHTML / set:html).
 */
export function renderCalendar(
  props: CalendarSsrProps = {},
): string {
  return renderToString(html`<lab-calendar
      size=${ifDefined(props.size)}
      .value=${props.value === undefined ? noChange : props.value}
      .defaultValue=${props.defaultValue === undefined ? noChange : props.defaultValue}
      selection-mode=${ifDefined(props.selectionMode)}
      default-focused-value=${ifDefined(props.defaultFocusedValue)}
      min=${ifDefined(props.min)}
      max=${ifDefined(props.max)}
      .unavailableDates=${props.unavailableDates === undefined ? noChange : props.unavailableDates}
      .indicators=${props.indicators === undefined ? noChange : props.indicators}
      locale=${ifDefined(props.locale)}
      start-of-week=${ifDefined(props.startOfWeek)}
      .messages=${props.messages === undefined ? noChange : props.messages}
      label=${ifDefined(props.label)}
      name=${ifDefined(props.name)}
      .disabled=${props.disabled === undefined ? noChange : props.disabled}
      .readonly=${props.readonly === undefined ? noChange : props.readonly}
      .required=${props.required === undefined ? noChange : props.required}
      .invalid=${props.invalid === undefined ? noChange : props.invalid}
      aria-label=${ifDefined(props['aria-label'])}
      form=${ifDefined(props['form'])}
    ></lab-calendar>`);
}
