import { materialCss } from '@labpics/ui-materials/css';
import { type TemplateResult, css, html, unsafeCSS } from 'lit';
import { LabElement } from '../../lit/lab-element.js';
import { OverlayTrigger } from '../../lit/overlay-trigger.js';
import {
  type LabMenuCheckedChange,
  type LabMenuItem,
  type LabMenuPlacement,
  type LabMenuSize,
  assertMenuItems,
  parseMenuItems,
} from './contract.js';
import { restoreMenuContextFocus } from './runtime.js';
import { actionMenuCss } from './styles.js';
import { ActionMenuTree } from './tree.js';

export type {
  LabMenuItem,
  LabMenuGroup,
  LabMenuCheckedChange,
  LabMenuSize,
  LabMenuPlacement,
} from './contract.js';
let sequence = 0;

/** Commands share one authored panel, including nested menus and accepted checked state. */
export class LabMenu extends LabElement {
  static override properties = {
    items: { converter: { fromAttribute: parseMenuItems } },
    label: {},
    size: { reflect: true },
    placement: { reflect: true },
    disabled: { type: Boolean, reflect: true },
    open: {
      converter: {
        fromAttribute: (value: string | null) => (value === null ? null : value !== 'false'),
      },
    },
    defaultOpen: { type: Boolean, attribute: 'default-open' },
  };
  declare items: readonly LabMenuItem[];
  declare label: string;
  declare size: LabMenuSize;
  declare placement: LabMenuPlacement;
  declare disabled: boolean;
  /** null keeps local open state; a Boolean controls it. */
  declare open: boolean | null;
  declare defaultOpen: boolean;
  protected readonly menuId = `lab-menu-${++sequence}`;
  protected get contextMenu(): boolean {
    return false;
  }
  protected readonly tree: ActionMenuTree;

  constructor() {
    super();
    this.items = [];
    this.label = 'Menu';
    this.size = 'm';
    this.placement = 'bottom-start';
    this.disabled = false;
    this.open = null;
    this.defaultOpen = false;
    this.tree = new ActionMenuTree(this, {
      id: this.menuId,
      items: () => this.items,
      disabled: () => this.disabled,
      icon: (item) => html`<slot name=${item.icon}></slot>`,
      props: () => ({
        'aria-label': this.label,
        open: this.open ?? undefined,
        defaultOpen: this.defaultOpen,
        ids: this.contextMenu
          ? { trigger: `${this.menuId}-target`, contextTrigger: `${this.menuId}-target` }
          : undefined,
        positioning: {
          placement: this.placement,
          strategy: 'fixed',
          gutter: 4,
          ...(!this.contextMenu ? { getAnchorElement: () => this.triggerBinding.target } : {}),
        },
        onSelect: (detail) => {
          if (!this.disabled)
            this.dispatchEvent(
              new CustomEvent('select', { detail, bubbles: true, composed: true }),
            );
        },
        onOpenChange: (detail) => {
          if (!detail.open && this.contextMenu)
            restoreMenuContextFocus(
              this.renderRoot.querySelector('.lab-context-menu-target'),
              this.shadowRoot?.activeElement?.closest<HTMLElement>('.lab-action-menu') ?? null,
            );
          if (
            !detail.open &&
            !this.contextMenu &&
            this.shadowRoot?.activeElement?.closest('.lab-action-menu')
          )
            queueMicrotask(() => this.triggerBinding.target?.focus({ preventScroll: true }));
          this.dispatchEvent(
            new CustomEvent('open-change', { detail, bubbles: true, composed: true }),
          );
        },
      }),
      checked: (value, checked) =>
        this.dispatchEvent(
          new CustomEvent<LabMenuCheckedChange>('checked-change', {
            detail: { value, checked },
            bubbles: true,
            composed: true,
          }),
        ),
    });
  }

  private readonly triggerBinding = new OverlayTrigger(this, {
    props: () => ({ ...this.tree.root.api.getTriggerProps(), disabled: this.disabled }),
    content: () => this.renderRoot.querySelector('.lab-action-menu'),
  });

  static override styles = [
    unsafeCSS(materialCss),
    unsafeCSS(actionMenuCss),
    css`
    :host { display: inline-block; min-width: 0; max-width: 100%; }
    ::slotted([slot]) { inline-size: 100%; block-size: 100%; }
    ::slotted([slot='trigger']) { inline-size: auto; block-size: auto; }
  `,
  ];

  override willUpdate(): void {
    assertMenuItems(this.items);
  }

  protected readonly openFromKeyboard = (event: KeyboardEvent): void => {
    if (this.disabled || !(event.key === 'ContextMenu' || (event.key === 'F10' && event.shiftKey)))
      return;
    event.preventDefault();
    const rect = (event.currentTarget as HTMLElement).getBoundingClientRect();
    this.tree.root.send({ type: 'CONTEXT_MENU', point: { x: rect.left, y: rect.bottom } });
  };

  override updated(): void {
    if (this.contextMenu) {
      const target = this.renderRoot.querySelector<HTMLElement>('.lab-context-menu-target');
      if (target)
        this.tree.root.spread(target, {
          ...(this.disabled ? {} : this.tree.root.api.getContextTriggerProps()),
          id: `${this.menuId}-target`,
          tabIndex: this.disabled ? -1 : 0,
          role: 'group',
          'aria-label': this.label,
          'aria-haspopup': 'menu',
          'aria-disabled': this.disabled || undefined,
          'aria-expanded': this.tree.root.api.open,
          'aria-controls': `menu:${this.menuId}:content`,
          onKeyDown: this.openFromKeyboard,
        });
    } else this.triggerBinding.update();
    if (this.disabled && this.tree.root.api.open) this.tree.root.api.setOpen(false);
  }

  override render(): TemplateResult {
    return html`${
      this.contextMenu
        ? html`<div class="lab-context-menu-target" tabindex=${this.disabled ? -1 : 0} role="group" aria-label=${this.label} aria-haspopup="menu" part="target"><slot></slot></div>`
        : html`<slot name="trigger" @slotchange=${() => this.triggerBinding.update()}><button class="trigger lab-menu-trigger" type="button" ?disabled=${this.disabled} part="trigger">${this.label}<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="m4 6 4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"></path></svg></button></slot>`
    }
      ${this.tree.render()}`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'lab-menu': LabMenu;
  }
}
if (typeof customElements !== 'undefined' && !customElements.get('lab-menu'))
  customElements.define('lab-menu', LabMenu);
