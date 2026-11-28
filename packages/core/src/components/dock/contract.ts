export interface LabDockItem {
  readonly value: string;
  readonly label: string;
  /** A real destination; omit for an application command. */
  readonly href?: string;
  readonly disabled?: boolean;
  readonly image?: string;
  /** Decorative icon slot name; defaults to icon-<value>. */
  readonly icon?: string;
}

export type LabDockState = 'rest' | 'neighbor' | 'active';

export function dockItemState(index: number, active: number, disabled = false): LabDockState {
  if (disabled || active < 0) return 'rest';
  return index === active ? 'active' : Math.abs(index - active) === 1 ? 'neighbor' : 'rest';
}

export function assertDockItems(items: readonly LabDockItem[]): void {
  const values = new Set<string>();
  for (const item of items) {
    if (!item.value || values.has(item.value))
      throw new TypeError('Dock items need non-empty unique values.');
    if (!item.label.trim()) throw new TypeError('Dock items need an accessible label.');
    values.add(item.value);
  }
}
