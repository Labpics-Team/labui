'use client';

import {
  type LabMenuGroup,
  assertMenuGroups,
  menuTopology,
  nextMenuGroup,
} from '@labpics/ui-core/menu/contract';
import { mountMaterialRuntime } from '@labpics/ui-materials';
import { type KeyboardEvent, type ReactNode, useEffect, useId, useRef, useState } from 'react';
import { ActionMenuPanel, type MenuCallbacks, useActionMenu } from './components/action-menu.js';
import { useClientLayoutEffect } from './use-native-form.js';

export interface MenubarProps extends MenuCallbacks {
  menus: readonly LabMenuGroup[];
  label: string;
  disabled?: boolean;
  onOpenChange?: (value: string | null) => void;
}

export function Menubar({
  menus,
  label,
  disabled,
  onOpenChange,
  ...callbacks
}: MenubarProps): ReactNode {
  assertMenuGroups(menus);
  const [active, setActive] = useState<string | null>(null);
  const [focused, setFocused] = useState<string | null>(null);
  const bar = useRef<HTMLDivElement>(null);
  const openValue =
    !disabled && menus.some((group) => group.value === active && !group.disabled) ? active : null;
  useClientLayoutEffect(() => {
    // A group that stopped being available must not reopen when it returns.
    if (active !== null && openValue === null)
      setActive((current) => (current === active ? null : current));
  }, [active, openValue]);
  const selected = menus.some((group) => group.value === focused && !group.disabled)
    ? focused
    : menus.find((group) => !group.disabled)?.value;
  useEffect(() => {
    if (bar.current) return mountMaterialRuntime(bar.current);
  }, []);
  const activate = (value: string | null) => {
    setActive(value);
    onOpenChange?.(value);
  };
  const move = (event: KeyboardEvent, group: LabMenuGroup, panel = false) => {
    if (
      panel &&
      event.key === 'ArrowRight' &&
      event.currentTarget.querySelector('[data-highlighted][aria-haspopup="menu"]')
    )
      return;
    if (panel && !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    const next = nextMenuGroup(
      menus,
      group.value,
      event.key,
      !!bar.current && getComputedStyle(bar.current).direction === 'rtl',
    );
    if (!next) return;
    event.preventDefault();
    event.stopPropagation();
    setFocused(next);
    if (panel || openValue) activate(next);
    bar.current
      ?.querySelector<HTMLButtonElement>(`[data-menubar-value="${CSS.escape(next)}"]`)
      ?.focus();
  };
  return (
    <div className="lab-menubar-scroll">
      <div
        ref={bar}
        className="lab-menubar lab-material lab-material--soft"
        role="menubar"
        aria-label={label}
        onKeyDownCapture={(event) => {
          if (event.key !== 'Escape' || !openValue) return;
          event.preventDefault();
          event.stopPropagation();
          const value = openValue;
          activate(null);
          setFocused(value);
          bar.current
            ?.querySelector<HTMLButtonElement>(`[data-menubar-value="${CSS.escape(value)}"]`)
            ?.focus();
        }}
      >
        {menus.map((group) => (
          <MenubarGroup
            key={`${group.value}:${menuTopology(group.items)}`}
            group={group}
            disabled={disabled || group.disabled}
            open={openValue === group.value}
            tabIndex={group.value === selected ? 0 : -1}
            onFocus={() => setFocused(group.value)}
            onOpenChange={(open) => {
              if (open) activate(group.value);
              else if (openValue === group.value) activate(null);
            }}
            onPointerEnter={() => {
              if (openValue && !group.disabled) activate(group.value);
            }}
            move={move}
            {...callbacks}
          />
        ))}
      </div>
    </div>
  );
}

function MenubarGroup({
  group,
  open,
  tabIndex,
  disabled,
  onFocus,
  onOpenChange,
  onPointerEnter,
  move,
  ...callbacks
}: MenuCallbacks & {
  group: LabMenuGroup;
  open: boolean;
  tabIndex: number;
  disabled?: boolean;
  onFocus(): void;
  onOpenChange(open: boolean): void;
  onPointerEnter(): void;
  move(event: KeyboardEvent, group: LabMenuGroup, panel?: boolean): void;
}): ReactNode {
  const binding = useActionMenu({
    id: useId(),
    'aria-label': group.label,
    open,
    positioning: { placement: 'bottom-start', strategy: 'fixed', gutter: 4 },
    onSelect: (detail) => callbacks.onSelect?.(detail.value),
    onOpenChange: (detail) => onOpenChange(detail.open),
  });
  const props = binding.api.getTriggerProps();
  return (
    <>
      <button
        {...props}
        className="lab-menubar-item"
        data-menubar-value={group.value}
        role="menuitem"
        tabIndex={tabIndex}
        disabled={disabled}
        onFocus={(event) => {
          onFocus();
          props.onFocus?.(event);
        }}
        onPointerEnter={(event) => {
          if (event.pointerType === 'mouse') onPointerEnter();
        }}
        onKeyDown={(event) => {
          move(event, group);
          if (!event.defaultPrevented) props.onKeyDown?.(event);
        }}
      >
        {group.label}
      </button>
      <ActionMenuPanel
        binding={binding}
        items={group.items}
        onKeyDown={(event) => move(event, group, true)}
        {...callbacks}
      />
    </>
  );
}
