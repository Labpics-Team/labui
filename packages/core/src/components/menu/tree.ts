import * as menu from '@zag-js/menu';
import { type ReactiveController, type TemplateResult, html, nothing, svg } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import type { MachineProps, SchemaOf } from '../../behaviors/types.js';
import type { LabElement } from '../../lit/lab-element.js';
import { ZagController } from '../../lit/zag-controller.js';
import { type LabMenuItem, menuTopology } from './contract.js';
import { mountMenuSurface, syncMenuPositioner } from './runtime.js';
import '../kbd/index.js';

type Schema = SchemaOf<menu.Service>;
type Controller = ZagController<Schema, menu.Api>;
interface Branch {
  key: string;
  parent: string;
  item: LabMenuItem;
  ctl: Controller;
  linked: boolean;
}
interface Options {
  id: string;
  items(): readonly LabMenuItem[];
  props(): Omit<MachineProps<Schema>, 'onSelect'>;
  select(value: string): void;
  checked(value: string, checked: boolean): void;
  disabled?(): boolean;
  icon?(item: LabMenuItem): TemplateResult;
}

/** One supported Zag machine per menu level. All nodes share a shadow root so IDREFs resolve. */
export class ActionMenuTree implements ReactiveController {
  root: Controller;
  private branches = new Map<string, Branch>();
  private topology: string | undefined;
  private surfaces = new Map<HTMLElement, () => void>();

  constructor(
    private host: LabElement,
    private options: Options,
  ) {
    this.root = this.makeRoot();
    host.addController(this);
  }

  // Lab UI exposes the command value, not the underlying machine event.
  private readonly select = ({ value }: { value: string }): void => this.options.select(value);

  private makeRoot(): Controller {
    return new ZagController(this.host, menu, () => ({
      id: this.options.id,
      ...this.options.props(),
      onSelect: this.select,
      onEscapeKeyDown: (event) => {
        event.preventDefault();
        this.root.api.setOpen(false);
      },
    }));
  }

  private drop(ctl: Controller): void {
    ctl.hostDisconnected();
    this.host.removeController(ctl);
  }

  hostUpdate(): void {
    const topology = menuTopology(this.options.items());
    if (topology === this.topology) return;
    if (this.topology !== undefined) {
      // Zag's public parent/child registration has no unregister. Recreate the linked
      // tree on a topology change rather than retaining removed services forever.
      this.root.api.setOpen(false);
      for (const branch of this.branches.values()) this.drop(branch.ctl);
      this.branches.clear();
      this.drop(this.root);
      this.root = this.makeRoot();
    }
    this.topology = topology;
    const visit = (items: readonly LabMenuItem[], parent: string): void => {
      for (const item of items)
        if (item.children?.length) {
          const key = `${this.options.id}--${encodeURIComponent(item.value)}`;
          const ctl = new ZagController<Schema, menu.Api>(this.host, menu, () => ({
            id: key,
            'aria-label': this.find(item.value)?.label ?? item.label,
            positioning: { placement: 'right-start', strategy: 'fixed', gutter: 4, overlap: true },
            onSelect: this.select,
            onEscapeKeyDown: (event) => {
              event.preventDefault();
              ctl.api.setOpen(false);
            },
          }));
          this.branches.set(key, { key, parent, item, ctl, linked: false });
          visit(item.children, key);
        }
    };
    visit(this.options.items(), this.options.id);
  }

  private find(value: string, items = this.options.items()): LabMenuItem | undefined {
    for (const item of items) {
      if (item.value === value) return item;
      const found = item.children && this.find(value, item.children);
      if (found) return found;
    }
    return undefined;
  }

  private child(value: string): Branch | undefined {
    return this.branches.get(`${this.options.id}--${encodeURIComponent(value)}`);
  }

  hostUpdated(): void {
    if (!this.host.isConnected) return;
    for (const branch of this.branches.values())
      if (!branch.linked) {
        const parent =
          branch.parent === this.options.id ? this.root : this.branches.get(branch.parent)?.ctl;
        if (!parent) continue;
        parent.api.setChild(branch.ctl.service);
        branch.ctl.api.setParent(parent.service);
        branch.linked = true;
      }
    this.bind(this.options.id, this.options.items(), this.root);
    for (const branch of this.branches.values())
      this.bind(branch.key, this.find(branch.item.value)?.children ?? [], branch.ctl);
    for (const [surface, dispose] of this.surfaces)
      if (!surface.isConnected || surface.hidden) {
        dispose();
        this.surfaces.delete(surface);
      }
  }

  private bind(key: string, items: readonly LabMenuItem[], ctl: Controller): void {
    const content = this.host.renderRoot.querySelector<HTMLElement>(
      `[data-menu-key="${CSS.escape(key)}"]`,
    );
    if (!content?.parentElement) return;
    const api = ctl.api;
    ctl.spread(content.parentElement, api.getPositionerProps());
    ctl.spread(content, api.getContentProps());
    if (this.options.disabled?.()) content.hidden = true;
    syncMenuPositioner(content.parentElement, api.open && !this.options.disabled?.());
    for (const item of items) {
      if (item.separator) continue;
      const element = content.querySelector<HTMLElement>(
        `[data-command="${CSS.escape(item.value)}"]`,
      );
      if (!element) continue;
      const child = this.child(item.value);
      const props = child
        ? api.getTriggerItemProps(child.ctl.api)
        : item.type === 'checkbox' || item.type === 'radio'
          ? api.getOptionItemProps({
              value: item.value,
              type: item.type,
              checked: !!item.checked,
              disabled: item.disabled,
              valueText: item.label,
              closeOnSelect: item.closeOnSelect ?? false,
              onCheckedChange: (checked) => this.options.checked(item.value, checked),
            })
          : api.getItemProps({
              value: item.value,
              disabled: item.disabled,
              valueText: item.label,
              closeOnSelect: item.closeOnSelect,
            });
      ctl.spread(element, {
        ...props,
        ...(child && item.disabled ? { 'data-disabled': '', 'aria-disabled': true } : {}),
      });
    }
    if (!content.hidden && !this.surfaces.has(content))
      this.surfaces.set(content, mountMenuSurface(content));
  }

  hostDisconnected(): void {
    for (const dispose of this.surfaces.values()) dispose();
    this.surfaces.clear();
    for (const branch of this.branches.values()) branch.linked = false;
  }

  dispose(): void {
    this.hostDisconnected();
    for (const branch of this.branches.values()) this.drop(branch.ctl);
    this.drop(this.root);
    this.host.removeController(this);
  }

  render(): TemplateResult {
    return this.panel(this.options.id, this.options.items());
  }

  private panel(key: string, items: readonly LabMenuItem[]): TemplateResult {
    return html`<div class="lab-action-menu-positioner" part="positioner" popover="manual">
      <ul class="content lab-action-menu lab-material lab-material--elevated" data-menu-key=${key} part="content" hidden>
        ${repeat(
          items,
          (item, index) => (item.separator ? `separator-${index}` : item.value),
          (item) =>
            item.separator
              ? html`<li class="lab-action-menu-separator" role="separator"></li>`
              : html`<li class="lab-action-menu-row" role="presentation">
              <div class="item lab-action-menu-item" data-command=${item.value} data-tone=${item.danger ? 'danger' : (item.tone ?? 'neutral')} part="item">
                <span class="lab-action-menu-label">
                  ${item.type === 'checkbox' || item.type === 'radio' ? html`<span class="lab-action-menu-check" data-kind=${item.type} ?data-checked=${!!item.checked} aria-hidden="true"><svg viewBox="0 0 12 12">${item.type === 'radio' ? svg`<circle cx="6" cy="6" r="3" fill="currentColor"></circle>` : svg`<path d="m2 6 2.5 2.5L10 3" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"></path>`}</svg></span>` : item.icon ? html`<span class="lab-action-menu-icon" aria-hidden="true">${this.options.icon?.(item)}</span>` : nothing}
                  <span class="lab-action-menu-text">${item.label}</span>
                </span>
                ${item.shortcut?.length ? html`<lab-kbd class="lab-action-menu-shortcut" size="l" .keys=${item.shortcut} aria-hidden="true"></lab-kbd>` : nothing}
                ${item.children?.length ? html`<span class="lab-action-menu-arrow" aria-hidden="true"><svg viewBox="0 0 16 16"><path d="m6 4 4 4-4 4" stroke="currentColor" stroke-width="1.5" fill="none" stroke-linecap="round" stroke-linejoin="round"></path></svg></span>` : nothing}
              </div>
              ${item.separate ? html`<div class="lab-action-menu-separator" role="separator"></div>` : nothing}
            </li>`,
        )}
      </ul>
    </div>${items.filter((item) => item.children?.length).map((item) => this.panel(`${this.options.id}--${encodeURIComponent(item.value)}`, item.children ?? []))}`;
  }
}
