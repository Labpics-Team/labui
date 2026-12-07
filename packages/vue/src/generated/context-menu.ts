/**
 * СГЕНЕРИРОВАНО @labpics/adapter-codegen — НЕ РЕДАКТИРОВАТЬ вручную.
 * Источник истины: packages/adapter-codegen/manifest.generated.json,
 * выведенный из исходников @labpics/ui-core (тэги lab-*, @property, события).
 * Регенерация: pnpm --filter @labpics/adapter-codegen generate.
 * Правки вносить в генератор/манифест, иначе перегенерация их сотрёт.
 */
import { type LabComponent, createLabComponent } from '../runtime/create-lab-component.js';
import '@labpics/ui-core/context-menu';
import type { LabContextMenu } from '@labpics/ui-core/context-menu';

/** Пропы <lab-context-menu>, взятые прямо из класса ядра (LabContextMenu). */
export type ContextMenuProps = Pick<LabContextMenu, 'items' | 'label' | 'size' | 'placement' | 'disabled' | 'open' | 'defaultOpen'>;

/**
 * <ContextMenu> — тонкая Vue-обёртка над <lab-context-menu>.
 * События: onCheckedChange, onOpenChange, onSelect.
 */
export const ContextMenu: LabComponent<ContextMenuProps, 'checked-change' | 'open-change' | 'select'> = createLabComponent<
  ContextMenuProps,
  'checked-change' | 'open-change' | 'select'
>('lab-context-menu', {
  specs: [
      { name: 'items', attr: 'items', kind: 'prop' },
      { name: 'label', attr: 'label', kind: 'string' },
      { name: 'size', attr: 'size', kind: 'string' },
      { name: 'placement', attr: 'placement', kind: 'string' },
      { name: 'disabled', attr: 'disabled', kind: 'boolean' },
      { name: 'open', attr: 'open', kind: 'prop' },
      { name: 'defaultOpen', attr: 'default-open', kind: 'boolean' },
  ],
  events: ['checked-change', 'open-change', 'select'],
});
