/**
 * СГЕНЕРИРОВАНО @labpics/adapter-codegen — НЕ РЕДАКТИРОВАТЬ вручную.
 * Источник истины: packages/adapter-codegen/manifest.generated.json,
 * выведенный из исходников @labpics/ui-core (тэги lab-*, @property, события).
 * Регенерация: pnpm --filter @labpics/adapter-codegen generate.
 * Правки вносить в генератор/манифест, иначе перегенерация их сотрёт.
 */
import { type LabComponent, createLabComponent } from '../runtime/create-lab-component.js';
import '@labpics/ui-core/dock';
import type { LabDock } from '@labpics/ui-core/dock';

/** Пропы <lab-dock>, взятые прямо из класса ядра (LabDock). */
export type DockProps = Pick<LabDock, 'items' | 'label' | 'value' | 'disabled'>;

/**
 * <Dock> — тонкая Vue-обёртка над <lab-dock>.
 * События: onActivate.
 */
export const Dock: LabComponent<DockProps, 'activate'> = createLabComponent<
  DockProps,
  'activate'
>('lab-dock', {
  specs: [
      { name: 'items', attr: 'items', kind: 'prop' },
      { name: 'label', attr: 'label', kind: 'string' },
      { name: 'value', attr: 'value', kind: 'string' },
      { name: 'disabled', attr: 'disabled', kind: 'boolean' },
  ],
  events: ['activate'],
});
