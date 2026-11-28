import { type Attrs, spreadProps } from '@zag-js/vanilla';
import type { LitElement, ReactiveController } from 'lit';
import type { LabButton } from '../components/button/lab-button.js';
import { bindDialogTriggerControls } from '../components/dialog/focus.js';
import { hasInteractiveTriggerLabel } from '../components/dialog/trigger-label.js';

interface OverlayTriggerOptions {
  props(): Attrs;
  content(): HTMLElement | null;
  /** A tooltip can describe a button in another shadow root through plain text. */
  description?(): string;
}

/** Binds the real button; composition never creates a button inside a button.
 * LabButton publishes its native target, including replacement and disconnection.
 */
export class OverlayTrigger implements ReactiveController {
  private source: HTMLElement | null = null;
  private button: HTMLButtonElement | null = null;
  private generation = 0;
  private unsubscribe?: () => void;
  private cleanup?: () => void;
  private restoreRelation?: () => void;
  private observer?: MutationObserver;
  private previous = new Map<string, string | null>();

  constructor(
    private readonly host: LitElement,
    private readonly options: OverlayTriggerOptions,
  ) {
    host.addController(this);
  }

  get target(): HTMLButtonElement | null {
    return this.button;
  }

  private releaseTarget(): void {
    this.cleanup?.();
    this.cleanup = undefined;
    this.restoreRelation?.();
    this.restoreRelation = undefined;
    if (this.button) {
      for (const [name, value] of this.previous) {
        if (value === null) this.button.removeAttribute(name);
        else this.button.setAttribute(name, value);
      }
    }
    this.previous.clear();
    this.button = null;
  }

  private clearBinding(): void {
    this.generation++;
    this.unsubscribe?.();
    this.unsubscribe = undefined;
    this.releaseTarget();
    this.source = null;
  }

  hostConnected(): void {
    this.observer = new MutationObserver(() => this.apply());
    this.observer.observe(this.host, { childList: true, subtree: true, characterData: true });
  }

  hostDisconnected(): void {
    this.observer?.disconnect();
    this.observer = undefined;
    this.clearBinding();
  }

  private bind(source: HTMLElement, button: HTMLButtonElement | null, generation: number): void {
    if (generation !== this.generation || source !== this.source || !this.host.isConnected) return;
    if (button === this.button) return;
    this.releaseTarget();
    if (button && button.type !== 'button')
      throw new TypeError(`${this.host.localName}: trigger requires a button with type="button".`);
    this.button = button;
    this.apply();
    this.host.requestUpdate();
  }

  update(): void {
    if (!this.host.isConnected) return;
    const slot = this.host.renderRoot.querySelector<HTMLSlotElement>('slot[name="trigger"]');
    const assigned = slot?.assignedElements() ?? [];
    const source = assigned[0] ?? this.host.renderRoot.querySelector<HTMLButtonElement>('.trigger');
    if (
      assigned.length > 1 ||
      !(source instanceof HTMLElement) ||
      (!(source instanceof HTMLButtonElement) && source.localName !== 'lab-button')
    ) {
      this.clearBinding();
      throw new TypeError(
        `${this.host.localName}: slot="trigger" requires one LabButton or native button.`,
      );
    }
    if (source !== this.source) {
      this.clearBinding();
      this.source = source;
      const generation = this.generation;
      if (source instanceof HTMLButtonElement) this.bind(source, source, generation);
      else {
        const registry = this.host.ownerDocument.defaultView?.customElements;
        if (!registry) return;
        void registry.whenDefined('lab-button').then(() => {
          if (generation !== this.generation || !this.host.isConnected) return;
          this.unsubscribe = (source as LabButton).interactionTarget.subscribe((target) =>
            this.bind(source, target, generation),
          );
        });
      }
    }
    this.apply();
  }

  private apply(): void {
    const button = this.button;
    const source = this.source;
    const content = this.options.content();
    if (!button || !source || !content) return;
    const nodes = Array.from(source.childNodes).flatMap((node) =>
      node instanceof HTMLSlotElement ? node.assignedNodes({ flatten: true }) : [node],
    );
    if (hasInteractiveTriggerLabel(nodes))
      throw new TypeError(`${this.host.localName}: trigger label must not contain other controls.`);
    const { onClick, 'aria-controls': controls, ...props } = this.options.props();
    const click = props.onclick ?? onClick;
    if (this.options.description) props['aria-controls'] = controls;
    if (typeof click === 'function') {
      props.onclick = (event: MouseEvent) => {
        if (button.type !== 'button') {
          event.preventDefault();
          throw new TypeError(`${this.host.localName}: trigger requires type="button".`);
        }
        if (!event.defaultPrevented && !button.disabled) click(event);
      };
    }
    // A string IDREF cannot reach from light DOM into an overlay shadow root.
    // Interactive overlays reference their host; tooltips expose equivalent text.
    if (this.options.description && button.getRootNode() !== content.getRootNode()) {
      props['aria-describedby'] = undefined;
      props['aria-description'] = this.options.description() || undefined;
    }
    for (const name of Object.keys(props)) {
      if (name.startsWith('on') || this.previous.has(name)) continue;
      this.previous.set(name, button.getAttribute(name));
    }
    this.cleanup = spreadProps(button, props);
    if (!this.options.description && !this.restoreRelation) {
      this.restoreRelation = bindDialogTriggerControls(
        button,
        button.getRootNode() === content.getRootNode() ? content : this.host,
      );
    }
  }
}
