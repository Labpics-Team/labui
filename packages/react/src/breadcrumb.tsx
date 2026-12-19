'use client';

import {
  type LabBreadcrumbItem,
  type LabBreadcrumbSize,
  breadcrumbIndices,
  breadcrumbKeys,
  breadcrumbLimit,
  breadcrumbSize,
} from '@labpics/ui-core/breadcrumb/contract';
import {
  type HTMLAttributes,
  type ReactNode,
  forwardRef,
  useEffect,
  useRef,
  useState,
} from 'react';
import '@labpics/ui-core/breadcrumb.css';

export interface BreadcrumbProps extends Omit<HTMLAttributes<HTMLElement>, 'children'> {
  items: ReadonlyArray<LabBreadcrumbItem>;
  size?: LabBreadcrumbSize;
  separator?: ReactNode;
  /** Maximum visible positions, including the disclosure. Zero shows the full trail. */
  maxItems?: number;
  label?: string;
  expandLabel?: string;
}

export const Breadcrumb = forwardRef<HTMLElement, BreadcrumbProps>(function Breadcrumb(
  {
    items,
    size = 'm',
    separator,
    maxItems,
    label = 'Навигационная цепочка',
    expandLabel = 'Показать все разделы',
    'aria-label': ariaLabel,
    ...rest
  },
  ref,
) {
  const [expanded, setExpanded] = useState(false);
  const pendingFocus = useRef(false);
  const nav = useRef<HTMLElement | null>(null);
  useEffect(() => {
    if (!expanded || !pendingFocus.current) return;
    pendingFocus.current = false;
    nav.current
      ?.querySelector<HTMLElement>('[data-breadcrumb-index="1"] .lab-breadcrumb-link')
      ?.focus();
  }, [expanded]);
  const indices = breadcrumbIndices(items.length, breadcrumbLimit(maxItems), expanded);
  const keys = breadcrumbKeys(items);
  const renderCrumb = (index: number) => {
    const item = items[index];
    return index === items.length - 1 ? (
      <span className="lab-breadcrumb-current" aria-current="page">
        {item?.label}
      </span>
    ) : item?.href != null ? (
      <a className="lab-breadcrumb-link" href={item.href}>
        {item.label}
      </a>
    ) : (
      <span className="lab-breadcrumb-link" tabIndex={-1}>
        {item?.label}
      </span>
    );
  };
  const renderItem = (index: number, divider: boolean, content = renderCrumb(index)) => (
    <li
      key={index === -1 ? 'disclosure' : keys[index]}
      className="lab-breadcrumb-item"
      data-breadcrumb-index={index}
    >
      {content}
      {divider && (
        <span className="lab-breadcrumb-separator" aria-hidden="true">
          {separator ?? <span className="lab-breadcrumb-chevron" />}
        </span>
      )}
    </li>
  );
  const renderDisclosure = () => {
    const middle = items.slice(1, indices[2]).map((_, index) => index + 1);
    return (
      // The browser may add `open` before hydration. Preserve that live disclosure.
      <details className="lab-breadcrumb-disclosure" suppressHydrationWarning>
        {/* biome-ignore lint/a11y/useKeyWithClickEvents: Native summary synthesizes click for Enter and Space. */}
        <summary
          className="lab-breadcrumb-expand"
          aria-label={expandLabel}
          onClick={(event) => {
            const details = event.currentTarget.parentElement as HTMLDetailsElement;
            if (event.defaultPrevented || details.open) return;
            event.preventDefault();
            pendingFocus.current = true;
            setExpanded(true);
          }}
        >
          <span className="lab-breadcrumb-ellipsis" aria-hidden="true" />
        </summary>
        <ol className="lab-breadcrumb-middle">
          {middle.map((index, position) => renderItem(index, position < middle.length - 1))}
        </ol>
      </details>
    );
  };
  return (
    <nav
      {...rest}
      ref={(element) => {
        nav.current = element;
        if (typeof ref === 'function') ref(element);
        else if (ref) ref.current = element;
      }}
      aria-label={ariaLabel ?? label}
      data-lab-breadcrumb=""
      data-size={breadcrumbSize(size)}
    >
      <ol className="lab-breadcrumb-list">
        {indices.map((index, position) =>
          renderItem(
            index,
            position < indices.length - 1,
            index === -1 ? renderDisclosure() : renderCrumb(index),
          ),
        )}
      </ol>
    </nav>
  );
});
