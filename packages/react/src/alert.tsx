'use client';
import {
  type LabAlertPriority,
  type LabAlertTone,
  alertRole,
  alertStackCount,
} from '@labpics/ui-core/alert/contract';
import { mountMaterialRuntime } from '@labpics/ui-materials';
import {
  type HTMLAttributes,
  type ReactNode,
  forwardRef,
  useEffect,
  useRef,
  useState,
} from 'react';
import '@labpics/ui-materials/material.css';
import '@labpics/ui-core/alert.css';

export interface AlertProps extends HTMLAttributes<HTMLDivElement> {
  heading?: string;
  description?: string;
  tone?: LabAlertTone;
  priority?: LabAlertPriority;
  dismissible?: boolean;
  dismissLabel?: string;
  icon?: ReactNode;
  hideIcon?: boolean;
  stackCount?: number;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (details: { open: false }) => void;
}
export const Alert = forwardRef<HTMLDivElement, AlertProps>(function Alert(
  {
    heading,
    description,
    tone = 'neutral',
    priority = 'polite',
    dismissible = false,
    dismissLabel = 'Закрыть уведомление',
    icon,
    hideIcon = false,
    stackCount = 1,
    open,
    defaultOpen = true,
    onOpenChange,
    children,
    ...rest
  },
  ref,
) {
  const [uncontrolledOpen, setOpen] = useState(defaultOpen);
  const surface = useRef<HTMLDivElement>(null);
  useEffect(() => (surface.current ? mountMaterialRuntime(surface.current) : undefined), []);
  const count = alertStackCount(stackCount);
  return (
    <div
      {...rest}
      ref={ref}
      data-lab-alert=""
      data-tone={tone}
      hidden={!(open ?? uncontrolledOpen)}
    >
      <div ref={surface} className="lab-alert-surface lab-material lab-material--elevated">
        <div className="lab-alert-body">
          {!hideIcon && (
            <span className="lab-alert-icon" aria-hidden="true">
              {icon ?? <span className="lab-alert-default-icon" />}
            </span>
          )}
          <div className="lab-alert-text" role={alertRole(priority)} aria-atomic="true">
            {heading && <p className="lab-alert-title">{heading}</p>}
            <div className="lab-alert-description">
              {description}
              {children}
            </div>
          </div>
        </div>
        {dismissible && (
          <button
            type="button"
            className="lab-alert-dismiss"
            aria-label={dismissLabel}
            onClick={() => {
              if (open === undefined) setOpen(false);
              onOpenChange?.({ open: false });
            }}
          />
        )}
      </div>
      {count > 1 && <div className="lab-alert-stack" aria-hidden="true" />}
      {count > 2 && <div className="lab-alert-stack" aria-hidden="true" />}
    </div>
  );
});
