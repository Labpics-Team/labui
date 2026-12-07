/**
 * СГЕНЕРИРОВАНО @labpics/adapter-codegen — НЕ РЕДАКТИРОВАТЬ вручную.
 * Источник истины: packages/adapter-codegen/manifest.generated.json,
 * выведенный из исходников @labpics/ui-core (тэги lab-*, @property, события).
 * Регенерация: pnpm --filter @labpics/adapter-codegen generate.
 * Правки вносить в генератор/манифест, иначе перегенерация их сотрёт.
 */
import { type LabComponent, createLabComponent } from '../runtime/create-lab-component.js';
import '@labpics/ui-core/menubar';
import type { LabMenubar } from '@labpics/ui-core/menubar';

/** Пропы <lab-menubar>, взятые прямо из класса ядра (LabMenubar). */
export type MenubarProps = Pick<LabMenubar, 'menus' | 'label' | 'disabled'>;

/**
 * <Menubar> — тонкая Vue-обёртка над <lab-menubar>.
 * События: onCheckedChange, onOpenChange, onSelect.
 */
export const Menubar: LabComponent<MenubarProps, 'checked-change' | 'open-change' | 'select'> = createLabComponent<
  MenubarProps,
  'checked-change' | 'open-change' | 'select'
>('lab-menubar', {
  specs: [
      { name: 'menus', attr: 'menus', kind: 'prop' },
      { name: 'label', attr: 'label', kind: 'string' },
      { name: 'disabled', attr: 'disabled', kind: 'boolean' },
  ],
  events: ['checked-change', 'open-change', 'select'],
});
