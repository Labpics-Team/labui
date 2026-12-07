'use client';

import { type LabDockItem, assertDockItems } from '@labpics/ui-core/dock/contract';
import { mountDockRuntime } from '@labpics/ui-core/dock/runtime';
import { type MouseEvent, type ReactNode, useEffect, useRef } from 'react';
import '@labpics/ui-core/dock.css';
import '@labpics/ui-materials/material.css';

export interface DockProps {
  items: readonly LabDockItem[];
  label: string;
  value?: string;
  disabled?: boolean;
  renderIcon?: (item: LabDockItem) => ReactNode;
  /** Return false to prevent native navigation when an application router handles it. */
  onActivate?: (
    value: string,
    event: MouseEvent<HTMLButtonElement | HTMLAnchorElement>,
    // biome-ignore lint/suspicious/noConfusingVoidType: Void callbacks accept ordinary event handlers; false explicitly cancels navigation.
  ) => void | false;
}

export function Dock({
  items,
  label,
  value,
  disabled,
  renderIcon,
  onActivate,
}: DockProps): ReactNode {
  assertDockItems(items);
  const bar = useRef<HTMLElement>(null);
  const runtime = useRef<ReturnType<typeof mountDockRuntime>>();
  useEffect(() => {
    if (bar.current) runtime.current = mountDockRuntime(bar.current);
    return () => {
      runtime.current?.dispose();
      runtime.current = undefined;
    };
  }, []);
  // biome-ignore lint/correctness/useExhaustiveDependencies: These props change the rendered nodes and disabled attributes read by the shared DOM runtime.
  useEffect(() => runtime.current?.update(), [items, disabled]);
  return (
    <div className="lab-dock-scroll">
      <nav ref={bar} className="lab-dock" aria-label={label}>
        <div className="lab-dock-surface lab-material lab-material--soft" aria-hidden="true" />
        {items.map((item) => {
          const inactive = disabled || item.disabled;
          const activate = (event: MouseEvent<HTMLButtonElement | HTMLAnchorElement>) => {
            if (inactive || onActivate?.(item.value, event) === false) event.preventDefault();
          };
          return item.href ? (
            <a
              key={item.value}
              className="lab-dock-item"
              data-dock-value={item.value}
              href={item.href}
              aria-label={item.label}
              title={item.label}
              aria-current={item.value === value ? 'page' : undefined}
              aria-disabled={inactive || undefined}
              tabIndex={inactive ? -1 : undefined}
              onClick={activate}
            >
              <DockItemContent item={item} renderIcon={renderIcon} />
            </a>
          ) : (
            <button
              key={item.value}
              className="lab-dock-item"
              data-dock-value={item.value}
              type="button"
              aria-label={item.label}
              title={item.label}
              data-current={item.value === value || undefined}
              aria-current={item.value === value ? 'true' : undefined}
              disabled={inactive}
              onClick={activate}
            >
              <DockItemContent item={item} renderIcon={renderIcon} />
            </button>
          );
        })}
      </nav>
    </div>
  );
}

function DockItemContent({
  item,
  renderIcon,
}: Pick<DockProps, 'renderIcon'> & { item: LabDockItem }): ReactNode {
  return item.image ? (
    <img className="lab-dock-image" src={item.image} alt="" />
  ) : (
    <span className="lab-dock-icon" aria-hidden="true">
      {renderIcon?.(item) ?? item.label.slice(0, 1)}
    </span>
  );
}
