/**
 * СГЕНЕРИРОВАНО @labpics/adapter-codegen — НЕ РЕДАКТИРОВАТЬ вручную.
 * Источник истины: packages/adapter-codegen/manifest.generated.json,
 * выведенный из исходников @labpics/ui-core (тэги lab-*, @property, события).
 * Регенерация: pnpm --filter @labpics/adapter-codegen generate.
 * Правки вносить в генератор/манифест, иначе перегенерация их сотрёт.
 */
import { html, renderToString, ifDefined, noChange, unsafeHTML } from '@labpics/ui-core/ssr';
import '@labpics/ui-core/menubar';
import type { LabMenubar } from '@labpics/ui-core/menubar';

/** SSR-пропы <lab-menubar> (атрибуты/свойства), взяты из класса ядра (LabMenubar). */
export type MenubarSsrProps = Partial<Pick<LabMenubar, 'menus' | 'label' | 'disabled'>> & { 'aria-label'?: string; 'form'?: string };
/** SSR-слоты <lab-menubar> — доверенный предрендеренный HTML; пользовательский текст нужно экранировать. */
export type MenubarSsrSlots = { default?: string; dynamic?: Readonly<Record<string, string>> };

/**
 * Рендерит <lab-menubar> в declarative-shadow-DOM строку. Элемент зарегистрирован серверно
 * (side-effect импорт выше), поэтому @lit-labs/ssr рендерит его shadow root — styled
 * first paint без FOUC. Внедряется сырой строкой (v-html / {@html} / innerHTML / set:html).
 */
export function renderMenubar(
  props: MenubarSsrProps = {},
  slots: MenubarSsrSlots = {},
): string {
  return renderToString(html`<lab-menubar
      .menus=${props.menus === undefined ? noChange : props.menus}
      label=${ifDefined(props.label)}
      .disabled=${props.disabled === undefined ? noChange : props.disabled}
      aria-label=${ifDefined(props['aria-label'])}
      form=${ifDefined(props['form'])}
    >${Object.entries(slots.dynamic ?? {}).map(([name, content]) => html`<span slot=${name}>${unsafeHTML(content)}</span>`)}${unsafeHTML(slots.default ?? '')}</lab-menubar>`);
}
