import { scope } from '@labpics/motion';
import { motionSemanticRuntime } from '@labpics/ui-tokens';
export * from './contract.js';

export interface SelectionMotion {
  update(): void;
  dispose(): void;
}

/** Native inputs own state. Motion only reveals the authored selected mark. */
export function mountSelectionMotion(root: HTMLElement, input: HTMLInputElement): SelectionMotion {
  const motion = scope(root);
  let last: boolean | undefined;
  let disposed = false;
  function update(): void {
    if (disposed) return;
    const selected = input.checked || input.indeterminate;
    if (selected === last) return;
    if (last === undefined) root.style.setProperty('--_selection-reveal', selected ? '1' : '0');
    else {
      const playback = motion.animate(
        root,
        { '--_selection-reveal': selected ? 1 : 0 },
        {
          duration: motionSemanticRuntime.transition.durationMs,
          reducedMotion: 'user',
        },
      );
      void playback.finished.catch((error: unknown) => {
        if (!disposed)
          root.dispatchEvent(
            new CustomEvent('motion-error', { detail: { error }, bubbles: true, composed: true }),
          );
      });
    }
    last = selected;
  }
  update();
  return {
    update,
    dispose() {
      disposed = true;
      motion.dispose();
      root.style.removeProperty('--_selection-reveal');
    },
  };
}

/** Reconcile reset after default handling; a later native input supersedes it. */
export function listenSelectionReset(
  control: HTMLInputElement | HTMLFieldSetElement,
  reset: (inputInFlight?: boolean) => void,
  selection: EventTarget = control,
  observeReset?: (accepted: () => boolean) => ((inputInFlight?: boolean) => void) | undefined,
): () => void {
  // A fieldset survives an option reload and its native form owner can change.
  const followsOwner = control.localName === 'fieldset';
  const resetTarget = followsOwner ? control.getRootNode() : control.form;
  const tasks = new Map<
    ReturnType<typeof setTimeout>,
    { event: Event; finish(inputInFlight?: boolean): void }
  >();
  const onInput = (): void => {
    for (const [task, pending] of tasks) {
      if (followsOwner && pending.event.eventPhase !== Event.NONE) continue;
      clearTimeout(task);
      tasks.delete(task);
      // Reconcile the accepted Reset before deriving the new input, without rewriting that input.
      pending.finish(followsOwner ? true : undefined);
    }
  };
  const onReset = (event: Event): void => {
    const owner = control.form;
    if (followsOwner && (owner !== event.target || !event.isTrusted)) return;
    const accepted = () =>
      event.eventPhase === Event.NONE &&
      !event.defaultPrevented &&
      control.isConnected &&
      (!followsOwner || control.form === owner);
    const finish =
      observeReset?.(accepted) ??
      ((inputInFlight?: boolean) => {
        if (inputInFlight !== undefined && accepted()) reset(inputInFlight);
      });
    const task = setTimeout(() => {
      tasks.delete(task);
      finish(false);
    }, 0);
    tasks.set(task, { event, finish });
  };
  resetTarget?.addEventListener('reset', onReset, followsOwner);
  selection.addEventListener('input', onInput, true);
  return () => {
    for (const [task, pending] of tasks) {
      clearTimeout(task);
      pending.finish();
    }
    tasks.clear();
    resetTarget?.removeEventListener('reset', onReset, followsOwner);
    selection.removeEventListener('input', onInput, true);
  };
}
