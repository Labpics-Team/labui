/**
 * СГЕНЕРИРОВАНО @labpics/adapter-codegen — НЕ РЕДАКТИРОВАТЬ вручную.
 * Источник истины: packages/adapter-codegen/manifest.generated.json,
 * выведенный из исходников @labpics/ui-core (тэги lab-*, @property, события).
 * Регенерация: pnpm --filter @labpics/adapter-codegen generate.
 * Правки вносить в генератор/манифест, иначе перегенерация их сотрёт.
 */
import { html, renderToString, ifDefined, noChange, unsafeHTML } from '@labpics/ui-core/ssr';
import '@labpics/ui-core/alert';
import type { LabAlert } from '@labpics/ui-core/alert';

/** SSR-пропы <lab-alert> (атрибуты/свойства), взяты из класса ядра (LabAlert). */
export type AlertSsrProps = Partial<Pick<LabAlert, 'heading' | 'description' | 'tone' | 'priority' | 'dismissible' | 'dismissLabel' | 'hideIcon' | 'stackCount' | 'open' | 'defaultOpen'>> & { 'aria-label'?: string; 'form'?: string };
/** SSR-слоты <lab-alert> — доверенный предрендеренный HTML; пользовательский текст нужно экранировать. */
export type AlertSsrSlots = { default?: string; icon?: string };

/**
 * Рендерит <lab-alert> в declarative-shadow-DOM строку. Элемент зарегистрирован серверно
 * (side-effect импорт выше), поэтому @lit-labs/ssr рендерит его shadow root — styled
 * first paint без FOUC. Внедряется сырой строкой (v-html / {@html} / innerHTML / set:html).
 */
export function renderAlert(
  props: AlertSsrProps = {},
  slots: AlertSsrSlots = {},
): string {
  return renderToString(html`<lab-alert
      heading=${ifDefined(props.heading)}
      description=${ifDefined(props.description)}
      tone=${ifDefined(props.tone)}
      priority=${ifDefined(props.priority)}
      .dismissible=${props.dismissible === undefined ? noChange : props.dismissible}
      dismiss-label=${ifDefined(props.dismissLabel)}
      .hideIcon=${props.hideIcon === undefined ? noChange : props.hideIcon}
      stack-count=${ifDefined(props.stackCount)}
      .open=${props.open === undefined ? noChange : props.open}
      .defaultOpen=${props.defaultOpen === undefined ? noChange : props.defaultOpen}
      aria-label=${ifDefined(props['aria-label'])}
      form=${ifDefined(props['form'])}
    >${slots.icon ? html`<span slot="icon">${unsafeHTML(slots.icon)}</span>` : ''}${unsafeHTML(slots.default ?? '')}</lab-alert>`);
}
