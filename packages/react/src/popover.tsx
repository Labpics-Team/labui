/** Popover shares Zag state and accepts one real trigger button. */
'use client';

import type { MachineModule, SchemaOf } from '@labpics/ui-core';
import { nativeOverlayModule } from '@labpics/ui-core/dialog/shared';
import type { LabPopoverPlacement, LabPopoverSize } from '@labpics/ui-core/popover';
import * as popoverMachine from '@zag-js/popover';
import { type ReactNode, useId, useRef } from 'react';
import { type ModalTrigger, useModalTrigger } from './components/modal-trigger.js';
import { useNativeDialog } from './components/native-overlay.js';
import { useZag } from './use-zag.js';
import './popover.css';

type PopoverSchema = SchemaOf<popoverMachine.Service>;
type PopoverApi = popoverMachine.Api;

const popoverModule: MachineModule<PopoverSchema, PopoverApi> = nativeOverlayModule(popoverMachine);

export interface PopoverProps {
  /** Explicit open controls state; omit it for local state. */
  open?: boolean;
  defaultOpen?: boolean;
  /** Bind an existing Button through its props/ref instead of wrapping it. */
  trigger?: ModalTrigger;
  /** The panel body (parity with the Lit slot="content"). */
  content?: ReactNode;
  /** Optional panel heading — wires aria-labelledby on the dialog. */
  heading?: ReactNode;
  /** Optional panel description — wires aria-describedby on the dialog. */
  description?: ReactNode;
  /** Where the panel sits relative to the trigger. */
  placement?: LabPopoverPlacement;
  /** Control size — drives panel padding and width band. */
  size?: LabPopoverSize;
  /** When true: focus trap + scroll lock + outside-interaction disabled + scrim. */
  modal?: boolean;
  /** Render a built-in close button wired to the machine. */
  closable?: boolean;
  /** Whether to render the pointing arrow. */
  arrow?: boolean;
  /** Fires when the machine opens or closes (machine is the source of truth). */
  onOpenChange?: (open: boolean) => void;
  /** The trigger content — wrapped in the accessible trigger button. */
  children?: ReactNode;
}

export function Popover({
  content,
  heading,
  description,
  placement = 'bottom',
  size = 'm',
  modal = false,
  closable = false,
  arrow = true,
  onOpenChange,
  open,
  defaultOpen,
  trigger: customTrigger,
  children,
}: PopoverProps): ReactNode {
  const { triggerEl, contentRef, renderTrigger } = useModalTrigger(
    'Popover',
    customTrigger,
    children,
    'popover',
  );
  const api = useZag(popoverModule, {
    id: useId(),
    open,
    defaultOpen: open === undefined ? defaultOpen : undefined,
    modal,
    finalFocusEl: triggerEl,
    portalled: false,
    positioning: { placement, strategy: 'fixed', getAnchorElement: triggerEl },
    onOpenChange: onOpenChange ? (details) => onOpenChange(details.open) : undefined,
  });

  const panel = useRef<HTMLDivElement>(null);
  const dialogRef = useNativeDialog(
    {
      present: api.open,
      open: api.open,
      modal,
      content: () => panel.current,
      trigger: triggerEl,
      closeOnFocusOutside: () => !modal,
      onDismiss: () => api.setOpen(false),
    },
    contentRef,
  );
  const {
    hidden: _hidden,
    tabIndex: _tabIndex,
    style: _style,
    ...contentProps
  } = api.getContentProps();

  const floating = (
    <dialog
      {...contentProps}
      ref={dialogRef}
      className="lab-native-dialog"
      aria-modal={modal}
      aria-labelledby={heading != null ? contentProps['aria-labelledby'] : undefined}
      aria-describedby={description != null ? contentProps['aria-describedby'] : undefined}
    >
      {modal && api.open && <div className="lab-popover-backdrop" />}
      <div {...api.getPositionerProps()} className="lab-popover-positioner">
        <div
          ref={panel}
          className="lab-popover-content"
          data-size={size}
          data-state={api.open ? 'open' : 'closed'}
          data-modal={modal || undefined}
        >
          {heading != null && (
            <h2 {...api.getTitleProps()} className="lab-popover-heading">
              {heading}
            </h2>
          )}
          {description != null && (
            <p {...api.getDescriptionProps()} className="lab-popover-description">
              {description}
            </p>
          )}
          {content}
          {closable && (
            <button
              {...api.getCloseTriggerProps()}
              className="lab-popover-close"
              aria-label="Close"
            >
              ×
            </button>
          )}
          {arrow && (
            <span {...api.getArrowProps()} className="lab-popover-arrow">
              <span {...api.getArrowTipProps()} className="lab-popover-arrow-tip" />
            </span>
          )}
        </div>
      </div>
    </dialog>
  );

  return (
    <>
      {renderTrigger(api.getTriggerProps())}
      {floating}
    </>
  );
}
