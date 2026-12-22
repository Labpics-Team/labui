/**
 * <Button> — the native-React twin of the Lit `<lab-button>` (ADR-0001).
 *
 * Same public axes, same semantic --lab-* roles, same structure (spinner +
 * label with an optional leading icon), same interaction states — so visual
 * parity with the Lit element is a matter of CSS, not a second behaviour
 * implementation. No Lit in this path: Next's shallow WC-SSR never touches
 * React, which is the whole reason A-prime keeps a native renderer.
 *
 * Client Component: a button is interactive (it carries an `onClick`, takes
 * focus, and is activated by keyboard). It renders as a leaf under a Server
 * Component shell — never a `'use client'` page (dive-next P1). The element is
 * a real native `<button>`, so role, Enter/Space activation, and focus come
 * from the platform; the component only paints and forwards props.
 *
 * The axis types come from @labpics/ui-core (type-only import — no Lit runtime),
 * so the Lit and React APIs share ONE source of truth and cannot drift.
 */
'use client';

import type {
  LabButtonHtmlType,
  LabButtonKind,
  LabButtonSize,
  LabButtonType,
} from '@labpics/ui-core';
import { type ButtonHTMLAttributes, Children, type ReactNode, forwardRef } from 'react';
import '@labpics/ui-core/control-geometry.css';
import './button.css';

export interface ButtonProps
  // Inherit native button attributes (onClick, name, value, form, aria-*, …),
  // minus the ones this component owns or re-types (craft-frontend P1: a clear,
  // composable prop API rather than re-inventing the platform's).
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'type' | 'disabled'> {
  /** Semantic intent of the action. */
  type?: LabButtonType;
  /** Surface treatment; the border kind paints a stroke without affecting layout. */
  kind?: LabButtonKind;
  /** Control size. */
  size?: LabButtonSize;
  /**
   * Square button with a visually hidden caption. A supplied caption names
   * the button; without one, a named leading glyph can supply the name. Use
   * `aria-label` or `aria-labelledby` if the glyph is decorative or the
   * supplied caption can render empty.
   */
  icon?: boolean;
  /** Shows a spinner and blocks interaction without collapsing layout. */
  loading?: boolean;
  /** Disables the control. */
  disabled?: boolean;
  /** Native button behaviour inside a form. Maps to the DOM `type` attribute. */
  htmlType?: LabButtonHtmlType;
  /** Leading icon content (parity with the Lit `icon` slot). */
  iconSlot?: ReactNode;
  /** Trailing decorative symbol (Lit: icon-end slot). */
  iconEnd?: ReactNode;
  /** Secondary label placed beside the action (Lit: description slot). */
  description?: ReactNode;
  /** Label content (parity with the Lit default slot). */
  children?: ReactNode;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    type = 'accent',
    kind = 'fill',
    size = 'm',
    icon = false,
    loading = false,
    disabled = false,
    htmlType = 'button',
    iconSlot,
    iconEnd,
    description,
    children,
    ...rest
  },
  ref,
) {
  // Loading OR disabled blocks interaction — same rule as the Lit element.
  const inactive = disabled || loading;
  // A supplied JSX caption owns the name even if it renders no text.
  const glyphCanName =
    icon &&
    Children.toArray([children, description]).every(
      (part) => typeof part === 'string' && part.trim() === '',
    );

  return (
    <button
      {...rest}
      ref={ref}
      type={htmlType}
      disabled={inactive}
      aria-busy={loading ? 'true' : undefined}
      aria-disabled={disabled ? 'true' : undefined}
      data-lab-button=""
      data-lab-optical=""
      data-type={type}
      data-kind={kind}
      data-size={size}
      data-icon={icon || undefined}
      data-loading={loading || undefined}
    >
      <span className="lab-button-spinner lab-button-icon-spinner" aria-hidden="true" />
      {iconSlot && (
        <span
          className="lab-button-icon"
          data-optical-edge="start"
          aria-hidden={glyphCanName ? undefined : true}
        >
          {iconSlot}
        </span>
      )}
      <span className="lab-button-label lab-button-text">
        <span className="lab-button-main">
          {children}
          <span className="lab-button-spinner" aria-hidden="true" />
        </span>
        {description != null && <span className="lab-button-description">{description}</span>}
      </span>
      {iconEnd && (
        <span className="lab-button-icon" data-optical-edge="end" aria-hidden="true">
          {iconEnd}
        </span>
      )}
    </button>
  );
});
