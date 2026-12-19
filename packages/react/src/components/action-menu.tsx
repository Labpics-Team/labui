'use client';

import type { LabMenuCheckedChange, LabMenuItem } from '@labpics/ui-core/menu/contract';
import { mountMenuSurface, syncMenuPositioner } from '@labpics/ui-core/menu/runtime';
import * as menu from '@zag-js/menu';
import { type PropTypes, normalizeProps, useMachine } from '@zag-js/react';
import {
  type KeyboardEventHandler,
  type ReactNode,
  type RefCallback,
  useEffect,
  useId,
  useRef,
} from 'react';
import { Kbd } from '../kbd.js';
import '@labpics/ui-core/menu.css';
import '@labpics/ui-materials/material.css';

export interface MenuCallbacks {
  onSelect?: (value: string) => void;
  onCheckedChange?: (change: LabMenuCheckedChange) => void;
  renderIcon?: (item: LabMenuItem) => ReactNode;
}

export function useActionMenu(props: menu.Props): {
  api: menu.Api<PropTypes>;
  service: menu.Service;
} {
  const service = useMachine(menu.machine, {
    ...props,
    onEscapeKeyDown: (event) => {
      event.preventDefault();
      service.send({ type: 'CLOSE' });
    },
  });
  const api = menu.connect(service, normalizeProps);
  return { api, service };
}
export type MenuBinding = ReturnType<typeof useActionMenu>;

interface PanelProps extends MenuCallbacks {
  binding: MenuBinding;
  items: readonly LabMenuItem[];
  disabled?: boolean;
  contentRef?: RefCallback<HTMLElement>;
  onKeyDown?: KeyboardEventHandler;
}

export function ActionMenuPanel({
  binding,
  items,
  disabled = false,
  contentRef,
  onKeyDown,
  ...callbacks
}: PanelProps): ReactNode {
  const positioner = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLUListElement | null>(null);
  const { api, service } = binding;
  const open = api.open;
  useEffect(() => {
    const element = positioner.current;
    if (element) syncMenuPositioner(element, open && !disabled);
    if (disabled && open) service.send({ type: 'CLOSE' });
    if (open && !disabled && content.current) return mountMenuSurface(content.current);
  }, [open, disabled, service]);
  const props = api.getContentProps();
  return (
    <div
      {...api.getPositionerProps()}
      {...{ popover: 'manual' }}
      ref={positioner}
      className="lab-action-menu-positioner"
    >
      <ul
        {...props}
        hidden={disabled || !api.open}
        ref={(element) => {
          content.current = element;
          contentRef?.(element);
        }}
        className="lab-menu-content lab-action-menu lab-material lab-material--elevated"
        onKeyDown={(event) => {
          onKeyDown?.(event);
          if (!event.defaultPrevented) props.onKeyDown?.(event);
        }}
      >
        {items.map((item, index) =>
          item.separator ? (
            <li
              key={`separator-${item.value || index}`}
              {...api.getSeparatorProps()}
              className="lab-action-menu-separator"
            />
          ) : item.children?.length ? (
            <Submenu
              key={item.value}
              item={disabled ? { ...item, disabled: true } : item}
              parent={binding}
              {...callbacks}
            />
          ) : (
            <MenuItem
              key={item.value}
              item={disabled ? { ...item, disabled: true } : item}
              binding={binding}
              {...callbacks}
            />
          ),
        )}
      </ul>
    </div>
  );
}

function Submenu({
  item,
  parent,
  ...callbacks
}: MenuCallbacks & { item: LabMenuItem; parent: MenuBinding }): ReactNode {
  const binding = useActionMenu({
    id: useId(),
    'aria-label': item.label,
    positioning: { placement: 'right-start', strategy: 'fixed', gutter: 4, overlap: true },
    onSelect: (detail) => callbacks.onSelect?.(detail.value),
  });
  const parentService = parent.service;
  const childService = binding.service;
  useEffect(() => {
    menu.connect(parentService, normalizeProps).setChild(childService);
    menu.connect(childService, normalizeProps).setParent(parentService);
  }, [parentService, childService]);
  const props = parent.api.getTriggerItemProps(binding.api);
  return (
    <li className="lab-action-menu-row" role="presentation">
      <div
        {...props}
        data-disabled={item.disabled ? '' : undefined}
        aria-disabled={item.disabled || undefined}
        className="lab-menu-item lab-action-menu-item"
        data-command={item.value}
        data-tone={item.danger ? 'danger' : (item.tone ?? 'neutral')}
      >
        <MenuItemContent item={item} renderIcon={callbacks.renderIcon} />
        <span className="lab-action-menu-arrow" aria-hidden="true">
          <svg aria-hidden="true" viewBox="0 0 16 16">
            <path
              d="m6 4 4 4-4 4"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
      </div>
      {item.separate && <hr className="lab-action-menu-separator" />}
      <ActionMenuPanel
        binding={binding}
        items={item.children ?? []}
        disabled={item.disabled}
        {...callbacks}
      />
    </li>
  );
}

function MenuItem({
  item,
  binding: { api },
  ...callbacks
}: MenuCallbacks & { item: LabMenuItem; binding: MenuBinding }): ReactNode {
  const props =
    item.type === 'checkbox' || item.type === 'radio'
      ? api.getOptionItemProps({
          value: item.value,
          type: item.type,
          checked: !!item.checked,
          disabled: item.disabled,
          valueText: item.label,
          closeOnSelect: item.closeOnSelect ?? false,
          onCheckedChange: (checked) => callbacks.onCheckedChange?.({ value: item.value, checked }),
        })
      : api.getItemProps({
          value: item.value,
          disabled: item.disabled,
          valueText: item.label,
          closeOnSelect: item.closeOnSelect,
        });
  return (
    <li className="lab-action-menu-row" role="presentation">
      <div
        {...props}
        className="lab-menu-item lab-action-menu-item"
        data-command={item.value}
        data-tone={item.danger ? 'danger' : (item.tone ?? 'neutral')}
      >
        <MenuItemContent item={item} renderIcon={callbacks.renderIcon} />
      </div>
      {item.separate && <hr className="lab-action-menu-separator" />}
    </li>
  );
}

function MenuItemContent({
  item,
  renderIcon,
}: { item: LabMenuItem; renderIcon?: MenuCallbacks['renderIcon'] }): ReactNode {
  return (
    <>
      <span className="lab-action-menu-label">
        {item.type === 'checkbox' || item.type === 'radio' ? (
          <span
            className="lab-action-menu-check"
            data-kind={item.type}
            data-checked={item.checked || undefined}
            aria-hidden="true"
          >
            <svg aria-hidden="true" viewBox="0 0 12 12">
              {item.type === 'radio' ? (
                <circle cx="6" cy="6" r="3" fill="currentColor" />
              ) : (
                <path
                  d="m2 6 2.5 2.5L10 3"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              )}
            </svg>
          </span>
        ) : item.icon && renderIcon ? (
          <span className="lab-action-menu-icon" aria-hidden="true">
            {renderIcon(item)}
          </span>
        ) : null}
        <span className="lab-action-menu-text">{item.label}</span>
      </span>
      {!!item.shortcut?.length && (
        <Kbd
          className="lab-action-menu-shortcut"
          size="l"
          keys={item.shortcut}
          aria-hidden="true"
        />
      )}
    </>
  );
}
