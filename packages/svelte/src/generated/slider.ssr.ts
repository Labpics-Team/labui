/**
 * СГЕНЕРИРОВАНО @labpics/adapter-codegen — НЕ РЕДАКТИРОВАТЬ вручную.
 * Источник истины: packages/adapter-codegen/manifest.generated.json,
 * выведенный из исходников @labpics/ui-core (тэги lab-*, @property, события).
 * Регенерация: pnpm --filter @labpics/adapter-codegen generate.
 * Правки вносить в генератор/манифест, иначе перегенерация их сотрёт.
 */
import { html, renderToString, ifDefined, noChange } from '@labpics/ui-core/ssr';
import '@labpics/ui-core/slider';
import type { LabSlider } from '@labpics/ui-core/slider';

/** SSR-пропы <lab-slider> (атрибуты/свойства), взяты из класса ядра (LabSlider). */
export type SliderSsrProps = Partial<Pick<LabSlider, 'size' | 'variant' | 'dir' | 'orientation' | 'label' | 'labelHidden' | 'helper' | 'error' | 'value' | 'defaultValue' | 'min' | 'max' | 'step' | 'marks' | 'showValue' | 'readonly' | 'disabled' | 'invalid' | 'name'>> & { 'aria-label'?: string; 'form'?: string };
/** SSR-слоты <lab-slider> — доверенный предрендеренный HTML; пользовательский текст нужно экранировать. */
export type SliderSsrSlots = Record<never, never>;

/**
 * Рендерит <lab-slider> в declarative-shadow-DOM строку. Элемент зарегистрирован серверно
 * (side-effect импорт выше), поэтому @lit-labs/ssr рендерит его shadow root — styled
 * first paint без FOUC. Внедряется сырой строкой (v-html / {@html} / innerHTML / set:html).
 */
export function renderSlider(
  props: SliderSsrProps = {},
): string {
  return renderToString(html`<lab-slider
      size=${ifDefined(props.size)}
      variant=${ifDefined(props.variant)}
      dir=${ifDefined(props.dir)}
      orientation=${ifDefined(props.orientation)}
      label=${ifDefined(props.label)}
      .labelHidden=${props.labelHidden === undefined ? noChange : props.labelHidden}
      helper=${ifDefined(props.helper)}
      error=${ifDefined(props.error)}
      .value=${props.value === undefined ? noChange : props.value}
      .defaultValue=${props.defaultValue === undefined ? noChange : props.defaultValue}
      min=${ifDefined(props.min)}
      max=${ifDefined(props.max)}
      step=${ifDefined(props.step)}
      .marks=${props.marks === undefined ? noChange : props.marks}
      .showValue=${props.showValue === undefined ? noChange : props.showValue}
      .readonly=${props.readonly === undefined ? noChange : props.readonly}
      .disabled=${props.disabled === undefined ? noChange : props.disabled}
      .invalid=${props.invalid === undefined ? noChange : props.invalid}
      name=${ifDefined(props.name)}
      aria-label=${ifDefined(props['aria-label'])}
      form=${ifDefined(props['form'])}
    ></lab-slider>`);
}
