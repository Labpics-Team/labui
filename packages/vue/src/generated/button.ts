/**
 * СГЕНЕРИРОВАНО @labpics/adapter-codegen — НЕ РЕДАКТИРОВАТЬ вручную.
 * Источник истины: packages/adapter-codegen/manifest.generated.json,
 * выведенный из исходников @labpics/ui-core (тэги lab-*, @property, события).
 * Регенерация: pnpm --filter @labpics/adapter-codegen generate.
 * Правки вносить в генератор/манифест, иначе перегенерация их сотрёт.
 */
import { type LabComponent, createLabComponent } from '../runtime/create-lab-component.js';
import '@labpics/ui-core/button';
import type { LabButton } from '@labpics/ui-core/button';

/** Пропы <lab-button>, взятые прямо из класса ядра (LabButton). */
export type ButtonProps = Pick<LabButton, 'type' | 'kind' | 'size' | 'icon' | 'loading' | 'disabled' | 'htmlType' | 'name' | 'value' | 'formAction' | 'formMethod' | 'formEnctype' | 'formTarget' | 'formNoValidate'>;

/**
 * <Button> — тонкая Vue-обёртка над <lab-button>.
 */
export const Button: LabComponent<ButtonProps, never> = createLabComponent<
  ButtonProps,
  never
>('lab-button', {
  specs: [
      { name: 'type', attr: 'type', kind: 'string' },
      { name: 'kind', attr: 'kind', kind: 'string' },
      { name: 'size', attr: 'size', kind: 'string' },
      { name: 'icon', attr: 'icon', kind: 'boolean' },
      { name: 'loading', attr: 'loading', kind: 'boolean' },
      { name: 'disabled', attr: 'disabled', kind: 'boolean' },
      { name: 'htmlType', attr: 'html-type', kind: 'string' },
      { name: 'name', attr: 'name', kind: 'string' },
      { name: 'value', attr: 'value', kind: 'string' },
      { name: 'formAction', attr: 'formaction', kind: 'string' },
      { name: 'formMethod', attr: 'formmethod', kind: 'string' },
      { name: 'formEnctype', attr: 'formenctype', kind: 'string' },
      { name: 'formTarget', attr: 'formtarget', kind: 'string' },
      { name: 'formNoValidate', attr: 'formnovalidate', kind: 'boolean' },
  ],
  events: [],
  slotWrappers: {"icon":"lab-button-icon","icon-end":"lab-button-icon"},
});
