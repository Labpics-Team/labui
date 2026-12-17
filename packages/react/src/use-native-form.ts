'use client';

import { type RefObject, useEffect, useLayoutEffect, useRef } from 'react';

const useClientLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

/** Native form reset is cancellable; wait for its default action and discard a
 * pending reset if a newer input or unmount takes its place. Read form ownership
 * at dispatch time, so changing the HTML form attribute does not leave a listener
 * on the old form. Fieldset state uses every ancestor and its first legend.
 */
export function useNativeForm(
  input: RefObject<HTMLInputElement>,
  reset: () => void,
  setFieldsetDisabled: (disabled: boolean) => void,
): void {
  const current = useRef({ reset, setFieldsetDisabled });
  const binding = useRef<{ native: HTMLInputElement; dispose(): void }>();
  useClientLayoutEffect(() => {
    current.current = { reset, setFieldsetDisabled };
    const native = input.current;
    if (binding.current?.native === native) return;
    binding.current?.dispose();
    binding.current = undefined;
    if (!native) return;
    // A native reset bubbles only within the form's own tree.
    const formRoot = native.getRootNode();
    const fieldsets: HTMLFieldSetElement[] = [];
    for (let parent = native.parentElement; parent; parent = parent.parentElement) {
      if (parent.tagName === 'FIELDSET') fieldsets.push(parent as HTMLFieldSetElement);
    }
    const updateDisabled = () =>
      current.current.setFieldsetDisabled(
        fieldsets.some((fieldset) => {
          const legend = Array.from(fieldset.children).find((child) => child.tagName === 'LEGEND');
          return fieldset.disabled && !legend?.contains(native);
        }),
      );
    updateDisabled();
    const observer = new MutationObserver(updateDisabled);
    for (const fieldset of fieldsets)
      observer.observe(fieldset, {
        attributes: true,
        attributeFilter: ['disabled'],
        childList: true,
      });
    let task: ReturnType<typeof setTimeout> | undefined;
    const cancel = () => {
      clearTimeout(task);
      task = undefined;
    };
    const onReset = (event: Event) => {
      // Dispatch can clear event.target when the form is inside a shadow tree.
      const form = native.form;
      if (!form || event.target !== form) return;
      cancel();
      task = setTimeout(() => {
        task = undefined;
        if (!event.defaultPrevented && native.isConnected && form === native.form)
          current.current.reset();
      }, 0);
    };
    formRoot.addEventListener('reset', onReset, true);
    // Native input (including Zag's input synchronization) supersedes reset.
    const root = native.closest('[data-part="root"]') ?? native;
    root.addEventListener('input', cancel);
    binding.current = {
      native,
      dispose() {
        cancel();
        observer.disconnect();
        formRoot.removeEventListener('reset', onReset, true);
        root.removeEventListener('input', cancel);
      },
    };
  });
  useClientLayoutEffect(
    () => () => {
      binding.current?.dispose();
      binding.current = undefined;
    },
    [],
  );
}

export { useClientLayoutEffect };
