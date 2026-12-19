'use client';

import {
  type LabMenuItem,
  type LabMenuPlacement,
  type LabMenuSize,
  assertMenuItems,
  menuTopology,
} from '@labpics/ui-core/menu/contract';
import { type ReactNode, useId } from 'react';
import { ActionMenuPanel, type MenuCallbacks, useActionMenu } from './components/action-menu.js';
import { type ModalTrigger, useModalTrigger } from './components/modal-trigger.js';

export interface MenuProps extends MenuCallbacks {
  items: readonly LabMenuItem[];
  label?: ReactNode;
  size?: LabMenuSize;
  placement?: LabMenuPlacement;
  disabled?: boolean;
  open?: boolean;
  defaultOpen?: boolean;
  trigger?: ModalTrigger;
  onOpenChange?: (open: boolean) => void;
}

export function Menu(props: MenuProps): ReactNode {
  assertMenuItems(props.items);
  return <MenuScene key={menuTopology(props.items)} {...props} />;
}

function MenuScene({
  items,
  label = 'Menu',
  placement = 'bottom-start',
  disabled,
  open,
  defaultOpen,
  trigger,
  onOpenChange,
  ...callbacks
}: MenuProps): ReactNode {
  const id = useId();
  const binding = useActionMenu({
    id,
    'aria-label': typeof label === 'string' ? label : 'Menu',
    open,
    defaultOpen,
    positioning: { placement, strategy: 'fixed', gutter: 4 },
    onSelect: (detail) => {
      if (!disabled) callbacks.onSelect?.(detail.value);
    },
    onOpenChange: (detail) => onOpenChange?.(detail.open),
  });
  const triggerBinding = useModalTrigger('Menu', trigger, trigger ? undefined : label, 'menu');
  return (
    <>
      {triggerBinding.renderTrigger({
        ...binding.api.getTriggerProps(),
        'data-ownedby': id,
        disabled,
      } as Parameters<typeof triggerBinding.renderTrigger>[0])}
      <ActionMenuPanel
        binding={binding}
        items={items}
        contentRef={triggerBinding.contentRef}
        {...callbacks}
        disabled={disabled}
      />
    </>
  );
}
