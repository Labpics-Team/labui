/*
 * Tags Input parity demo — the React half.
 *
 * Mounts the native-React <TagsInput> with the SAME specimens as the Lit `<lab-tags-input>`
 * markup in tags-input.html, so the Playwright suite can drive each renderer's machine
 * (Enter adds, Backspace removes, the chip × removes, navigation) and read both renderers'
 * computed styles (visual parity, ADR-0001) and the SAME field-a11y wiring.
 *
 * The change specimen saves immediately from the callback. Its receipt shows what
 * the native form submitted alongside what the callback received.
 *
 * It registers the Lit element (side-effect import) and wires the theme switcher, so the
 * page carries both renderers under one [data-theme].
 */
import '@labpics/ui-core/tags-input';
import { TagsInput } from '@labpics/ui-react/tags-input';
import { StrictMode, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { wireThemeSwitch } from './theme-switch.js';

wireThemeSwitch();

/** Show the actual form submission, including required validation, on each change. */
function TagsInputWithEventReadout(): React.ReactNode {
  const form = useRef<HTMLFormElement>(null);
  const [proposal, setProposal] = useState<string[]>([]);
  const [saved, setSaved] = useState<string[]>([]);
  return (
    <form
      data-testid="react-tags-event"
      ref={form}
      onSubmit={(event) => {
        event.preventDefault();
        const value = new FormData(event.currentTarget).get('tags') as string;
        setSaved((history) => [...history, value]);
      }}
    >
      <TagsInput
        label="Tags"
        name="tags"
        required
        placeholder="Add a tag…"
        onValueChange={(value) => {
          setProposal(value);
          form.current?.requestSubmit();
        }}
      />
      <output data-testid="react-tags-event-value" data-change={JSON.stringify(proposal)}>
        {saved.join(' | ')}
      </output>
    </form>
  );
}

const mount = document.querySelector<HTMLElement>('#react-root');
if (!mount) throw new Error('Missing #react-root mount node in tags-input.html');

// Test ids ride on wrappers (the TagsInput owns its prop API — no passthrough). The spec
// targets the `[data-lab-tags-input]` field inside each wrapper.
createRoot(mount).render(
  <StrictMode>
    <span data-testid="react-neutral">
      <TagsInput
        label="Tags"
        placeholder="Add a tag…"
        helper="Press Enter or comma to add a tag."
        defaultValue={['design', 'system']}
      />
    </span>
    <span data-testid="react-invalid">
      <TagsInput
        type="danger"
        invalid
        label="Tags"
        placeholder="Add a tag…"
        error="Too many tags."
        defaultValue={['one', 'two']}
      />
    </span>
    <span data-testid="react-required">
      <TagsInput label="Keywords" required placeholder="Add a keyword…" />
    </span>
    <span data-testid="react-disabled">
      <TagsInput label="Locked" disabled defaultValue={['fixed']} />
    </span>
    <span data-testid="react-size-s">
      <TagsInput size="s" label="Small" defaultValue={['a']} />
    </span>
    <span data-testid="react-size-l">
      <TagsInput size="l" label="Large" defaultValue={['a']} />
    </span>
    <span data-testid="react-duplicates">
      <TagsInput label="Duplicates" allowDuplicates defaultValue={['dup', 'dup', 'solo']} />
    </span>
    <TagsInputWithEventReadout />
  </StrictMode>,
);
