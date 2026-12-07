import { css, html, nothing, unsafeCSS } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { repeat } from 'lit/directives/repeat.js';
import { LabElement } from '../../lit/lab-element.js';
import {
  type LabTimelineItem,
  type LabTimelineOrientation,
  assertTimelineItems,
} from './contract.js';
import { timelineCss } from './styles.js';
export class LabTimeline extends LabElement {
  static override properties = {
    items: { attribute: false },
    orientation: { reflect: true },
    label: {},
  };
  declare items: readonly LabTimelineItem[];
  declare orientation: LabTimelineOrientation;
  declare label: string;
  constructor() {
    super();
    this.items = [];
    this.orientation = 'vertical';
    this.label = 'Ход работы';
  }
  static override styles = [
    css`:host { display: block; min-inline-size: 0; }`,
    unsafeCSS(timelineCss),
  ];
  override render() {
    assertTimelineItems(this.items);
    return html`<ol data-lab-timeline data-orientation=${this.orientation} aria-label=${this.label} part="list">
      ${repeat(
        this.items,
        (item) => item.key,
        (
          item,
        ) => html`<li class="lab-timeline-item" data-status=${item.status ?? 'upcoming'} aria-current=${ifDefined(item.status === 'current' ? 'step' : undefined)}>
        <div class="lab-timeline-track" aria-hidden="true"><span class="lab-timeline-dot"></span><span class="lab-timeline-line"></span></div>
        <div class="lab-timeline-content" part="item">
          ${item.caption ? html`<p class="lab-timeline-caption">${item.caption}</p>` : nothing}
          <slot name=${item.slot ?? `item-${item.key}`}><p class="lab-timeline-title">${item.title}</p>${item.description ? html`<p class="lab-timeline-description">${item.description}</p>` : nothing}</slot>
        </div>
      </li>`,
      )}
    </ol>`;
  }
}
declare global {
  interface HTMLElementTagNameMap {
    'lab-timeline': LabTimeline;
  }
}
if (typeof customElements !== 'undefined' && !customElements.get('lab-timeline'))
  customElements.define('lab-timeline', LabTimeline);
