'use client';

import {
  type LabMenuItem,
  type LabMenuPlacement,
  assertMenuItems,
  menuTopology,
} from '@labpics/ui-core/menu/contract';
import { restoreMenuContextFocus } from '@labpics/ui-core/menu/runtime';
import {
  type HTMLAttributes,
  type ReactNode,
  type RefObject,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import { ActionMenuPanel, type MenuCallbacks, useActionMenu } from './components/action-menu.js';

export interface ContextMenuProps extends MenuCallbacks {
  items: readonly LabMenuItem[];
  children: ReactNode;
  label: string;
  disabled?: boolean;
  open?: boolean;
  defaultOpen?: boolean;
  placement?: LabMenuPlacement;
  onOpenChange?: (open: boolean) => void;
}

const useClientLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;
type TargetProps = HTMLAttributes<HTMLDivElement>;
type ContextMenuIds = { trigger: string; contextTrigger: string; content: string };

export function ContextMenu(props: ContextMenuProps): ReactNode {
  const { children, ...menu } = props;
  assertMenuItems(menu.items);
  const id = useId();
  const triggerId = `${id}-target`;
  const ids = { trigger: triggerId, contextTrigger: triggerId, content: `${id}-content` };
  const target = useRef<HTMLDivElement>(null);
  const [targetProps, setTargetProps] = useState<TargetProps>();

  return (
    <>
      <div
        {...(menu.disabled ? {} : targetProps)}
        ref={target}
        id={ids.trigger}
        className="lab-context-menu-target"
        tabIndex={menu.disabled ? -1 : 0}
        // biome-ignore lint/a11y/useSemanticElements: This group describes an object, not form fields.
        role="group"
        aria-label={menu.label}
        aria-haspopup="menu"
        aria-disabled={menu.disabled || undefined}
        aria-expanded={targetProps?.['aria-expanded'] ?? menu.open ?? menu.defaultOpen ?? false}
        aria-controls={ids.content}
      >
        {children}
      </div>
      {/* Zag has no unregister for child menus. Reset the linked menus, not the object. */}
      <ContextMenuScene
        {...menu}
        key={menuTopology(menu.items)}
        id={id}
        ids={ids}
        target={target}
        setTargetProps={setTargetProps}
      />
    </>
  );
}

function ContextMenuScene({
  items,
  label,
  disabled,
  open,
  defaultOpen,
  placement = 'bottom-start',
  onOpenChange,
  id,
  ids,
  target,
  setTargetProps,
  ...callbacks
}: Omit<ContextMenuProps, 'children'> & {
  id: string;
  ids: ContextMenuIds;
  target: RefObject<HTMLDivElement>;
  setTargetProps(props: TargetProps): void;
}): ReactNode {
  const content = useRef<HTMLElement | null>(null);
  const binding = useActionMenu({
    id,
    'aria-label': label,
    open,
    defaultOpen,
    ids,
    positioning: { placement, strategy: 'fixed', gutter: 4 },
    onSelect: (detail) => {
      if (!disabled) callbacks.onSelect?.(detail.value);
    },
    onOpenChange: (detail) => {
      if (!detail.open) restoreMenuContextFocus(target.current, content.current);
      onOpenChange?.(detail.open);
    },
  });
  const publishedOpen = useRef<boolean>();
  useClientLayoutEffect(() => {
    if (publishedOpen.current === binding.api.open) return;
    publishedOpen.current = binding.api.open;
    setTargetProps({
      ...binding.api.getContextTriggerProps(),
      'aria-expanded': binding.api.open,
      onKeyDown: (event) => {
        if (!(event.key === 'ContextMenu' || (event.key === 'F10' && event.shiftKey))) return;
        event.preventDefault();
        const rect = event.currentTarget.getBoundingClientRect();
        binding.service.send({ type: 'CONTEXT_MENU', point: { x: rect.left, y: rect.bottom } });
      },
    });
  });
  useClientLayoutEffect(
    () => () => restoreMenuContextFocus(target.current, content.current),
    [target],
  );

  return (
    <ActionMenuPanel
      binding={binding}
      items={items}
      {...callbacks}
      disabled={disabled}
      contentRef={(element) => {
        content.current = element;
      }}
    />
  );
}
