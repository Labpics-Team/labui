/**
 * СГЕНЕРИРОВАНО @labpics/adapter-codegen — НЕ РЕДАКТИРОВАТЬ вручную.
 * Источник истины: packages/adapter-codegen/manifest.generated.json,
 * выведенный из исходников @labpics/ui-core (тэги lab-*, @property, события).
 * Регенерация: pnpm --filter @labpics/adapter-codegen generate.
 * Правки вносить в генератор/манифест, иначе перегенерация их сотрёт.
 */
import { type LabComponent, createLabComponent } from '../runtime/create-lab-component.js';
import '@labpics/ui-core/color-picker';
import type { LabColorPicker } from '@labpics/ui-core/color-picker';

/** Пропы <lab-color-picker>, взятые прямо из класса ядра (LabColorPicker). */
export type ColorPickerProps = Pick<LabColorPicker, 'value' | 'defaultValue' | 'format' | 'defaultFormat' | 'view' | 'defaultView' | 'label' | 'locale' | 'messages' | 'name' | 'disabled' | 'readonly' | 'required' | 'invalid' | 'dismissible'>;

/**
 * <ColorPicker> — тонкая Vue-обёртка над <lab-color-picker>.
 * События: onClose, onFormatChange, onValueChange, onViewChange.
 */
export const ColorPicker: LabComponent<ColorPickerProps, 'close' | 'format-change' | 'value-change' | 'view-change'> = createLabComponent<
  ColorPickerProps,
  'close' | 'format-change' | 'value-change' | 'view-change'
>('lab-color-picker', {
  specs: [
      { name: 'value', attr: 'value', kind: 'string' },
      { name: 'defaultValue', attr: 'default-value', kind: 'string' },
      { name: 'format', attr: 'format', kind: 'string' },
      { name: 'defaultFormat', attr: 'default-format', kind: 'string' },
      { name: 'view', attr: 'view', kind: 'string' },
      { name: 'defaultView', attr: 'default-view', kind: 'string' },
      { name: 'label', attr: 'label', kind: 'string' },
      { name: 'locale', attr: 'locale', kind: 'string' },
      { name: 'messages', attr: 'messages', kind: 'prop' },
      { name: 'name', attr: 'name', kind: 'string' },
      { name: 'disabled', attr: 'disabled', kind: 'boolean' },
      { name: 'readonly', attr: 'readonly', kind: 'boolean' },
      { name: 'required', attr: 'required', kind: 'boolean' },
      { name: 'invalid', attr: 'invalid', kind: 'boolean' },
      { name: 'dismissible', attr: 'dismissible', kind: 'boolean' },
  ],
  events: ['close', 'format-change', 'value-change', 'view-change'],
});
