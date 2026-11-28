import { tooltipProfile } from '@labpics/ui-tokens';
export type LabTooltipType = 'neutral' | 'inverted' | 'accent';
export type LabTooltipTail = 'chevron' | 'bubble';
export type LabTooltipDirection = 'ltr' | 'rtl';
/** Follow the consumer's direction scope, including a surrounding Shadow Root. */
export function watchTooltipDirection(
  target: HTMLElement,
  changed: (direction: LabTooltipDirection) => void,
): () => void {
  const view = target.ownerDocument.defaultView;
  if (!view) return () => {};
  let previous: LabTooltipDirection | undefined;
  const update = () => {
    const direction = view.getComputedStyle(target).direction === 'rtl' ? 'rtl' : 'ltr';
    if (direction !== previous) {
      previous = direction;
      changed(direction);
    }
  };
  const observer = new view.MutationObserver(update);
  let element: Element | null = target;
  while (element) {
    observer.observe(element, { attributes: true, attributeFilter: ['dir', 'class', 'style'] });
    const root = element.getRootNode();
    element = element.parentElement ?? (root instanceof view.ShadowRoot ? root.host : null);
  }
  update();
  return () => observer.disconnect();
}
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
