/** Shared native modal boundary; presentation never owns focus or dismissal. */
'use client';
import type { MachineModule, SchemaOf } from '@labpics/ui-core';
import { nativeOverlayModule } from '@labpics/ui-core/dialog/shared';
import * as dialogMachine from '@zag-js/dialog';
import { type ReactNode, useEffect, useId, useLayoutEffect, useRef } from 'react';
import type { DialogProps } from '../dialog.js';
import { useZag } from '../use-zag.js';
import { useModalTrigger } from './modal-trigger.js';
import { useNativeDialog } from './native-overlay.js';
import '@labpics/ui-materials/material.css';
import '../dialog.css';

const useClientLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;
type DialogSchema = SchemaOf<dialogMachine.Service>;
type DialogApi = dialogMachine.Api;
const dialogModule: MachineModule<DialogSchema, DialogApi> = nativeOverlayModule(dialogMachine);

interface DialogFrameProps extends DialogProps {
  presentation?: {
    className: string;
    mount?(element: HTMLElement): () => void;
    initialFocus?(panel: HTMLElement): HTMLElement | null;
  };
}

export function DialogFrame({
  presentation,
  content,
  heading,
  description,
  size = 'm',
  modal: requestedModal = true,
  closable = true,
  role = 'dialog',
  onOpenChange,
  open,
  defaultOpen,
  trigger: customTrigger,
  children,
}: DialogFrameProps): ReactNode {
  const modal = role === 'alertdialog' || requestedModal;
  const { triggerEl, contentRef, renderTrigger } = useModalTrigger(
    'Dialog',
    customTrigger,
    children,
    'dialog',
  );
  const api = useZag(dialogModule, {
    id: useId(),
    open,
    defaultOpen: open === undefined ? defaultOpen : undefined,
    role,
    modal,
    finalFocusEl: triggerEl,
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
      initialFocus: () =>
        panel.current ? (presentation?.initialFocus?.(panel.current) ?? null) : null,
      closeOnInteractOutside: () => role !== 'alertdialog',
      onDismiss: () => api.setOpen(false),
    },
    contentRef,
  );
  useClientLayoutEffect(() => {
    if (api.open && panel.current) return presentation?.mount?.(panel.current);
  }, [api.open, presentation?.mount]);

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
      aria-labelledby={heading != null ? contentProps['aria-labelledby'] : undefined}
      aria-describedby={description != null ? contentProps['aria-describedby'] : undefined}
    >
      {modal && api.open && (
        <div {...api.getBackdropProps()} className="lab-dialog-backdrop" data-overlay="base" />
      )}
      <div
        {...api.getPositionerProps()}
        className="lab-dialog-positioner"
        data-open={api.open || undefined}
        data-modal={modal || undefined}
      >
        <div
          ref={panel}
          className={['lab-dialog-content', presentation?.className].filter(Boolean).join(' ')}
          tabIndex={presentation ? -1 : undefined}
          data-size={size}
          data-state={api.open ? 'open' : 'closed'}
        >
          <div className="lab-dialog-labels">
            {heading != null && (
              <h2 {...api.getTitleProps()} className="lab-dialog-heading">
                {heading}
              </h2>
            )}
            {description != null && (
              <p {...api.getDescriptionProps()} className="lab-dialog-description">
                {description}
              </p>
            )}
          </div>
          <div className="lab-dialog-body">{content}</div>
          {closable && (
            <button
              {...api.getCloseTriggerProps()}
              className="lab-dialog-close"
              aria-label="Close"
              // biome-ignore lint/a11y/noAutofocus: Native alert dialogs initially focus their cancel action.
              autoFocus={role === 'alertdialog'}
            >
              ×
            </button>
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
