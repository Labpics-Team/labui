/**
 * СГЕНЕРИРОВАНО @labpics/adapter-codegen — НЕ РЕДАКТИРОВАТЬ вручную.
 * Источник истины: packages/adapter-codegen/manifest.generated.json,
 * выведенный из исходников @labpics/ui-core (тэги lab-*, @property, события).
 * Регенерация: pnpm --filter @labpics/adapter-codegen generate.
 * Правки вносить в генератор/манифест, иначе перегенерация их сотрёт.
 */
import { type LabComponent, createLabComponent } from '../runtime/create-lab-component.js';
import '@labpics/ui-core/date-picker';
import type { LabDatePicker } from '@labpics/ui-core/date-picker';

/** Пропы <lab-date-picker>, взятые прямо из класса ядра (LabDatePicker). */
export type DatePickerProps = Pick<LabDatePicker, 'size' | 'value' | 'defaultValue' | 'selectionMode' | 'defaultFocusedValue' | 'min' | 'max' | 'unavailableDates' | 'indicators' | 'locale' | 'startOfWeek' | 'messages' | 'label' | 'name' | 'disabled' | 'readonly' | 'required' | 'invalid' | 'open' | 'defaultOpen' | 'placeholder' | 'helper' | 'error'>;

/**
 * <DatePicker> — тонкая Vue-обёртка над <lab-date-picker>.
 * События: onFocusChange, onOpenChange, onValueChange.
 */
export const DatePicker: LabComponent<DatePickerProps, 'focus-change' | 'open-change' | 'value-change'> = createLabComponent<
  DatePickerProps,
  'focus-change' | 'open-change' | 'value-change'
>('lab-date-picker', {
  specs: [
      { name: 'size', attr: 'size', kind: 'string' },
      { name: 'value', attr: 'value', kind: 'prop' },
      { name: 'defaultValue', attr: 'default-value', kind: 'prop' },
      { name: 'selectionMode', attr: 'selection-mode', kind: 'string' },
      { name: 'defaultFocusedValue', attr: 'default-focused-value', kind: 'string' },
      { name: 'min', attr: 'min', kind: 'string' },
      { name: 'max', attr: 'max', kind: 'string' },
      { name: 'unavailableDates', attr: 'unavailable-dates', kind: 'prop' },
      { name: 'indicators', attr: 'indicators', kind: 'prop' },
      { name: 'locale', attr: 'locale', kind: 'string' },
      { name: 'startOfWeek', attr: 'start-of-week', kind: 'string' },
      { name: 'messages', attr: 'messages', kind: 'prop' },
      { name: 'label', attr: 'label', kind: 'string' },
      { name: 'name', attr: 'name', kind: 'string' },
      { name: 'disabled', attr: 'disabled', kind: 'boolean' },
      { name: 'readonly', attr: 'readonly', kind: 'boolean' },
      { name: 'required', attr: 'required', kind: 'boolean' },
      { name: 'invalid', attr: 'invalid', kind: 'boolean' },
      { name: 'open', attr: 'open', kind: 'prop' },
      { name: 'defaultOpen', attr: 'default-open', kind: 'boolean' },
      { name: 'placeholder', attr: 'placeholder', kind: 'string' },
      { name: 'helper', attr: 'helper', kind: 'string' },
      { name: 'error', attr: 'error', kind: 'string' },
  ],
  events: ['focus-change', 'open-change', 'value-change'],
});
