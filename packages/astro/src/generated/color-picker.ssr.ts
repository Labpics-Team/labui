/**
 * СГЕНЕРИРОВАНО @labpics/adapter-codegen — НЕ РЕДАКТИРОВАТЬ вручную.
 * Источник истины: packages/adapter-codegen/manifest.generated.json,
 * выведенный из исходников @labpics/ui-core (тэги lab-*, @property, события).
 * Регенерация: pnpm --filter @labpics/adapter-codegen generate.
 * Правки вносить в генератор/манифест, иначе перегенерация их сотрёт.
 */
import { html, renderToString, ifDefined, noChange } from '@labpics/ui-core/ssr';
import '@labpics/ui-core/color-picker';
import type { LabColorPicker } from '@labpics/ui-core/color-picker';

/** SSR-пропы <lab-color-picker> (атрибуты/свойства), взяты из класса ядра (LabColorPicker). */
export type ColorPickerSsrProps = Partial<Pick<LabColorPicker, 'value' | 'defaultValue' | 'format' | 'defaultFormat' | 'view' | 'defaultView' | 'label' | 'locale' | 'messages' | 'name' | 'disabled' | 'readonly' | 'required' | 'invalid' | 'dismissible'>> & { 'aria-label'?: string; 'form'?: string };
/** SSR-слоты <lab-color-picker> — доверенный предрендеренный HTML; пользовательский текст нужно экранировать. */
export type ColorPickerSsrSlots = Record<never, never>;

/**
 * Рендерит <lab-color-picker> в declarative-shadow-DOM строку. Элемент зарегистрирован серверно
 * (side-effect импорт выше), поэтому @lit-labs/ssr рендерит его shadow root — styled
 * first paint без FOUC. Внедряется сырой строкой (v-html / {@html} / innerHTML / set:html).
 */
export function renderColorPicker(
  props: ColorPickerSsrProps = {},
): string {
  return renderToString(html`<lab-color-picker
      value=${ifDefined(props.value)}
      default-value=${ifDefined(props.defaultValue)}
      format=${ifDefined(props.format)}
      default-format=${ifDefined(props.defaultFormat)}
      view=${ifDefined(props.view)}
      default-view=${ifDefined(props.defaultView)}
      label=${ifDefined(props.label)}
      locale=${ifDefined(props.locale)}
      .messages=${props.messages === undefined ? noChange : props.messages}
      name=${ifDefined(props.name)}
      .disabled=${props.disabled === undefined ? noChange : props.disabled}
      .readonly=${props.readonly === undefined ? noChange : props.readonly}
      .required=${props.required === undefined ? noChange : props.required}
      .invalid=${props.invalid === undefined ? noChange : props.invalid}
      .dismissible=${props.dismissible === undefined ? noChange : props.dismissible}
      aria-label=${ifDefined(props['aria-label'])}
      form=${ifDefined(props['form'])}
    ></lab-color-picker>`);
}
