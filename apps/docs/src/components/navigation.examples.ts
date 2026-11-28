import type { LabDockItem, LabMenuGroup, LabMenuItem } from '@labpics/ui-core';

export const navigationItems: readonly LabMenuItem[] = [
  { value: 'rename', label: 'Rename', shortcut: ['F2'] },
  { value: 'locked', label: 'Archive', disabled: true },
  {
    value: 'export',
    label: 'Export',
    children: [
      { value: 'svg', label: 'SVG' },
      { value: 'png', label: 'PNG' },
    ],
  },
  {
    value: 'unavailable',
    label: 'Unavailable submenu',
    disabled: true,
    children: [{ value: 'secret', label: 'Unavailable action' }],
  },
  {
    value: 'notifications',
    label: 'Notifications',
    type: 'checkbox',
    checked: true,
    separate: true,
  },
  { value: 'compact', label: 'Compact', type: 'radio', checked: true },
  { value: 'comfortable', label: 'Comfortable', type: 'radio' },
  { value: 'delete', label: 'Delete', danger: true },
];

export function acceptMenuCheck(
  items: readonly LabMenuItem[],
  value: string,
  checked: boolean,
): LabMenuItem[] {
  return items.map((item) => ({
    ...item,
    checked:
      item.value === value
        ? checked
        : item.type === 'radio' && ['compact', 'comfortable'].includes(value)
          ? false
          : item.checked,
    children: item.children ? acceptMenuCheck(item.children, value, checked) : undefined,
  }));
}

export const navigationGroups: readonly LabMenuGroup[] = [
  { value: 'file', label: 'File', items: navigationItems },
  {
    value: 'disabled',
    label: 'Plugins',
    disabled: true,
    items: [{ value: 'install', label: 'Install' }],
  },
  {
    value: 'view',
    label: 'View',
    items: [
      { value: 'zoom-in', label: 'Zoom in', shortcut: ['⌘', '+'] },
      { value: 'zoom-out', label: 'Zoom out' },
    ],
  },
];

export const dockItems: readonly LabDockItem[] = [
  { value: 'home', label: 'Home', href: '#home' },
  { value: 'projects', label: 'Projects', href: '#projects' },
  { value: 'search', label: 'Search' },
  { value: 'messages', label: 'Messages', href: '#messages' },
  { value: 'settings', label: 'Settings', disabled: true },
];
