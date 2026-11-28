/**
 * ZagController — runs a Zag machine inside a Lit element via `@zag-js/vanilla`.
 *
 * This is the Lit side of the Behaviors seam. It owns exactly one responsibility
 * (SRP): drive a `VanillaMachine` through the host's reactive lifecycle and keep
 * the host re-rendering when machine state changes. It does NOT paint and does
 * NOT define the machine — the machine is injected (DIP), the painting is the
 * element's `render()`.
 *
 * Two halves of the bridge:
 *   - machine -> Lit:  `subscribe` requests a host update on every transition, so
 *                      `render()` re-runs `connect(...)` and reflects new state.
 *   - Lit -> DOM:      `spread(node, props)` applies a `connect` prop-getter's
 *                      output (attributes, ARIA, event handlers) onto a real
 *                      shadow-DOM node, the vanilla way. Call it from
 *                      `hostUpdated()` once nodes exist.
 *
 * Shadow DOM: Zag queries the DOM through `getRootNode`. We point it at the
 * host's `renderRoot` (the shadow root) so id-based lookups resolve inside the
 * component, not the document — the documented Zag pattern for custom elements.
 */
import type { MachineSchema, Service } from '@zag-js/core';
import { type Attrs, VanillaMachine, normalizeProps, spreadProps } from '@zag-js/vanilla';
import type { ReactiveController, ReactiveControllerHost } from 'lit';
import type { MachineModule, MachineProps } from '../behaviors/types.js';

/** A Lit host that also exposes its render root (LitElement does). */
type LitHost = ReactiveControllerHost & { readonly renderRoot: HTMLElement | DocumentFragment };

export class ZagController<T extends MachineSchema, Api> implements ReactiveController {
  private readonly host: LitHost;
  private readonly module: MachineModule<T, Api>;
  private readonly getProps: () => MachineProps<T>;
  private machine?: VanillaMachine<T>;
  private unsubscribe?: () => void;
  /** Cleanups from each `spread()` call, run before the next paint to avoid leaks. */
  private spreadCleanups = new Map<Element, () => void>();
  /**
   * Memoised `connect()` result for the CURRENT render. `connect()` rebuilds the
   * whole prop-getter API from the live service; it is a pure snapshot of the
   * state at call time, so within one render every `.api` read is identical.
   * Busy components read `.api` 2–3× per render (slider/progress 3×), each a full
   * rebuild. We cache it and invalidate on the only two things that can change the
   * snapshot: a machine transition (`subscribe`) and a fresh render cycle
   * (`hostUpdate`, where reflected props flow in). Behaviour is byte-identical to
   * rebuilding every access — the result equals the same-state `connect()`.
   */
  private apiCache?: Api;

  /**
   * @param host     the Lit element hosting this controller.
   * @param module   the behavior to run (machine + connect) — the injected seam.
   * @param getProps reads the host's current props for the machine. Called on
   *                 connect and on every update so reflected attributes flow in.
   */
  constructor(host: LitHost, module: MachineModule<T, Api>, getProps: () => MachineProps<T>) {
    this.host = host;
    this.module = module;
    this.getProps = getProps;
    host.addController(this);
  }

  /**
   * Scope Zag's DOM queries to this element's render root. `renderRoot` is the
   * shadow root for a LitElement; Zag's `getRootNode` accepts any `Node`, so no
   * cast is needed (a `ShadowRoot`/`DocumentFragment` IS a `Node`).
   */
  private readonly getRootNode = (): Node => this.host.renderRoot;

  /** The machine props for this render: scope + the host's current props. */
  private machineProps(): MachineProps<T> & { getRootNode: () => Node } {
    return { getRootNode: this.getRootNode, ...this.getProps() };
  }

  hostConnected(): void {
    this.machine = new VanillaMachine(this.module.machine, () => this.machineProps());
    this.unsubscribe = this.machine.subscribe(() => {
      this.apiCache = undefined; // state changed → the memoised snapshot is stale
      this.host.requestUpdate();
    });
    this.machine.start();
    this.host.requestUpdate();
  }

  hostUpdate(): void {
    // New render cycle: reflected props are about to flow in, so any snapshot from
    // the previous cycle is stale. Invalidate before feeding props; the render's
    // first `.api` read rebuilds against the fresh state.
    this.apiCache = undefined;
    // Feed the latest host props into the running machine before it renders, so
    // a reflected attribute change (e.g. `disabled`) reaches the machine.
    this.machine?.updateProps(() => this.machineProps());
  }

  hostUpdated(): void {
    // Removed list items must not remain reachable until the whole host disconnects.
    // Keep the previous props of surviving nodes: spreadProps uses them to remove
    // stale ARIA/state attributes and replace listeners without resetting its diff.
    for (const [node, cleanup] of this.spreadCleanups) {
      if (!node.isConnected) {
        cleanup();
        this.spreadCleanups.delete(node);
      }
    }
  }

  hostDisconnected(): void {
    this.clearSpreads();
    this.unsubscribe?.();
    this.unsubscribe = undefined;
    this.machine?.stop();
    this.machine = undefined;
    this.apiCache = undefined;
  }

  /** The live machine API for this render. Call inside `render()`/`updated()`. */
  get api(): Api {
    if (!this.machine) {
      throw new Error('ZagController.api read before hostConnected — machine not started.');
    }
    // Reuse this render's snapshot; rebuild only after a transition or a new
    // render cycle invalidated it (see `apiCache`). connect() is pure over the
    // current state, so a reused snapshot is byte-identical to a fresh rebuild.
    this.apiCache ??= this.module.connect(this.machine.service as Service<T>, normalizeProps);
    return this.apiCache;
  }

  /** Official service handle for composing parent and child machines. */
  get service(): Service<T> {
    if (!this.machine) throw new Error('ZagController.service read before hostConnected.');
    return this.machine.service as Service<T>;
  }

  /** Send an event to the machine. */
  send(event: T['event']): void {
    this.machine?.send(event);
  }

  /**
   * Apply a `connect` prop-getter result onto a real shadow-DOM node (attrs,
   * ARIA, listeners) the vanilla way. Keep one current binding per node;
   * detached nodes and disconnection release their listeners automatically.
   */
  spread(node: Element, props: Attrs): void {
    const cleanup = spreadProps(node, props);
    // spreadProps already removes the previous listeners. Only its latest
    // cleanup belongs to the node; retaining each render grows without bound.
    this.spreadCleanups.set(node, cleanup);
  }

  /** Release all bindings. Ordinary updates retain spreadProps' attribute diff. */
  clearSpreads(): void {
    for (const cleanup of this.spreadCleanups.values()) cleanup();
    this.spreadCleanups.clear();
  }
}

export type { Attrs };
