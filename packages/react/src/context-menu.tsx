'use client';

import {
  type LabMenuItem,
  type LabMenuPlacement,
  assertMenuItems,
  menuTopology,
} from '@labpics/ui-core/menu/contract';
import { restoreMenuContextFocus } from '@labpics/ui-core/menu/runtime';
import { type ReactNode, useId, useRef } from 'react';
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

export function ContextMenu(props: ContextMenuProps): ReactNode {
  assertMenuItems(props.items);
  return <ContextMenuScene key={menuTopology(props.items)} {...props} />;
}

function ContextMenuScene({
  items,
  children,
  label,
  disabled,
  open,
  defaultOpen,
  placement = 'bottom-start',
  onOpenChange,
  ...callbacks
}: ContextMenuProps): ReactNode {
  const id = useId();
  const targetId = `${id}-target`;
  const target = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLElement | null>(null);
  const binding = useActionMenu({
    id,
    'aria-label': label,
    open,
    defaultOpen,
    ids: { trigger: targetId, contextTrigger: targetId },
    positioning: { placement, strategy: 'fixed', gutter: 4 },
    onSelect: (detail) => {
      if (!disabled) callbacks.onSelect?.(detail.value);
    },
    onOpenChange: (detail) => {
      if (!detail.open) restoreMenuContextFocus(target.current, content.current);
      onOpenChange?.(detail.open);
    },
  });
  return (
    <>
      <div
        {...(disabled ? {} : binding.api.getContextTriggerProps())}
        ref={target}
        id={targetId}
        className="lab-context-menu-target"
        tabIndex={disabled ? -1 : 0}
        // biome-ignore lint/a11y/useSemanticElements: This group describes an object, not form fields.
        role="group"
        aria-label={label}
        aria-haspopup="menu"
        aria-disabled={disabled || undefined}
        aria-expanded={binding.api.open}
        aria-controls={binding.api.getContentProps().id}
        onKeyDown={(event) => {
          if (disabled || !(event.key === 'ContextMenu' || (event.key === 'F10' && event.shiftKey)))
            return;
          event.preventDefault();
          const rect = event.currentTarget.getBoundingClientRect();
          binding.service.send({ type: 'CONTEXT_MENU', point: { x: rect.left, y: rect.bottom } });
        }}
      >
        {children}
      </div>
      <ActionMenuPanel
        binding={binding}
        items={items}
        {...callbacks}
        disabled={disabled}
        contentRef={(element) => {
          content.current = element;
        }}
      />
    </>
  );
}
