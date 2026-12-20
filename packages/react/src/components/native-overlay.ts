'use client';

import {
  type NativeDialog,
  type NativeDialogOptions,
  type NativePopover,
  mountNativeDialog,
  mountNativePopover,
} from '@labpics/ui-core/dialog/shared';
import {
  type RefCallback,
  type RefObject,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
} from 'react';
import './native-overlay.css';

const useClientLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

interface DialogOptions extends NativeDialogOptions {
  present: boolean;
  modal: boolean;
  open: boolean;
  takeOpeningTrigger?(): HTMLElement | null;
}

/** React supplies DOM and accepted state; Core is the only focus/dismiss executor. */
export function useNativeDialog(
  options: DialogOptions,
  contentRef: RefCallback<HTMLElement>,
): RefCallback<HTMLDialogElement> {
  const element = useRef<HTMLDialogElement | null>(null);
  const current = useRef(options);
  const binding = useRef<{ node: HTMLDialogElement; boundary: NativeDialog }>();
  const ref = useCallback(
    (node: HTMLDialogElement | null) => {
      element.current = node;
      contentRef(node);
    },
    [contentRef],
  );
  useClientLayoutEffect(() => {
    current.current = options;
    const node = element.current;
    if (binding.current?.node !== node) {
      binding.current?.boundary.dispose();
      binding.current = undefined;
      if (node)
        binding.current = {
          node,
          boundary: mountNativeDialog(node, {
            content: () => current.current.content(),
            trigger: () => current.current.trigger(),
            initialFocus: () => current.current.initialFocus?.() ?? null,
            closeOnInteractOutside: () => current.current.closeOnInteractOutside?.() ?? true,
            closeOnFocusOutside: () => current.current.closeOnFocusOutside?.() ?? false,
            onDismiss: () => current.current.onDismiss(),
          }),
        };
    }
    binding.current?.boundary.update(
      options.present,
      options.modal,
      options.open,
      options.takeOpeningTrigger?.(),
    );
  });
  useClientLayoutEffect(
    () => () => {
      binding.current?.boundary.dispose();
      binding.current = undefined;
    },
    [],
  );
  return ref;
}

/** Hints and lists retain their DOM scope and component-specific focus behavior. */
export function useNativePopover(
  open: boolean,
  onDismiss: (restoreFocus?: false) => void,
  interactive = false,
  anchor?: RefObject<HTMLElement | null>,
) {
  const element = useRef<HTMLDivElement>(null);
  const current = useRef(onDismiss);
  const binding = useRef<{ node: HTMLDivElement; boundary: NativePopover }>();
  useClientLayoutEffect(() => {
    current.current = onDismiss;
    const node = element.current;
    if (binding.current?.node !== node) {
      binding.current?.boundary.dispose();
      binding.current = undefined;
      if (node)
        binding.current = {
          node,
          boundary: mountNativePopover(node, (restoreFocus) => current.current(restoreFocus), {
            interactive,
            anchor: () => anchor?.current ?? null,
          }),
        };
    }
    binding.current?.boundary.update(open);
  });
  useClientLayoutEffect(
    () => () => {
      binding.current?.boundary.dispose();
      binding.current = undefined;
    },
    [],
  );
  return element;
}
