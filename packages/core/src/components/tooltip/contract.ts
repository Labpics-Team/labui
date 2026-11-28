import { tooltipProfile } from '@labpics/ui-tokens';
export type LabTooltipType = 'neutral' | 'inverted' | 'accent';
export type LabTooltipTail = 'chevron' | 'bubble';
export const tooltipArrowTipStyle = {
  height: `${(tooltipProfile.tail.width / 2 + tooltipProfile.tail.bubbleDepth) / 16}rem`,
  transformOrigin: `50% ${tooltipProfile.tail.width / 32}rem`,
  transform: 'var(--_lab-tooltip-tail-rotation)',
} as const;
/** Zag positions a square arrow box; its half-height is included in the gutter. */
export function tooltipGutter(arrow: boolean, tail: LabTooltipTail): number {
  const p = tooltipProfile;
  return (
    p.gap +
    (arrow ? (tail === 'bubble' ? p.tail.bubbleDepth : p.tail.chevronDepth) - p.tail.width / 2 : 0)
  );
}
