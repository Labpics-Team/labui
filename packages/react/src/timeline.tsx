'use client';
import {
  type LabTimelineItem,
  type LabTimelineOrientation,
  assertTimelineItems,
} from '@labpics/ui-core/timeline/contract';
import { type HTMLAttributes, type ReactNode, forwardRef } from 'react';
import '@labpics/ui-core/timeline.css';
export interface TimelineProps extends Omit<HTMLAttributes<HTMLOListElement>, 'children'> {
  items: readonly LabTimelineItem[];
  orientation?: LabTimelineOrientation;
  label?: string;
  renderItem?: (item: LabTimelineItem) => ReactNode;
}
export const Timeline = forwardRef<HTMLOListElement, TimelineProps>(function Timeline(
  { items, orientation = 'vertical', label = 'Ход работы', renderItem, ...rest },
  ref,
) {
  assertTimelineItems(items);
  return (
    <ol {...rest} ref={ref} data-lab-timeline="" data-orientation={orientation} aria-label={label}>
      {items.map((item) => (
        <li
          key={item.key}
          className="lab-timeline-item"
          data-status={item.status ?? 'upcoming'}
          aria-current={item.status === 'current' ? 'step' : undefined}
        >
          <div className="lab-timeline-track" aria-hidden="true">
            <span className="lab-timeline-dot" />
            <span className="lab-timeline-line" />
          </div>
          <div className="lab-timeline-content">
            {item.caption && <p className="lab-timeline-caption">{item.caption}</p>}
            {renderItem ? (
              renderItem(item)
            ) : (
              <>
                <p className="lab-timeline-title">{item.title}</p>
                {item.description && <p className="lab-timeline-description">{item.description}</p>}
              </>
            )}
          </div>
        </li>
      ))}
    </ol>
  );
});
