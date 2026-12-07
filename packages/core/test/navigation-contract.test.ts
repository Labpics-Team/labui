import { describe, expect, it } from 'vitest';
import { assertDockItems, dockItemState } from '../src/components/dock/contract.js';
import {
  assertMenuGroups,
  assertMenuItems,
  menuTopology,
  nextMenuGroup,
} from '../src/components/menu/contract.js';

describe('stable navigation identity', () => {
  it('rejects ambiguity across a nested action tree and invalid option branches', () => {
    expect(() =>
      assertMenuItems([{ value: 'a', label: 'A', children: [{ value: 'a', label: 'Again' }] }]),
    ).toThrow(/unique/);
    expect(() =>
      assertMenuItems([
        { value: 'a', label: 'A', type: 'checkbox', children: [{ value: 'b', label: 'B' }] },
      ]),
    ).toThrow(/submenu/);
    expect(() =>
      assertMenuGroups([
        { value: 'a', label: 'A', items: [] },
        { value: 'a', label: 'Again', items: [] },
      ]),
    ).toThrow(/unique/);
    expect(() => assertDockItems([{ value: 'a', label: '' }])).toThrow(/label/);
  });
  it('roving group movement skips disabled groups, wraps, and follows direction', () => {
    const groups = [
      { value: 'a', label: 'A', items: [] },
      { value: 'b', label: 'B', disabled: true, items: [] },
      { value: 'c', label: 'C', items: [] },
    ];
    expect(nextMenuGroup(groups, 'a', 'ArrowRight')).toBe('c');
    expect(nextMenuGroup(groups, 'c', 'ArrowRight')).toBe('a');
    expect(nextMenuGroup(groups, 'a', 'ArrowLeft', true)).toBe('c');
    expect(nextMenuGroup(groups, 'a', 'End')).toBe('c');
    expect(nextMenuGroup(groups, 'a', 'Tab')).toBeUndefined();
  });
  it('accepted check/label updates retain a linked tree, while adding a branch changes it', () => {
    const first = {
      value: 'a',
      label: 'A',
      children: [{ value: 'b', label: 'B', checked: false }],
    };
    expect(menuTopology([first])).toBe(
      menuTopology([
        { ...first, label: 'Changed', children: [{ value: 'b', label: 'B', checked: true }] },
      ]),
    );
    expect(menuTopology([first])).not.toBe(menuTopology([]));
  });
  it('Dock has at most one active item and two immediate neighbors', () => {
    expect(Array.from({ length: 5 }, (_, index) => dockItemState(index, 2))).toEqual([
      'rest',
      'neighbor',
      'active',
      'neighbor',
      'rest',
    ]);
    expect(dockItemState(2, 2, true)).toBe('rest');
    expect(dockItemState(0, -1)).toBe('rest');
  });
});
