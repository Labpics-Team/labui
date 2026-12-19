/**
 * СГЕНЕРИРОВАНО @labpics/adapter-codegen — НЕ РЕДАКТИРОВАТЬ вручную.
 * Источник истины: packages/adapter-codegen/manifest.generated.json,
 * выведенный из исходников @labpics/ui-core (тэги lab-*, @property, события).
 * Регенерация: pnpm --filter @labpics/adapter-codegen generate.
 * Правки вносить в генератор/манифест, иначе перегенерация их сотрёт.
 */
import { html, renderToString, ifDefined, noChange, unsafeHTML } from '@labpics/ui-core/ssr';
import '@labpics/ui-core/data-table';
import type { LabDataTable } from '@labpics/ui-core/data-table';

/** SSR-пропы <lab-data-table> (атрибуты/свойства), взяты из класса ядра (LabDataTable). */
export type DataTableSsrProps = Partial<Pick<LabDataTable, 'columns' | 'rows' | 'caption' | 'size' | 'striped' | 'separated' | 'selectable' | 'stickyHeader' | 'busy' | 'selectedKeys' | 'defaultSelectedKeys' | 'sort' | 'translations' | 'renderCell'>> & { 'aria-label'?: string; 'form'?: string };
/** SSR-слоты <lab-data-table> — доверенный предрендеренный HTML; пользовательский текст нужно экранировать. */
export type DataTableSsrSlots = { default?: string; bottom?: string; empty?: string; top?: string; dynamic?: Readonly<Record<string, string>> };

/**
 * Рендерит <lab-data-table> в declarative-shadow-DOM строку. Элемент зарегистрирован серверно
 * (side-effect импорт выше), поэтому @lit-labs/ssr рендерит его shadow root — styled
 * first paint без FOUC. Внедряется сырой строкой (v-html / {@html} / innerHTML / set:html).
 */
export function renderDataTable(
  props: DataTableSsrProps = {},
  slots: DataTableSsrSlots = {},
): string {
  return renderToString(html`<lab-data-table
      .columns=${props.columns === undefined ? noChange : props.columns}
      .rows=${props.rows === undefined ? noChange : props.rows}
      caption=${ifDefined(props.caption)}
      size=${ifDefined(props.size)}
      .striped=${props.striped === undefined ? noChange : props.striped}
      .separated=${props.separated === undefined ? noChange : props.separated}
      .selectable=${props.selectable === undefined ? noChange : props.selectable}
      .stickyHeader=${props.stickyHeader === undefined ? noChange : props.stickyHeader}
      .busy=${props.busy === undefined ? noChange : props.busy}
      .selectedKeys=${props.selectedKeys === undefined ? noChange : props.selectedKeys}
      .defaultSelectedKeys=${props.defaultSelectedKeys === undefined ? noChange : props.defaultSelectedKeys}
      .sort=${props.sort === undefined ? noChange : props.sort}
      .translations=${props.translations === undefined ? noChange : props.translations}
      .renderCell=${props.renderCell === undefined ? noChange : props.renderCell}
      aria-label=${ifDefined(props['aria-label'])}
      form=${ifDefined(props['form'])}
    >${slots.bottom ? html`<span slot="bottom">${unsafeHTML(slots.bottom)}</span>` : ''}${slots.empty ? html`<span slot="empty">${unsafeHTML(slots.empty)}</span>` : ''}${slots.top ? html`<span slot="top">${unsafeHTML(slots.top)}</span>` : ''}${Object.entries(slots.dynamic ?? {}).map(([name, content]) => html`<span slot=${name}>${unsafeHTML(content)}</span>`)}${unsafeHTML(slots.default ?? '')}</lab-data-table>`);
}
