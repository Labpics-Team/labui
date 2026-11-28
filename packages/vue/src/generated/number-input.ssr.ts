/**
 * СГЕНЕРИРОВАНО @labpics/adapter-codegen — НЕ РЕДАКТИРОВАТЬ вручную.
 * Источник истины: packages/adapter-codegen/manifest.generated.json,
 * выведенный из исходников @labpics/ui-core (тэги lab-*, @property, события).
 * Регенерация: pnpm --filter @labpics/adapter-codegen generate.
 * Правки вносить в генератор/манифест, иначе перегенерация их сотрёт.
 */
import { html, renderToString, ifDefined, noChange } from '@labpics/ui-core/ssr';
import '@labpics/ui-core/number-input';
import type { LabNumberInput } from '@labpics/ui-core/number-input';

/** SSR-пропы <lab-number-input> (атрибуты/свойства), взяты из класса ядра (LabNumberInput). */
export type NumberInputSsrProps = Partial<Pick<LabNumberInput, 'type' | 'size' | 'label' | 'labelHidden' | 'helper' | 'error' | 'value' | 'defaultValue' | 'placeholder' | 'min' | 'max' | 'step' | 'scrubber' | 'allowMouseWheel' | 'readonly' | 'disabled' | 'required' | 'invalid' | 'name'>> & { 'aria-label'?: string; 'form'?: string };
/** SSR-слоты <lab-number-input> — доверенный предрендеренный HTML; пользовательский текст нужно экранировать. */
export type NumberInputSsrSlots = Record<never, never>;

/**
 * Рендерит <lab-number-input> в declarative-shadow-DOM строку. Элемент зарегистрирован серверно
 * (side-effect импорт выше), поэтому @lit-labs/ssr рендерит его shadow root — styled
 * first paint без FOUC. Внедряется сырой строкой (v-html / {@html} / innerHTML / set:html).
 */
export function renderNumberInput(
  props: NumberInputSsrProps = {},
): string {
  return renderToString(html`<lab-number-input
      type=${ifDefined(props.type)}
      size=${ifDefined(props.size)}
      label=${ifDefined(props.label)}
      .labelHidden=${props.labelHidden === undefined ? noChange : props.labelHidden}
      helper=${ifDefined(props.helper)}
      error=${ifDefined(props.error)}
      .value=${props.value === undefined ? noChange : props.value}
      default-value=${ifDefined(props.defaultValue)}
      placeholder=${ifDefined(props.placeholder)}
      min=${ifDefined(props.min)}
      max=${ifDefined(props.max)}
      step=${ifDefined(props.step)}
      .scrubber=${props.scrubber === undefined ? noChange : props.scrubber}
      .allowMouseWheel=${props.allowMouseWheel === undefined ? noChange : props.allowMouseWheel}
      .readonly=${props.readonly === undefined ? noChange : props.readonly}
      .disabled=${props.disabled === undefined ? noChange : props.disabled}
      .required=${props.required === undefined ? noChange : props.required}
      .invalid=${props.invalid === undefined ? noChange : props.invalid}
      name=${ifDefined(props.name)}
      aria-label=${ifDefined(props['aria-label'])}
      form=${ifDefined(props['form'])}
    ></lab-number-input>`);
}
