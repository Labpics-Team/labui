import { type NativeDialog, mountNativeDialog } from '../dialog/native.js';

export interface CalendarPopup {
  update(open: boolean): void;
  dispose(): void;
}

/** Top-layer popup keeps the calendar in its original tree and restores its trigger. */
export function mountCalendarPopup(
  dialog: HTMLDialogElement,
  trigger: () => HTMLElement | null,
  onDismiss: () => void,
): CalendarPopup {
  const boundary: NativeDialog = mountNativeDialog(dialog, {
    content: () => dialog.querySelector('[data-lab-calendar]'),
    trigger,
    closeOnFocusOutside: () => true,
    onDismiss,
  });
  let previous = false;
  return {
    update(open) {
      boundary.update(open, false, open);
      if (open && !previous)
        dialog
          .querySelector<HTMLElement>('.lab-calendar-day[tabindex="0"]')
          ?.focus({ preventScroll: true });
      previous = open;
    },
    dispose() {
      boundary.dispose();
    },
  };
}
