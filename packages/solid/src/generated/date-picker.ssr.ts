/**
 * СГЕНЕРИРОВАНО @labpics/adapter-codegen — НЕ РЕДАКТИРОВАТЬ вручную.
 * Источник истины: packages/adapter-codegen/manifest.generated.json,
 * выведенный из исходников @labpics/ui-core (тэги lab-*, @property, события).
 * Регенерация: pnpm --filter @labpics/adapter-codegen generate.
 * Правки вносить в генератор/манифест, иначе перегенерация их сотрёт.
 */
import { html, renderToString, ifDefined, noChange } from '@labpics/ui-core/ssr';
import '@labpics/ui-core/date-picker';
import type { LabDatePicker } from '@labpics/ui-core/date-picker';

/** SSR-пропы <lab-date-picker> (атрибуты/свойства), взяты из класса ядра (LabDatePicker). */
export type DatePickerSsrProps = Partial<Pick<LabDatePicker, 'size' | 'value' | 'defaultValue' | 'selectionMode' | 'defaultFocusedValue' | 'min' | 'max' | 'unavailableDates' | 'indicators' | 'locale' | 'startOfWeek' | 'messages' | 'label' | 'name' | 'disabled' | 'readonly' | 'required' | 'invalid' | 'open' | 'defaultOpen' | 'placeholder' | 'helper' | 'error'>> & { 'aria-label'?: string; 'form'?: string };
/** SSR-слоты <lab-date-picker> — доверенный предрендеренный HTML; пользовательский текст нужно экранировать. */
export type DatePickerSsrSlots = Record<never, never>;

/**
 * Рендерит <lab-date-picker> в declarative-shadow-DOM строку. Элемент зарегистрирован серверно
 * (side-effect импорт выше), поэтому @lit-labs/ssr рендерит его shadow root — styled
 * first paint без FOUC. Внедряется сырой строкой (v-html / {@html} / innerHTML / set:html).
 */
export function renderDatePicker(
  props: DatePickerSsrProps = {},
): string {
  return renderToString(html`<lab-date-picker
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
      .open=${props.open === undefined ? noChange : props.open}
      .defaultOpen=${props.defaultOpen === undefined ? noChange : props.defaultOpen}
      placeholder=${ifDefined(props.placeholder)}
      helper=${ifDefined(props.helper)}
      error=${ifDefined(props.error)}
      aria-label=${ifDefined(props['aria-label'])}
      form=${ifDefined(props['form'])}
    ></lab-date-picker>`);
}
