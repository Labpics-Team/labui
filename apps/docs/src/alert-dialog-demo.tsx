/** The source composition, with explicit application acceptance in both renderers. */
import '@labpics/ui-core/alert-dialog';
import { AlertDialog } from '@labpics/ui-react/alert-dialog';
import { Button } from '@labpics/ui-react/button';
import { StrictMode, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { wireThemeSwitch } from './theme-switch.js';

wireThemeSwitch();
const lit = document.querySelector('lab-alert-dialog');
if (lit) {
  lit.addEventListener('open-change', (event) => {
    lit.open = (event as CustomEvent<{ open: boolean }>).detail.open;
  });
  lit.addEventListener('confirm', () => {
    lit.open = false;
  });
}

function Example() {
  const [open, setOpen] = useState(false);
  return (
    <span data-testid="react-alert">
      <AlertDialog
        open={open}
        onOpenChange={setOpen}
        onConfirm={() => setOpen(false)}
        heading="Are you absolutely sure?"
        description="This action cannot be undone. This will permanently delete your account and remove your data from our servers."
        confirmLabel="Continue"
        cancelLabel="Cancel"
        trigger={({ props, ref }) => (
          <Button {...props} ref={ref}>
            Open alert
          </Button>
        )}
      />
    </span>
  );
}
const mount = document.querySelector<HTMLElement>('#react-root');
if (!mount) throw new Error('Missing #react-root mount node in alert-dialog.html');
createRoot(mount).render(
  <StrictMode>
    <Example />
  </StrictMode>,
);
