export type LabTimelineOrientation = 'vertical' | 'horizontal';
export type LabTimelineStatus = 'complete' | 'current' | 'upcoming';
export interface LabTimelineItem {
  readonly key: string;
  readonly title: string;
  readonly description?: string;
  readonly caption?: string;
  readonly status?: LabTimelineStatus;
  /** Optional rich light-DOM content replacing title and description. */
  readonly slot?: string;
}
export function assertTimelineItems(items: readonly LabTimelineItem[]): void {
  const seen = new Set<string>();
  let current = false;
  for (const item of items) {
    if (!item.key || seen.has(item.key))
      throw new TypeError('Timeline item keys must be non-empty and unique');
    seen.add(item.key);
    if (item.status === 'current') {
      if (current) throw new TypeError('Timeline has at most one current item');
      current = true;
    }
  }
}
