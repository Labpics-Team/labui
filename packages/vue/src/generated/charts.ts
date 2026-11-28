/**
 * СГЕНЕРИРОВАНО @labpics/adapter-codegen — НЕ РЕДАКТИРОВАТЬ вручную.
 * Источник истины: packages/adapter-codegen/manifest.generated.json,
 * выведенный из исходников @labpics/ui-core (тэги lab-*, @property, события).
 * Регенерация: pnpm --filter @labpics/adapter-codegen generate.
 * Правки вносить в генератор/манифест, иначе перегенерация их сотрёт.
 */
import { type LabComponent, createLabComponent } from '../runtime/create-lab-component.js';
import '@labpics/ui-core/charts';
import type { LabCharts } from '@labpics/ui-core/charts';

/** Пропы <lab-charts>, взятые прямо из класса ядра (LabCharts). */
export type ChartsProps = Pick<LabCharts, 'data' | 'label' | 'description' | 'locale' | 'centerLabel' | 'centerValue' | 'showLegend'>;

/**
 * <Charts> — тонкая Vue-обёртка над <lab-charts>.
 */
export const Charts: LabComponent<ChartsProps, never> = createLabComponent<
  ChartsProps,
  never
>('lab-charts', {
  specs: [
      { name: 'data', attr: 'data', kind: 'prop' },
      { name: 'label', attr: 'label', kind: 'string' },
      { name: 'description', attr: 'description', kind: 'string' },
      { name: 'locale', attr: 'locale', kind: 'string' },
      { name: 'centerLabel', attr: 'center-label', kind: 'string' },
      { name: 'centerValue', attr: 'center-value', kind: 'string' },
      { name: 'showLegend', attr: 'show-legend', kind: 'boolean' },
  ],
  events: [],
});
