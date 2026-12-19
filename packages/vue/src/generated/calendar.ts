/**
 * СГЕНЕРИРОВАНО @labpics/adapter-codegen — НЕ РЕДАКТИРОВАТЬ вручную.
 * Источник истины: packages/adapter-codegen/manifest.generated.json,
 * выведенный из исходников @labpics/ui-core (тэги lab-*, @property, события).
 * Регенерация: pnpm --filter @labpics/adapter-codegen generate.
 * Правки вносить в генератор/манифест, иначе перегенерация их сотрёт.
 */
import { type LabComponent, createLabComponent } from '../runtime/create-lab-component.js';
import '@labpics/ui-core/calendar';
import type { LabCalendar } from '@labpics/ui-core/calendar';

/** Пропы <lab-calendar>, взятые прямо из класса ядра (LabCalendar). */
export type CalendarProps = Pick<LabCalendar, 'size' | 'value' | 'defaultValue' | 'selectionMode' | 'defaultFocusedValue' | 'min' | 'max' | 'unavailableDates' | 'indicators' | 'locale' | 'startOfWeek' | 'messages' | 'label' | 'name' | 'disabled' | 'readonly' | 'required' | 'invalid'>;

/**
 * <Calendar> — тонкая Vue-обёртка над <lab-calendar>.
 * События: onFocusChange, onOpenChange, onValueChange.
 */
export const Calendar: LabComponent<CalendarProps, 'focus-change' | 'open-change' | 'value-change'> = createLabComponent<
  CalendarProps,
  'focus-change' | 'open-change' | 'value-change'
>('lab-calendar', {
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
  ],
  events: ['focus-change', 'open-change', 'value-change'],
});
