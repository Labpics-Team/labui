/**
 * СГЕНЕРИРОВАНО @labpics/adapter-codegen — НЕ РЕДАКТИРОВАТЬ вручную.
 * Источник истины: packages/adapter-codegen/manifest.generated.json,
 * выведенный из исходников @labpics/ui-core (тэги lab-*, @property, события).
 * Регенерация: pnpm --filter @labpics/adapter-codegen generate.
 * Правки вносить в генератор/манифест, иначе перегенерация их сотрёт.
 */
import { html, renderToString, ifDefined, noChange } from '@labpics/ui-core/ssr';
import '@labpics/ui-core/file-upload';
import type { LabFileUpload } from '@labpics/ui-core/file-upload';

/** SSR-пропы <lab-file-upload> (атрибуты/свойства), взяты из класса ядра (LabFileUpload). */
export type FileUploadSsrProps = Partial<Pick<LabFileUpload, 'value' | 'variant' | 'size' | 'defaultValue' | 'accept' | 'maxFiles' | 'minFileSize' | 'maxFileSize' | 'allowDrop' | 'label' | 'description' | 'locale' | 'name' | 'messages' | 'disabled' | 'readonly' | 'required' | 'invalid' | 'error'>> & { 'aria-label'?: string; 'form'?: string };
/** SSR-слоты <lab-file-upload> — доверенный предрендеренный HTML; пользовательский текст нужно экранировать. */
export type FileUploadSsrSlots = Record<never, never>;

/**
 * Рендерит <lab-file-upload> в declarative-shadow-DOM строку. Элемент зарегистрирован серверно
 * (side-effect импорт выше), поэтому @lit-labs/ssr рендерит его shadow root — styled
 * first paint без FOUC. Внедряется сырой строкой (v-html / {@html} / innerHTML / set:html).
 */
export function renderFileUpload(
  props: FileUploadSsrProps = {},
): string {
  return renderToString(html`<lab-file-upload
      .value=${props.value === undefined ? noChange : props.value}
      variant=${ifDefined(props.variant)}
      size=${ifDefined(props.size)}
      .defaultValue=${props.defaultValue === undefined ? noChange : props.defaultValue}
      accept=${ifDefined(props.accept)}
      max-files=${ifDefined(props.maxFiles)}
      min-file-size=${ifDefined(props.minFileSize)}
      max-file-size=${ifDefined(props.maxFileSize)}
      .allowDrop=${props.allowDrop === undefined ? noChange : props.allowDrop}
      label=${ifDefined(props.label)}
      description=${ifDefined(props.description)}
      locale=${ifDefined(props.locale)}
      name=${ifDefined(props.name)}
      .messages=${props.messages === undefined ? noChange : props.messages}
      .disabled=${props.disabled === undefined ? noChange : props.disabled}
      .readonly=${props.readonly === undefined ? noChange : props.readonly}
      .required=${props.required === undefined ? noChange : props.required}
      .invalid=${props.invalid === undefined ? noChange : props.invalid}
      error=${ifDefined(props.error)}
      aria-label=${ifDefined(props['aria-label'])}
      form=${ifDefined(props['form'])}
    ></lab-file-upload>`);
}
