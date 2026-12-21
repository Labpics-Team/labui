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
  const binding = useRef<{ native: HTMLInputElement; formRoot: Node; dispose(): void }>();
  useClientLayoutEffect(() => {
    current.current = { reset, setFieldsetDisabled };
    const native = input.current;
    const formRoot = native?.getRootNode();
    if (binding.current?.native === native && binding.current.formRoot === formRoot) return;
    binding.current?.dispose();
    binding.current = undefined;
    if (!native || !formRoot) return;
    const document = native.ownerDocument;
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
    // Reset stays inside its tree. Keep the document path for a mounted app
    // moved out of a shadow root before its next render.
    document.addEventListener('reset', onReset, true);
    if (formRoot !== document) formRoot.addEventListener('reset', onReset, true);
    // Native input (including Zag's input synchronization) supersedes reset.
    const root = native.closest('[data-part="root"]') ?? native;
    root.addEventListener('input', cancel);
    binding.current = {
      native,
      formRoot,
      dispose() {
        cancel();
        observer.disconnect();
        document.removeEventListener('reset', onReset, true);
        if (formRoot !== document) formRoot.removeEventListener('reset', onReset, true);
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

export function syncRadioForm(
  inputs: HTMLInputElement[],
  value: string | null,
  required: boolean,
): HTMLInputElement[] {
  for (const input of inputs) input.checked = input.value === value;
  const enabled = inputs.filter((input) => !input.matches(':disabled'));
  const missing = required && !enabled.some((input) => input.checked);
  for (const input of inputs)
    input.setCustomValidity(missing && enabled.includes(input) ? 'Выберите один вариант.' : '');
  return enabled;
}

export { useClientLayoutEffect };
