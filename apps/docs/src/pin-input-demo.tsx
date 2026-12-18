/*
 * Pin Input parity demo — the React half.
 *
 * Mounts the native-React <PinInput> with the SAME specimens as the Lit `<lab-pin-input>`
 * markup in pin-input.html, so the Playwright suite can drive each renderer's machine
 * (typing → focus auto-advance, paste-fill, masking, complete) and read both renderers'
 * computed styles (visual parity, ADR-0001) and the SAME field-a11y wiring.
 *
 * The event specimen submits a verification form directly from onValueComplete so
 * the suite can read back the code actually sent by the browser.
 *
 * It registers the Lit element (side-effect import) and wires the theme switcher, so the
 * page carries both renderers under one [data-theme].
 */
import '@labpics/ui-core/pin-input';
import { PinInput } from '@labpics/ui-react/pin-input';
import { StrictMode, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { wireThemeSwitch } from './theme-switch.js';

wireThemeSwitch();

/** Complete the ordinary verification form as soon as the code is ready. */
function PinInputWithEventReadout(): React.ReactNode {
  const form = useRef<HTMLFormElement>(null);
  const [submitted, setSubmitted] = useState<string[]>([]);
  const review = new URLSearchParams(location.search).has('review');
  return (
    <form
      ref={form}
      data-testid="react-pin-event"
      onSubmit={(event) => {
        event.preventDefault();
        const code = String(new FormData(event.currentTarget).get('code'));
        setSubmitted((entries) => [...entries, code]);
      }}
    >
      <PinInput
        label="Verification code"
        name="code"
        count={4}
        defaultValue={review ? ['1', '2', '8', '6'] : undefined}
        readOnly={review}
        required
        onValueComplete={(_value, code) => {
          if (!form.current) return;
          form.current.dataset.completed = code;
          form.current.requestSubmit();
        }}
      />
      <output data-testid="react-pin-event-value">{submitted.join(', ')}</output>
    </form>
  );
}

const mount = document.querySelector<HTMLElement>('#react-root');
if (!mount) throw new Error('Missing #react-root mount node in pin-input.html');

// Test ids ride on wrappers (the PinInput owns its prop API — no passthrough). The spec
// targets the `[data-lab-pin-input]` field inside each wrapper.
createRoot(mount).render(
  <StrictMode>
    <span data-testid="react-neutral">
      <PinInput label="Verification code" count={4} helper="Enter the 4-digit code." />
    </span>
    <span data-testid="react-invalid">
      <PinInput
        type="danger"
        invalid
        label="Verification code"
        count={4}
        error="That code is incorrect."
      />
    </span>
    <span data-testid="react-masked">
      <PinInput label="PIN" count={4} mask />
    </span>
    <span data-testid="react-required">
      <PinInput label="Code" count={4} required />
    </span>
    <span data-testid="react-alphabetic">
      <PinInput label="Invite code" count={4} valueType="alphabetic" />
    </span>
    <span data-testid="react-alphanumeric">
      <PinInput label="Invite code" count={4} valueType="alphanumeric" />
    </span>
    <span data-testid="react-disabled">
      <PinInput label="Locked" count={4} disabled />
    </span>
    <span data-testid="react-size-s">
      <PinInput size="s" label="Small" count={4} />
    </span>
    <span data-testid="react-size-l">
      <PinInput size="l" label="Large" count={4} />
    </span>
    <PinInputWithEventReadout />
  </StrictMode>,
);
