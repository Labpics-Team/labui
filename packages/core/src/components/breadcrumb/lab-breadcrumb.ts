import { type TemplateResult, css, html, nothing, unsafeCSS } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import { LabElement } from '../../lit/lab-element.js';
import {
  type LabBreadcrumbItem,
  type LabBreadcrumbSize,
  breadcrumbIndices,
  breadcrumbKeys,
  breadcrumbLimit,
  breadcrumbSize,
  parseBreadcrumbItems,
} from './contract.js';
import { breadcrumbCss } from './styles.js';

export type { LabBreadcrumbItem, LabBreadcrumbSize } from './contract.js';

/** A native navigation trail. The disclosure reveals the middle without changing its order. */
export class LabBreadcrumb extends LabElement {
  static override properties = {
    size: { reflect: true, useDefault: true },
    separator: { reflect: true, useDefault: true },
    items: {
      type: Array,
      reflect: true,
      useDefault: true,
      converter: { fromAttribute: parseBreadcrumbItems },
    },
    maxItems: { type: Number, attribute: 'max-items', reflect: true, useDefault: true },
    label: { reflect: true, useDefault: true },
    expandLabel: { attribute: 'expand-label', useDefault: true },
    expanded: { state: true },
  };

  declare size: LabBreadcrumbSize;
  /** Optional custom punctuation. An empty string selects the authored chevron. */
  declare separator: string;
  declare items: ReadonlyArray<LabBreadcrumbItem>;
  declare maxItems: number;
  declare label: string;
  declare expandLabel: string;
  private declare expanded: boolean;

  constructor() {
    super();
    this.size = 'm';
    this.separator = '';
    this.items = [];
    this.maxItems = breadcrumbLimit(undefined);
    this.label = 'Навигационная цепочка';
    this.expandLabel = 'Показать все разделы';
    this.expanded = false;
  }

  static override styles = [
    css`:host { display: block; min-inline-size: 0; }`,
    unsafeCSS(breadcrumbCss),
  ];

  private async expand(event: MouseEvent) {
    // A disclosure opened before hydration keeps its native state and focused link.
    const details = (event.currentTarget as HTMLElement).parentElement as HTMLDetailsElement;
    if (event.defaultPrevented || details.open) return;
    event.preventDefault();
    this.expanded = true;
    await this.updateComplete;
    this.renderRoot
      .querySelector<HTMLElement>('[data-breadcrumb-index="1"] .lab-breadcrumb-link')
      ?.focus();
  }

  override render(): TemplateResult {
    const items = this.items ?? [];
    const indices = breadcrumbIndices(items.length, breadcrumbLimit(this.maxItems), this.expanded);
    const keys = breadcrumbKeys(items);
    const renderCrumb = (index: number) => {
      const item = items[index];
      return index === items.length - 1
        ? html`<span class="lab-breadcrumb-current current" part="current" aria-current="page">${item?.label}</span>`
        : item?.href != null
          ? html`<a class="lab-breadcrumb-link" part="link" href=${item.href}>${item.label}</a>`
          : html`<span class="lab-breadcrumb-link" part="link" tabindex="-1">${item?.label}</span>`;
    };
    const renderItem = (index: number, divider: boolean, content = renderCrumb(index)) =>
      html`<li class="lab-breadcrumb-item" part="item" data-breadcrumb-index=${index}>
        ${content}
        ${divider ? html`<span class="lab-breadcrumb-separator separator" part="separator" aria-hidden="true">${this.separator || html`<span class="lab-breadcrumb-chevron"></span>`}</span>` : nothing}
      </li>`;
    const renderDisclosure = () => {
      const middle = items.slice(1, indices[2]).map((_, index) => index + 1);
      return html`<details class="lab-breadcrumb-disclosure">
        <summary class="lab-breadcrumb-expand" aria-label=${this.expandLabel} @click=${this.expand}><span class="lab-breadcrumb-ellipsis" aria-hidden="true"></span></summary>
        <ol class="lab-breadcrumb-middle">${repeat(
          middle,
          (index) => keys[index],
          (index, position) => renderItem(index, position < middle.length - 1),
        )}</ol>
      </details>`;
    };
    return html`<nav aria-label=${this.label} data-lab-breadcrumb data-size=${breadcrumbSize(this.size)} part="nav">
      <ol class="lab-breadcrumb-list" part="list">${repeat(
        indices,
        (index) => (index === -1 ? 'disclosure' : keys[index]),
        (index, position) =>
          renderItem(
            index,
            position < indices.length - 1,
            index === -1 ? renderDisclosure() : renderCrumb(index),
          ),
      )}</ol>
    </nav>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'lab-breadcrumb': LabBreadcrumb;
  }
}
if (typeof customElements !== 'undefined' && !customElements.get('lab-breadcrumb'))
  customElements.define('lab-breadcrumb', LabBreadcrumb);
