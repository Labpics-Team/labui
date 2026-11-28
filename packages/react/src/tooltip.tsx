/** Tooltip shares Zag state and accepts one real trigger button. */
'use client';

import type { MachineModule, SchemaOf } from '@labpics/ui-core';
import { nativeOverlayModule } from '@labpics/ui-core/dialog/shared';
import type {
  LabTooltipPlacement,
  LabTooltipSize,
  LabTooltipTail,
  LabTooltipType,
} from '@labpics/ui-core/tooltip';
import {
  type LabTooltipDirection,
  tooltipArrowTipStyle,
  tooltipGutter,
  watchTooltipDirection,
} from '@labpics/ui-core/tooltip/contract';
import { tooltipProfile } from '@labpics/ui-tokens';
import * as tooltipMachine from '@zag-js/tooltip';
import { type ReactNode, useEffect, useId, useLayoutEffect, useState } from 'react';
import { type ModalTrigger, useModalTrigger } from './components/modal-trigger.js';
import { useNativePopover } from './components/native-overlay.js';
import { useZag } from './use-zag.js';
import '@labpics/ui-core/tooltip.css';

type TooltipSchema = SchemaOf<tooltipMachine.Service>;
type TooltipApi = tooltipMachine.Api;

const tooltipModule: MachineModule<TooltipSchema, TooltipApi> = nativeOverlayModule(tooltipMachine);
const useClientLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

export interface TooltipProps {
  /** Explicit open controls state; omit it for local state. */
  open?: boolean;
  defaultOpen?: boolean;
  /** Bind an existing Button through its props/ref instead of wrapping it. */
  trigger?: ModalTrigger;
  /** The tooltip body — text or rich content (parity with the Lit `content`/slot). */
  content?: ReactNode;
  /** Where the floating layer sits relative to the trigger. */
  placement?: LabTooltipPlacement;
  /** Control size — drives content padding, font-size and max-width. */
  size?: LabTooltipSize;
  type?: LabTooltipType;
  tail?: LabTooltipTail;
  dir?: LabTooltipDirection;
  /** Delay in ms before the tooltip opens on hover/focus. */
  openDelay?: number;
  /** Delay in ms before the tooltip closes. */
  closeDelay?: number;
  /** When true, the machine never opens. */
  disabled?: boolean;
  /** Whether to render the pointing arrow. */
  arrow?: boolean;
  /** Fires when the machine opens or closes (machine is the source of truth). */
  onOpenChange?: (open: boolean) => void;
  /** The trigger content — wrapped in the accessible trigger button. */
  children?: ReactNode;
}

export function Tooltip({
  content,
  placement = 'bottom',
  size = 'm',
  type = 'inverted',
  tail = 'chevron',
  dir,
  openDelay = 400,
  closeDelay = 150,
  disabled = false,
  arrow = true,
  onOpenChange,
  open,
  defaultOpen,
  trigger: customTrigger,
  children,
}: TooltipProps): ReactNode {
  const { triggerEl, contentRef, renderTrigger } = useModalTrigger(
    'Tooltip',
    customTrigger,
    children,
    'tooltip',
  );
  const [inheritedDirection, setInheritedDirection] = useState<LabTooltipDirection>('ltr');
  useClientLayoutEffect(() => {
    if (dir) return;
    const trigger = triggerEl();
    if (trigger)
      return watchTooltipDirection(trigger.parentElement ?? trigger, setInheritedDirection);
  }, [dir, triggerEl]);
  const api = useZag(tooltipModule, {
    id: useId(),
    dir: dir ?? inheritedDirection,
    open,
    defaultOpen: open === undefined ? defaultOpen : undefined,
    interactive: true,
    closeOnScroll: false,
    openDelay,
    closeDelay,
    disabled,
    positioning: {
      placement,
      strategy: 'fixed',
      getAnchorElement: triggerEl,
      gutter: tooltipGutter(arrow, tail),
      arrowPadding: tooltipProfile.tailPadding,
    },
    onOpenChange: onOpenChange ? (details) => onOpenChange(details.open) : undefined,
  });

  const positionerRef = useNativePopover(api.open, () => api.setOpen(false));

  const floating = (
    <div
      {...api.getPositionerProps()}
      {...{ popover: 'manual' }}
      ref={positionerRef}
      className="lab-tooltip-positioner lab-native-popover"
    >
      <div
        {...api.getContentProps()}
        ref={contentRef}
        className="lab-tooltip-content"
        data-size={size}
        data-type={type}
        data-tail={tail}
      >
        {content}
        {arrow && (
          <span {...api.getArrowProps()} className="lab-tooltip-arrow" aria-hidden="true">
            <span
              {...api.getArrowTipProps()}
              style={{ ...api.getArrowTipProps().style, ...tooltipArrowTipStyle }}
              className="lab-tooltip-arrow-tip"
            />
          </span>
        )}
      </div>
    </div>
  );

  return (
    <>
      {renderTrigger(api.getTriggerProps())}
      {floating}
    </>
  );
}
