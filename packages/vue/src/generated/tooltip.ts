/**
 * СГЕНЕРИРОВАНО @labpics/adapter-codegen — НЕ РЕДАКТИРОВАТЬ вручную.
 * Источник истины: packages/adapter-codegen/manifest.generated.json,
 * выведенный из исходников @labpics/ui-core (тэги lab-*, @property, события).
 * Регенерация: pnpm --filter @labpics/adapter-codegen generate.
 * Правки вносить в генератор/манифест, иначе перегенерация их сотрёт.
 */
import { type LabComponent, createLabComponent } from '../runtime/create-lab-component.js';
import '@labpics/ui-core/tooltip';
import type { LabTooltip } from '@labpics/ui-core/tooltip';

/** Пропы <lab-tooltip>, взятые прямо из класса ядра (LabTooltip). */
export type TooltipProps = Pick<LabTooltip, 'open' | 'defaultOpen' | 'placement' | 'size' | 'type' | 'tail' | 'content' | 'openDelay' | 'closeDelay' | 'disabled' | 'arrow'>;

/**
 * <Tooltip> — тонкая Vue-обёртка над <lab-tooltip>.
 * События: onOpenChange.
 */
export const Tooltip: LabComponent<TooltipProps, 'open-change'> = createLabComponent<
  TooltipProps,
  'open-change'
>('lab-tooltip', {
  specs: [
      { name: 'open', attr: 'open', kind: 'prop' },
      { name: 'defaultOpen', attr: 'default-open', kind: 'boolean' },
      { name: 'placement', attr: 'placement', kind: 'string' },
      { name: 'size', attr: 'size', kind: 'string' },
      { name: 'type', attr: 'type', kind: 'string' },
      { name: 'tail', attr: 'tail', kind: 'string' },
      { name: 'content', attr: 'content', kind: 'string' },
      { name: 'openDelay', attr: 'open-delay', kind: 'string' },
      { name: 'closeDelay', attr: 'close-delay', kind: 'string' },
      { name: 'disabled', attr: 'disabled', kind: 'boolean' },
      { name: 'arrow', attr: 'arrow', kind: 'boolean' },
  ],
  events: ['open-change'],
});
