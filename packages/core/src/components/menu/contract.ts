import type { LabPlacement } from '../../placement.js';

/** Legacy trigger size; the authored action panel has one 40 px item size. */
export type LabMenuSize = 's' | 'm' | 'l';
export type LabMenuPlacement = LabPlacement;

/** Stable values identify commands across the entire menu tree. Checked is accepted state. */
export interface LabMenuItem {
  readonly value: string;
  readonly label: string;
  readonly disabled?: boolean;
  readonly danger?: boolean;
  readonly tone?: 'neutral' | 'danger' | 'accent';
  readonly separator?: boolean;
  /** Divider after this command, matching Figma's Separate property. */
  readonly separate?: boolean;
  readonly shortcut?: readonly string[];
  /** A named decorative icon slot; React receives the same item in renderIcon. */
  readonly icon?: string;
  readonly type?: 'action' | 'checkbox' | 'radio';
  readonly checked?: boolean;
  readonly closeOnSelect?: boolean;
  readonly children?: readonly LabMenuItem[];
}

export interface LabMenuGroup {
  readonly value: string;
  readonly label: string;
  readonly disabled?: boolean;
  readonly items: readonly LabMenuItem[];
}

export interface LabMenuCheckedChange {
  readonly value: string;
  readonly checked: boolean;
}

/** Validate identity before binding behavior; no ambiguous DOM ids or recursive trees. */
export function assertMenuItems(items: readonly LabMenuItem[]): void {
  const values = new Set<string>();
  const visit = (entries: readonly LabMenuItem[]): void => {
    for (const item of entries) {
      if (item.separator) continue;
      if (!item.value || values.has(item.value))
        throw new TypeError('Menu command values must be non-empty and unique across the tree.');
      if (!item.label.trim()) throw new TypeError('Menu commands need a visible label.');
      values.add(item.value);
      if (item.children?.length) {
        if (item.type && item.type !== 'action')
          throw new TypeError('A submenu cannot also be a checked option.');
        visit(item.children);
      }
    }
  };
  visit(items);
}

export function assertMenuGroups(groups: readonly LabMenuGroup[]): void {
  const values = new Set<string>();
  for (const group of groups) {
    if (!group.value || values.has(group.value) || !group.label.trim())
      throw new TypeError('Menubar groups need unique values and visible labels.');
    values.add(group.value);
    assertMenuItems(group.items);
  }
}

/** Only changes to the submenu topology recreate linked machines; label/check updates retain focus. */
export function menuTopology(items: readonly LabMenuItem[]): string {
  return JSON.stringify(
    items
      .filter((item) => item.children?.length)
      .map((item) => [item.value, menuTopology(item.children ?? [])]),
  );
}

export function nextMenuGroup(
  groups: readonly LabMenuGroup[],
  current: string | null,
  key: string,
  rtl = false,
): string | undefined {
  const enabled = groups.filter((group) => !group.disabled);
  if (!enabled.length) return undefined;
  if (key === 'Home') return enabled[0]?.value;
  if (key === 'End') return enabled[enabled.length - 1]?.value;
  if (key !== 'ArrowLeft' && key !== 'ArrowRight') return undefined;
  const step = (key === 'ArrowRight') !== rtl ? 1 : -1;
  const index = enabled.findIndex((group) => group.value === current);
  return enabled[(index + step + enabled.length) % enabled.length]?.value;
}

export function parseMenuItems(raw: string | null): LabMenuItem[] {
  if (!raw) return [];
  try {
    const value: unknown = JSON.parse(raw);
    if (!Array.isArray(value)) return [];
    assertMenuItems(value);
    return value;
  } catch {
    return [];
  }
}
