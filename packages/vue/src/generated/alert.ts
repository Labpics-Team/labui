/**
 * СГЕНЕРИРОВАНО @labpics/adapter-codegen — НЕ РЕДАКТИРОВАТЬ вручную.
 * Источник истины: packages/adapter-codegen/manifest.generated.json,
 * выведенный из исходников @labpics/ui-core (тэги lab-*, @property, события).
 * Регенерация: pnpm --filter @labpics/adapter-codegen generate.
 * Правки вносить в генератор/манифест, иначе перегенерация их сотрёт.
 */
import { type LabComponent, createLabComponent } from '../runtime/create-lab-component.js';
import '@labpics/ui-core/alert';
import type { LabAlert } from '@labpics/ui-core/alert';

/** Пропы <lab-alert>, взятые прямо из класса ядра (LabAlert). */
export type AlertProps = Pick<LabAlert, 'heading' | 'description' | 'tone' | 'priority' | 'dismissible' | 'dismissLabel' | 'hideIcon' | 'stackCount' | 'open' | 'defaultOpen'>;

/**
 * <Alert> — тонкая Vue-обёртка над <lab-alert>.
 * События: onLabOpenChange.
 */
export const Alert: LabComponent<AlertProps, 'lab-open-change'> = createLabComponent<
  AlertProps,
  'lab-open-change'
>('lab-alert', {
  specs: [
      { name: 'heading', attr: 'heading', kind: 'string' },
      { name: 'description', attr: 'description', kind: 'string' },
      { name: 'tone', attr: 'tone', kind: 'string' },
      { name: 'priority', attr: 'priority', kind: 'string' },
      { name: 'dismissible', attr: 'dismissible', kind: 'boolean' },
      { name: 'dismissLabel', attr: 'dismiss-label', kind: 'string' },
      { name: 'hideIcon', attr: 'hide-icon', kind: 'boolean' },
      { name: 'stackCount', attr: 'stack-count', kind: 'string' },
      { name: 'open', attr: 'open', kind: 'boolean' },
      { name: 'defaultOpen', attr: 'default-open', kind: 'boolean' },
  ],
  events: ['lab-open-change'],
});
