/**
 * СГЕНЕРИРОВАНО @labpics/adapter-codegen — НЕ РЕДАКТИРОВАТЬ вручную.
 * Источник истины: packages/adapter-codegen/manifest.generated.json,
 * выведенный из исходников @labpics/ui-core (тэги lab-*, @property, события).
 * Регенерация: pnpm --filter @labpics/adapter-codegen generate.
 * Правки вносить в генератор/манифест, иначе перегенерация их сотрёт.
 */
import { type LabSolidComponent, createLabComponent } from '../runtime/create-lab-component.js';
import '@labpics/ui-core/timeline';
import type { LabTimeline } from '@labpics/ui-core/timeline';

/** Пропы <lab-timeline>, взятые прямо из класса ядра (LabTimeline). */
export type TimelineProps = Pick<LabTimeline, 'items' | 'orientation' | 'label'>;

/** <Timeline> — тонкая Solid-обёртка над <lab-timeline>. */
export const Timeline: LabSolidComponent<TimelineProps, never> = createLabComponent<
  TimelineProps,
  never
>('lab-timeline', {
  specs: [
    { name: 'items', attr: 'items', kind: 'prop' },
    { name: 'orientation', attr: 'orientation', kind: 'string' },
    { name: 'label', attr: 'label', kind: 'string' },
  ],
  events: [],
});
