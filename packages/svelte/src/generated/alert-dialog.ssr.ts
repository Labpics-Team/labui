/**
 * СГЕНЕРИРОВАНО @labpics/adapter-codegen — НЕ РЕДАКТИРОВАТЬ вручную.
 * Источник истины: packages/adapter-codegen/manifest.generated.json,
 * выведенный из исходников @labpics/ui-core (тэги lab-*, @property, события).
 * Регенерация: pnpm --filter @labpics/adapter-codegen generate.
 * Правки вносить в генератор/манифест, иначе перегенерация их сотрёт.
 */
import { html, renderToString, ifDefined, noChange, unsafeHTML } from '@labpics/ui-core/ssr';
import '@labpics/ui-core/alert-dialog';
import type { LabAlertDialog } from '@labpics/ui-core/alert-dialog';

/** SSR-пропы <lab-alert-dialog> (атрибуты/свойства), взяты из класса ядра (LabAlertDialog). */
export type AlertDialogSsrProps = Partial<Pick<LabAlertDialog, 'size' | 'modal' | 'closable' | 'heading' | 'description' | 'open' | 'defaultOpen' | 'confirmLabel' | 'cancelLabel' | 'danger' | 'busy'>> & { 'aria-label'?: string; 'form'?: string };
/** SSR-слоты <lab-alert-dialog> — доверенный предрендеренный HTML; пользовательский текст нужно экранировать. */
export type AlertDialogSsrSlots = { default?: string; content?: string; trigger?: string };

/**
 * Рендерит <lab-alert-dialog> в declarative-shadow-DOM строку. Элемент зарегистрирован серверно
 * (side-effect импорт выше), поэтому @lit-labs/ssr рендерит его shadow root — styled
 * first paint без FOUC. Внедряется сырой строкой (v-html / {@html} / innerHTML / set:html).
 */
export function renderAlertDialog(
  props: AlertDialogSsrProps = {},
  slots: AlertDialogSsrSlots = {},
): string {
  return renderToString(html`<lab-alert-dialog
      size=${ifDefined(props.size)}
      .modal=${props.modal === undefined ? noChange : props.modal}
      .closable=${props.closable === undefined ? noChange : props.closable}
      heading=${ifDefined(props.heading)}
      description=${ifDefined(props.description)}
      .open=${props.open === undefined ? noChange : props.open}
      .defaultOpen=${props.defaultOpen === undefined ? noChange : props.defaultOpen}
      confirm-label=${ifDefined(props.confirmLabel)}
      cancel-label=${ifDefined(props.cancelLabel)}
      .danger=${props.danger === undefined ? noChange : props.danger}
      .busy=${props.busy === undefined ? noChange : props.busy}
      aria-label=${ifDefined(props['aria-label'])}
      form=${ifDefined(props['form'])}
    >${slots.content ? html`<span slot="content">${unsafeHTML(slots.content)}</span>` : ''}${slots.trigger ? html`<span slot="trigger">${unsafeHTML(slots.trigger)}</span>` : ''}${unsafeHTML(slots.default ?? '')}</lab-alert-dialog>`);
}
