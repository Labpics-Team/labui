/**
 * СГЕНЕРИРОВАНО @labpics/adapter-codegen — НЕ РЕДАКТИРОВАТЬ вручную.
 * Источник истины: packages/adapter-codegen/manifest.generated.json,
 * выведенный из исходников @labpics/ui-core (тэги lab-*, @property, события).
 * Регенерация: pnpm --filter @labpics/adapter-codegen generate.
 * Правки вносить в генератор/манифест, иначе перегенерация их сотрёт.
 */
import { type LabComponent, createLabComponent } from '../runtime/create-lab-component.js';
import '@labpics/ui-core/drag-button';
import type { LabDragButton } from '@labpics/ui-core/drag-button';

/** Пропы <lab-drag-button>, взятые прямо из класса ядра (LabDragButton). */
export type DragButtonProps = Pick<LabDragButton, 'state' | 'disabled' | 'label' | 'confirmLabel' | 'successLabel' | 'errorLabel' | 'loadingLabel'>;

/**
 * <DragButton> — тонкая Vue-обёртка над <lab-drag-button>.
 * События: onConfirm.
 */
export const DragButton: LabComponent<DragButtonProps, 'confirm'> = createLabComponent<
  DragButtonProps,
  'confirm'
>('lab-drag-button', {
  specs: [
      { name: 'state', attr: 'state', kind: 'string' },
      { name: 'disabled', attr: 'disabled', kind: 'boolean' },
      { name: 'label', attr: 'label', kind: 'string' },
      { name: 'confirmLabel', attr: 'confirm-label', kind: 'string' },
      { name: 'successLabel', attr: 'success-label', kind: 'string' },
      { name: 'errorLabel', attr: 'error-label', kind: 'string' },
      { name: 'loadingLabel', attr: 'loading-label', kind: 'string' },
  ],
  events: ['confirm'],
});
