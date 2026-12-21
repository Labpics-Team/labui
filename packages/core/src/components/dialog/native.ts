import { isFocusable } from '@zag-js/dom-query';
import { composedAncestors } from './focus.js';

export interface NativeDialogOptions {
  content(): HTMLElement | null;
  trigger(): HTMLElement | null;
  /** Optional focus target, resolved after child custom elements render. */
  initialFocus?(): HTMLElement | null;
  closeOnInteractOutside?(): boolean;
  closeOnFocusOutside?(): boolean;
  onDismiss(): void;
}

export interface NativeDialog {
  /** A known opener belongs to this opening, not to the configured button.
   * Null leaves the browser's meaningful return focus alone; undefined keeps the default. */
  update(present: boolean, modal: boolean, open: boolean, openedFrom?: HTMLElement | null): void;
  dispose(): void;
}

export interface NativePopover {
  update(open: boolean): void;
  dispose(): void;
}

interface Boundary {
  element: HTMLElement;
  interactive: boolean;
  order: number;
  requested(): boolean;
  dismiss(): void;
  suspend(): void;
  closeFromAncestor(): void;
  reconcile(): void;
}

interface Boundaries {
  entries: Set<Boundary>;
  nextOrder: number;
  dispose(): void;
}

interface DocumentState {
  scope?: Boundaries;
  scrollLock?: { count: number; value: string; priority: string };
}

// Separate CJS entries and independently bundled islands can contain copies of
// this module. The document owns their one stack and scroll lock, not a bundle.
const documentStateKey = Symbol.for('@labpics/ui/native-overlay:1');
type OverlayDocument = Document & { [documentStateKey]?: DocumentState };

function stateFor(document: Document): DocumentState {
  const owner = document as OverlayDocument;
  let state = owner[documentStateKey];
  if (!state) {
    state = {};
    Object.defineProperty(owner, documentStateKey, { value: state, configurable: true });
  }
  return state;
}

function releaseState(document: Document, state: DocumentState): void {
  if (!state.scope && !state.scrollLock) delete (document as OverlayDocument)[documentStateKey];
}

function latest(scope: Boundaries, interactiveOnly = false): Boundary | undefined {
  let result: Boundary | undefined;
  for (const entry of scope.entries) {
    if (!entry.order || !entry.element.isConnected || (interactiveOnly && !entry.interactive))
      continue;
    if (!result || entry.order > result.order) result = entry;
  }
  return result;
}

function register(boundary: Boundary): { scope: Boundaries; dispose(): void } {
  const document = boundary.element.ownerDocument;
  const state = stateFor(document);
  let scope = state.scope;
  if (!scope) {
    const entries = new Set<Boundary>();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || event.defaultPrevented || event.isComposing) return;
      const current = state.scope;
      if (!current) return;
      const top = latest(current);
      if (!top) return;
      // A nested command surface retains its Zag keyboard contract. Its handler
      // consumes Escape; the surrounding native modal remains open.
      if (
        event
          .composedPath()
          .some(
            (node) =>
              node instanceof HTMLElement &&
              node.matches(':popover-open, dialog[open]') &&
              !Array.from(entries).some((entry) => entry.element === node),
          )
      )
        return;
      event.preventDefault();
      event.stopPropagation();
      top.dismiss();
    };
    // A field handles Escape before its containing overlay can dismiss.
    document.addEventListener('keydown', onKeyDown);
    scope = {
      entries,
      nextOrder: 0,
      dispose: () => document.removeEventListener('keydown', onKeyDown),
    };
    state.scope = scope;
  }
  scope.entries.add(boundary);
  return {
    scope,
    dispose() {
      scope.entries.delete(boundary);
      if (!scope.entries.size) {
        scope.dispose();
        state.scope = undefined;
        releaseState(document, state);
      }
    },
  };
}

function descendants(scope: Boundaries, boundary: Boundary): Boundary[] {
  return Array.from(scope.entries).filter(
    (child) => child !== boundary && composedAncestors(child.element).includes(boundary.element),
  );
}

// Lit owns the light-DOM content before its first render assigns the slot.
export const dialogContentHost = Symbol.for('@labpics/ui/dialog-content-host:1');

function hasClosedAncestor(element: HTMLElement, scope: Boundaries): boolean {
  const ancestors = composedAncestors(element).slice(1);
  // A Sheet can still be in the top layer for its exit and reversal gesture.
  for (const boundary of scope.entries) {
    if (
      boundary.element.localName === 'dialog' &&
      !boundary.requested() &&
      ancestors.includes(boundary.element)
    )
      return true;
  }
  return ancestors.some((parent) => {
    if (parent.matches('dialog:not([open])')) return true;
    const host = parent.parentElement as (Element & { [dialogContentHost]?: true }) | null;
    return parent.slot === 'content' && !parent.assignedSlot && host?.[dialogContentHost] === true;
  });
}

function lockScroll(document: Document): () => void {
  const style = document.documentElement.style;
  const state = stateFor(document);
  let lock = state.scrollLock;
  if (!lock) {
    lock = {
      count: 0,
      value: style.getPropertyValue('overflow'),
      priority: style.getPropertyPriority('overflow'),
    };
    state.scrollLock = lock;
    style.setProperty('overflow', 'hidden');
  }
  lock.count++;
  return () => {
    if (--lock.count > 0) return;
    state.scrollLock = undefined;
    releaseState(document, state);
    if (style.getPropertyValue('overflow') !== 'hidden') return;
    if (lock.value) style.setProperty('overflow', lock.value, lock.priority);
    else style.removeProperty('overflow');
  };
}

/** The native top layer changes paint order, never DOM, theme or form ownership.
 * Accepted state stays authoritative after close() and form method="dialog".
 */
export function mountNativeDialog(
  dialog: HTMLDialogElement,
  options: NativeDialogOptions,
): NativeDialog {
  let disposed = false;
  let present = false;
  let modal = true;
  let currentModal = true;
  let requestedOpen = false;
  let closingEvents = 0;
  let closingVersion = 0;
  let unlock: (() => void) | undefined;
  let outsidePointer: number | undefined;
  let externalFocus: HTMLElement | null = null;
  let exitFocus: HTMLElement | null = null;
  let openingTrigger: HTMLElement | null | undefined;
  const listeners = new AbortController();
  const eventOptions = { signal: listeners.signal };
  const boundary: Boundary = {
    element: dialog,
    interactive: true,
    order: 0,
    requested: () => requestedOpen,
    dismiss() {
      if (!disposed && dialog.open && requestedOpen) options.onDismiss();
    },
    closeFromAncestor() {
      externalFocus = null;
      close(false);
      options.onDismiss();
    },
    suspend() {
      // A reversed ancestor exit resumes this opening, not a fresh autofocus.
      if (dialog.open) externalFocus = focusedInDialog() ?? externalFocus;
      close(false, false);
    },
    reconcile,
  };
  const registration = register(boundary);
  const { scope } = registration;

  const closeDescendants = (notify = true): void => {
    for (const child of descendants(scope, boundary).sort((a, b) => b.order - a.order)) {
      if (child.order || child.requested()) {
        if (notify) child.closeFromAncestor();
        else child.suspend();
      }
    }
  };
  const activeElement = (): Element | null => {
    let element = dialog.ownerDocument.activeElement;
    while (element?.shadowRoot?.activeElement) element = element.shadowRoot.activeElement;
    return element;
  };
  const focusedInDialog = (): HTMLElement | null => {
    const active = activeElement();
    return active instanceof HTMLElement && composedAncestors(active).includes(dialog)
      ? active
      : null;
  };
  const shouldRestoreFocus = (active: Element | null): boolean => {
    const ancestors = composedAncestors(active);
    if (!currentModal)
      return ancestors.includes(dialog) || !active || active === dialog.ownerDocument.body;
    if (ancestors.includes(dialog)) return true;
    const parents = composedAncestors(dialog);
    return !ancestors.some(
      (element) =>
        element !== dialog && !parents.includes(element) && element.matches('dialog:modal'),
    );
  };
  const isOutside = (event: Event): boolean => {
    const content = options.content();
    return !!content && !event.composedPath().includes(content);
  };
  dialog.addEventListener(
    'cancel',
    (event) => {
      if (event.target !== dialog) return;
      event.preventDefault();
      boundary.dismiss();
    },
    eventOptions,
  );
  dialog.ownerDocument.addEventListener(
    'focusin',
    (event) => {
      if (
        !dialog.open ||
        currentModal ||
        !options.closeOnFocusOutside?.() ||
        latest(scope, true) !== boundary
      )
        return;
      const trigger = options.trigger();
      if (
        !event.composedPath().includes(dialog) &&
        (!trigger || !event.composedPath().includes(trigger))
      )
        boundary.dismiss();
    },
    eventOptions,
  );
  dialog.ownerDocument.addEventListener(
    'pointerdown',
    (event) => {
      if (
        !dialog.open ||
        latest(scope, true) !== boundary ||
        options.closeOnInteractOutside?.() === false ||
        (currentModal && !event.composedPath().includes(dialog))
      )
        return;
      const trigger = options.trigger();
      outsidePointer =
        event.isPrimary &&
        event.button === 0 &&
        isOutside(event) &&
        (!trigger || !event.composedPath().includes(trigger))
          ? event.pointerId
          : undefined;
    },
    eventOptions,
  );
  dialog.ownerDocument.addEventListener(
    'pointerup',
    (event) => {
      const outside = event.pointerId === outsidePointer && isOutside(event);
      outsidePointer = undefined;
      if (outside && latest(scope, true) === boundary) boundary.dismiss();
    },
    eventOptions,
  );
  dialog.addEventListener(
    'pointercancel',
    () => {
      outsidePointer = undefined;
    },
    eventOptions,
  );
  dialog.addEventListener(
    'submit',
    (event) => {
      const form = event.target;
      if (!(form instanceof HTMLFormElement)) return;
      const isSlottedForm = () =>
        !form.closest('dialog') &&
        composedAncestors(form).find((element) => element.matches('dialog')) === dialog;
      if (!dialog.open || !isSlottedForm()) return;
      const submitter = (event as SubmitEvent).submitter;
      const version = closingVersion;
      const finish = () => {
        if (
          disposed ||
          event.defaultPrevented ||
          !dialog.open ||
          closingVersion !== version ||
          (submitter?.getAttribute('formmethod') ?? form.method).toLowerCase() !== 'dialog' ||
          !isSlottedForm()
        )
          return;
        const value =
          submitter instanceof HTMLButtonElement || submitter instanceof HTMLInputElement
            ? submitter.value
            : '';
        dialog.close(value);
      };
      // A slotted form has no DOM ancestor dialog. Complete the missing default
      // only after dispatch; a trusted activation can run microtasks between listeners.
      queueMicrotask(() => {
        if (event.eventPhase === Event.NONE) finish();
        else setTimeout(finish, 0);
      });
    },
    // Stopping propagation without preventing default does not veto submission.
    { ...eventOptions, capture: true },
  );
  dialog.addEventListener(
    'beforetoggle',
    (event) => {
      if ((event as ToggleEvent).newState !== 'closed') return;
      closingVersion++;
      // Autofocus can close the dialog before showModal()/show() returns. It
      // still owns one native close, unlike a cancelled opening.
      boundary.order ||= ++scope.nextOrder;
      if (closingEvents) return;
      externalFocus = focusedInDialog();
    },
    eventOptions,
  );
  dialog.addEventListener(
    'close',
    () => {
      if (closingEvents) {
        closingEvents--;
        return;
      }
      if (disposed || dialog.open || !boundary.order) return;
      boundary.order = 0;
      closeDescendants(false);
      unlock?.();
      unlock = undefined;
      options.onDismiss();
      // Rejection may produce no renderer commit. Accepted state is restored in
      // that case; local acceptance updates the boundary before the next paint.
      queueMicrotask(reconcile);
    },
    eventOptions,
  );

  function close(restore: boolean, notifyDescendants = true): void {
    const wasPresent = dialog.open || !!unlock;
    const active = activeElement();
    const restoreFocus = shouldRestoreFocus(active);
    closeDescendants(notifyDescendants);
    if (dialog.open) {
      if (dialog.matches(':popover-open')) dialog.hidePopover();
      closingEvents++;
      dialog.close();
    }
    boundary.order = 0;
    unlock?.();
    unlock = undefined;
    if (!restore || !wasPresent) return;
    const trigger = options.trigger();
    if (restoreFocus) {
      const opener = openingTrigger === undefined ? trigger : openingTrigger;
      if (opener?.isConnected && isFocusable(opener)) {
        opener.focus({ preventScroll: true });
      }
      if (
        openingTrigger !== undefined &&
        trigger !== opener &&
        trigger?.isConnected &&
        isFocusable(trigger)
      ) {
        // Native focus is authoritative: a slot's inert ancestor can reject
        // the opener. Keep meaningful focus, including showModal's return.
        const restored = activeElement();
        if (
          !restored ||
          restored === dialog.ownerDocument.body ||
          composedAncestors(restored).includes(dialog)
        )
          trigger.focus({ preventScroll: true });
      }
    } else if (
      !currentModal &&
      active instanceof HTMLElement &&
      active !== trigger &&
      active.isConnected &&
      activeElement() === trigger &&
      isFocusable(active)
    ) {
      // WebKit and Firefox may return to the opener even after focus left the
      // non-modal dialog. Only undo that jump, never a move to a third control.
      active.focus({ preventScroll: true });
    }
  }

  function reconcile(): void {
    if (disposed) return;
    if (!present || hasClosedAncestor(dialog, scope)) {
      close(!present);
      return;
    }
    if (dialog.open && modal !== currentModal) close(false);
    currentModal = modal;
    // close() clears open now but queues its event. Until then the active layer
    // still owns this opening; a render must not present it a second time.
    if (dialog.open || boundary.order || !dialog.isConnected) return;
    if (modal) {
      dialog.removeAttribute('popover');
      dialog.showModal();
    } else {
      dialog.popover = 'manual';
      dialog.show();
    }
    // A cancelled beforetoggle never enters the stack or locks the page.
    if (!dialog.open) return;
    if (modal) unlock = lockScroll(dialog.ownerDocument);
    else dialog.showPopover();
    boundary.order = ++scope.nextOrder;
    // React commits child effects first. Children wait for their native
    // ancestor and then enter above it, following the actual composed tree.
    for (const child of descendants(scope, boundary)) child.reconcile();
    const retainedFocus =
      requestedOpen &&
      externalFocus?.isConnected &&
      composedAncestors(externalFocus).includes(dialog) &&
      isFocusable(externalFocus) &&
      latest(scope, true) === boundary
        ? externalFocus
        : null;
    if (retainedFocus) retainedFocus.focus({ preventScroll: true });
    else if (options.initialFocus)
      queueMicrotask(() => {
        if (disposed || !dialog.open || !requestedOpen || latest(scope, true) !== boundary) return;
        const target = options.initialFocus?.();
        if (target?.isConnected && composedAncestors(target).includes(dialog))
          target.focus({ preventScroll: true });
      });
    externalFocus = null;
  }

  return {
    update(nextPresent, nextModal, open, openedFrom) {
      if (open && !requestedOpen && !dialog.open) openingTrigger = openedFrom;
      const wasExiting = present && !requestedOpen;
      present = nextPresent;
      modal = nextModal;
      requestedOpen = open;
      if (!requestedOpen) externalFocus = null;
      const exiting = present && !requestedOpen;
      if (exiting && !wasExiting) {
        exitFocus = focusedInDialog();
        closeDescendants(false);
        // Chromium can retain a newly inert control as the keyboard target until paint.
        focusedInDialog()?.blur();
      } else if (!exiting && wasExiting) {
        if (present && dialog.open) {
          // A reversed exit never calls showModal again to place focus.
          for (const child of descendants(scope, boundary)) child.reconcile();
          const active = activeElement();
          if (
            latest(scope) === boundary &&
            (!active || active === dialog || active === dialog.ownerDocument.body)
          ) {
            const target =
              exitFocus?.isConnected &&
              composedAncestors(exitFocus).includes(dialog) &&
              isFocusable(exitFocus)
                ? exitFocus
                : dialog;
            target.focus({ preventScroll: true });
          }
        }
        exitFocus = null;
      }
      reconcile();
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      listeners.abort();
      close(dialog.isConnected);
      registration.dispose();
    },
  };
}

/** Hints and lists share the stack; their component retains its focus behavior. */
export function mountNativePopover(
  element: HTMLElement,
  onDismiss: (restoreFocus?: false) => void,
  options: { interactive?: boolean; anchor?: () => HTMLElement | null } = {},
): NativePopover {
  let disposed = false;
  let requestedOpen = false;
  let watchedAnchor: HTMLElement | null = null;
  let anchorObserver: IntersectionObserver | undefined;
  const boundary: Boundary = {
    element,
    interactive: options.interactive ?? false,
    order: 0,
    requested: () => requestedOpen,
    dismiss: onDismiss,
    suspend: hide,
    closeFromAncestor() {
      hide();
      onDismiss();
    },
    reconcile,
  };
  const registration = register(boundary);
  element.popover = 'manual';
  function observeAnchor(anchor: HTMLElement | null): void {
    if (anchor === watchedAnchor) return;
    watchedAnchor = anchor;
    anchorObserver?.disconnect();
    anchorObserver = undefined;
    const Observer = anchor?.ownerDocument.defaultView?.IntersectionObserver;
    if (!anchor || !Observer) return;
    anchorObserver = new Observer(
      (entries, observer) => {
        if (observer !== anchorObserver || entries.at(-1)?.intersectionRatio !== 0) return;
        // A detached menu must not take over scrolling or reclaim focus already moved elsewhere.
        if (!element.matches(':focus-within') && !anchor.matches(':focus')) return;
        observer.disconnect();
        onDismiss(false);
        // A synchronous consumer handoff owns focus; otherwise keep the control's tab position.
        const active = anchor.ownerDocument.activeElement;
        if (
          anchor.isConnected &&
          (!active || active === anchor.ownerDocument.body || element.matches(':focus-within'))
        )
          anchor.focus({ preventScroll: true });
      },
      // A shared edge can remain intersecting at zero area.
      { threshold: Number.EPSILON },
    );
    anchorObserver.observe(anchor);
  }
  function hide(): void {
    observeAnchor(null);
    boundary.order = 0;
    if (element.matches(':popover-open')) element.hidePopover();
  }
  function reconcile(): void {
    if (disposed) return;
    if (!requestedOpen || hasClosedAncestor(element, registration.scope)) {
      hide();
      return;
    }
    if (!element.isConnected) return;
    if (!element.matches(':popover-open')) {
      element.showPopover();
      boundary.order = ++registration.scope.nextOrder;
    }
    observeAnchor(options.anchor?.() ?? null);
  }
  return {
    update(open) {
      requestedOpen = open;
      reconcile();
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      hide();
      registration.dispose();
    },
  };
}
