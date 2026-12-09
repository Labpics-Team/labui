import { mountMaterialRuntime } from '@labpics/ui-materials';
import { materialCss } from '@labpics/ui-materials/css';
import { type TemplateResult, css, html, unsafeCSS } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import { LabElement } from '../../lit/lab-element.js';
import {
  type LabMenuCheckedChange,
  type LabMenuGroup,
  assertMenuGroups,
  nextMenuGroup,
} from '../menu/contract.js';
import { actionMenuCss } from '../menu/styles.js';
import { ActionMenuTree } from '../menu/tree.js';

export type { LabMenuGroup } from '../menu/contract.js';
let sequence = 0;

/** One tab stop for application commands; arrow keys move between menus. */
export class LabMenubar extends LabElement {
  static override properties = {
    menus: { type: Array },
    label: {},
    disabled: { type: Boolean, reflect: true },
    focusedValue: { state: true },
    activeValue: { state: true },
  };
  declare menus: readonly LabMenuGroup[];
  declare label: string;
  declare disabled: boolean;
  private declare focusedValue: string | null;
  private declare activeValue: string | null;
  private readonly barId = `lab-menubar-${++sequence}`;
  private trees = new Map<string, ActionMenuTree>();
  private material?: () => void;
  private readonly dismissFromKeyboard = (event: KeyboardEvent): void => {
    if (event.key !== 'Escape' || !this.activeValue) return;
    // Route dismissal through the active group even between Zag's deferred focus
    // updates when the user switches groups and immediately presses Escape.
    const value = this.activeValue;
    event.preventDefault();
    event.stopPropagation();
    this.activeValue = null;
    this.focusedValue = value;
    this.button(value)?.focus();
  };

  constructor() {
    super();
    this.menus = [];
    this.label = 'Application';
    this.disabled = false;
    this.focusedValue = null;
    this.activeValue = null;
  }

  static override styles = [
    unsafeCSS(materialCss),
    unsafeCSS(actionMenuCss),
    css`:host { display: block; min-width: 0; max-width: 100%; } ::slotted([slot]) { inline-size: 100%; block-size: 100%; }`,
  ];

  override willUpdate(): void {
    assertMenuGroups(this.menus);
    if (!this.isConnected) return;
    for (const [value, tree] of this.trees)
      if (!this.menus.some((group) => group.value === value)) {
        tree.dispose();
        this.trees.delete(value);
      }
    for (const group of this.menus)
      if (!this.trees.has(group.value)) {
        const tree = new ActionMenuTree(this, {
          id: `${this.barId}--${encodeURIComponent(group.value)}`,
          items: () => this.menus.find((menu) => menu.value === group.value)?.items ?? [],
          icon: (item) => html`<slot name=${item.icon}></slot>`,
          props: () => ({
            'aria-label':
              this.menus.find((menu) => menu.value === group.value)?.label ?? group.label,
            open: !this.disabled && this.activeValue === group.value,
            positioning: { placement: 'bottom-start', strategy: 'fixed', gutter: 4 },
            onOpenChange: (detail) => {
              if (detail.open) this.activeValue = group.value;
              else if (this.activeValue === group.value) this.activeValue = null;
              this.dispatchEvent(
                new CustomEvent('open-change', {
                  detail: { ...detail, value: group.value },
                  bubbles: true,
                  composed: true,
                }),
              );
            },
          }),
          select: (value) =>
            this.dispatchEvent(
              new CustomEvent('select', { detail: { value }, bubbles: true, composed: true }),
            ),
          checked: (value, checked) =>
            this.dispatchEvent(
              new CustomEvent<LabMenuCheckedChange>('checked-change', {
                detail: { value, checked },
                bubbles: true,
                composed: true,
              }),
            ),
        });
        this.trees.set(group.value, tree);
      }
    if (!this.menus.some((group) => group.value === this.focusedValue && !group.disabled))
      this.focusedValue = this.menus.find((group) => !group.disabled)?.value ?? null;
    if (
      this.disabled ||
      !this.menus.some((group) => group.value === this.activeValue && !group.disabled)
    )
      this.activeValue = null;
  }

  private button(value: string): HTMLButtonElement | null {
    return this.renderRoot.querySelector(`[data-menubar-value="${CSS.escape(value)}"]`);
  }

  private move(event: KeyboardEvent, value: string, inPanel = false): void {
    const tree = this.trees.get(value);
    if (
      inPanel &&
      event.key === 'ArrowRight' &&
      this.renderRoot.querySelector('[data-highlighted][aria-haspopup="menu"]')
    )
      return;
    if (inPanel && !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    const next = nextMenuGroup(
      this.menus,
      value,
      event.key,
      getComputedStyle(this).direction === 'rtl',
    );
    if (!next) return;
    event.preventDefault();
    event.stopPropagation();
    this.focusedValue = next;
    if (inPanel || tree?.root.api.open) this.activeValue = next;
    this.button(next)?.focus();
  }

  override firstUpdated(): void {
    this.renderRoot.addEventListener('keydown', this.dismissFromKeyboard as EventListener, true);
  }

  override updated(): void {
    if (!this.isConnected) return;
    const bar = this.renderRoot.querySelector<HTMLElement>('.lab-menubar');
    if (bar && !this.material) this.material = mountMaterialRuntime(bar);
    for (const group of this.menus) {
      const tree = this.trees.get(group.value);
      const button = this.button(group.value);
      if (!tree || !button) continue;
      const props = tree.root.api.getTriggerProps();
      const machineKey = props.onkeydown ?? props.onKeyDown;
      tree.root.spread(button, {
        ...props,
        role: 'menuitem',
        tabIndex: group.value === this.focusedValue ? 0 : -1,
        disabled: this.disabled || group.disabled,
        onkeydown: (event: KeyboardEvent) => {
          this.move(event, group.value);
          if (!event.defaultPrevented && typeof machineKey === 'function') machineKey(event);
        },
        onFocus: () => {
          this.focusedValue = group.value;
        },
        onPointerEnter: (event: PointerEvent) => {
          if (event.pointerType === 'mouse' && this.activeValue && !group.disabled) {
            this.focusedValue = group.value;
            this.activeValue = group.value;
          }
        },
      });
      const panel = this.renderRoot.querySelector<HTMLElement>(
        `[data-menu-key="${CSS.escape(`${this.barId}--${encodeURIComponent(group.value)}`)}"]`,
      );
      if (panel) panel.onkeydown = (event) => this.move(event, group.value, true);
    }
  }

  override disconnectedCallback(): void {
    this.material?.();
    this.material = undefined;
    super.disconnectedCallback();
  }

  override render(): TemplateResult {
    return html`<div class="lab-menubar-scroll"><div class="lab-menubar lab-material lab-material--soft" role="menubar" aria-label=${this.label} part="bar">
      ${repeat(
        this.menus,
        (group) => group.value,
        (group) =>
          html`<button class="lab-menubar-item" data-menubar-value=${group.value} type="button" role="menuitem" aria-haspopup="menu" aria-expanded="false" tabindex=${group.value === (this.focusedValue ?? this.menus.find((menu) => !menu.disabled)?.value) ? 0 : -1} ?disabled=${this.disabled || group.disabled} part="item">${group.label}</button>`,
      )}
    </div></div>${[...this.trees.values()].map((tree) => tree.render())}`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'lab-menubar': LabMenubar;
  }
}
if (typeof customElements !== 'undefined' && !customElements.get('lab-menubar'))
  customElements.define('lab-menubar', LabMenubar);
