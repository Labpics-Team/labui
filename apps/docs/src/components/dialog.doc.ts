/** Live dialog examples; slots remain in the consumer tree. */
import '@labpics/ui-core/dialog';
import type { ComponentDoc } from '../template/component-doc.js';

/** Build a real `<lab-dialog>` with the given attribute map applied. The default slot
 * becomes the trigger; a slot="content" child is the dialog body (kept in the content slot). */
function makeDialog(attrs: Readonly<Record<string, string | boolean>>): HTMLElement {
  const el = document.createElement('lab-dialog');
  el.append(document.createTextNode('Open dialog'));
  const body = document.createElement('div');
  body.setAttribute('slot', 'content');
  body.textContent =
    'This task owns the screen until it is finished or dismissed. Tab cycles within the dialog; Escape or an outside click closes it.';
  el.append(body);
  el.setAttribute('heading', 'Dialog');
  el.setAttribute('description', 'A blocking task surface.');
  for (const [key, value] of Object.entries(attrs)) {
    if (value === false) continue;
    if (value === true) {
      el.setAttribute(key, '');
    } else {
      el.setAttribute(key, String(value));
    }
  }
  return el;
}

export const dialogDoc: ComponentDoc = {
  slug: 'dialog',
  order: 11,
  tag: 'lab-dialog',
  title: 'Dialog',
  summary:
    'A centered task surface with a scrim, keyboard dismissal and focus return. Native dialog modality in both renderers includes nested controls and keeps the original DOM, forms and local theme inheritance. Both accept controlled open or local defaultOpen state.',
  status: { kind: 'stable' },

  statesMatrix: {
    axes: [
      {
        name: 'Size',
        attribute: 'size',
        options: [
          { label: 'S', value: 's' },
          { label: 'M', value: 'm' },
          { label: 'L', value: 'l' },
        ],
      },
      {
        name: 'Modal',
        attribute: 'modal',
        options: [
          { label: 'Modal', value: 'true' },
          { label: 'Non-modal', value: 'false' },
        ],
      },
    ],
    make: makeDialog,
  },

  anatomy: [
    {
      index: 1,
      name: 'Trigger',
      description:
        'The Zag trigger element — a real <button> in the element shadow root. The machine spreads aria-haspopup="dialog", aria-controls, aria-expanded, the toggle handler and focus restoration here.',
    },
    {
      index: 2,
      name: 'Top-layer dialog',
      description:
        'A native dialog in the component shadow root. The browser lifts it into the top layer while its DOM, CSS inheritance and slots remain at the call site.',
    },
    {
      index: 3,
      name: 'Backdrop (modal)',
      description:
        'A scrim shown only when modal && open. Reads --lab-bg-overlay-base at --lab-z-modal-underlay. The machine already blocks outside interaction; the scrim is the visual signal.',
    },
    {
      index: 4,
      name: 'Positioner',
      description:
        'A viewport-filling flex frame that centers the panel (a dialog is not anchored to its trigger, so there is no Floating UI). Gated hidden while closed so it never intercepts pointer events.',
    },
    {
      index: 5,
      name: 'Content (dialog)',
      description:
        'The panel — role="dialog", tabindex=-1, hidden until open, aria-modal when modal. The raised surface (--lab-bg-secondary + --lab-label-primary) with a --lab-border-soft hairline, --lab-fx-shadow-major lift, layered at --lab-z-modal.',
    },
    {
      index: 6,
      name: 'Heading / description',
      description:
        'Optional title and description elements. When present (and detected by the machine), it wires aria-labelledby / aria-describedby on the dialog from their ids.',
    },
    {
      index: 7,
      name: 'Body',
      description:
        'The content slot retains the original consumer nodes, including dynamic additions, listeners and framework ownership.',
    },
    {
      index: 8,
      name: 'Close trigger',
      description:
        'Optional built-in close button (closable, default on). The machine wires its click handler to dismiss and restore focus to the trigger.',
    },
  ],

  meaning: {
    purpose:
      'A dialog focuses a self-contained task: a form, a confirmation with details, or a short flow. It dims the page, contains document focus and returns focus on close. Project content normally; native modality includes slotted controls. Use AlertDialog when an outside click must not dismiss a decision.',
    dos: [
      'Use for a self-contained, blocking task that owns the screen until done or dismissed.',
      'Let the machine own focus — it moves focus into the panel on open and restores it to the trigger on close.',
      'Give the dialog a heading and description so the machine can wire aria-labelledby / aria-describedby.',
      'Project interactive controls through slot="content"; their original DOM and focus order are preserved.',
    ],
    donts: [
      "Don't use it for a passive hint (tooltip) or a compact anchored panel (popover).",
      "Don't re-implement dismiss, scroll-lock or focus return by hand; the machine owns Escape, outside-click, scroll-lock and restore-focus.",
      "Don't rely on outside-click to confirm a destructive decision — use the Alert-Dialog, which refuses outside-click dismissal.",
      "Don't set modal=false for a task that must block the page; non-modal is for a light, dismissable panel only.",
    ],
  },

  liveExample: {
    make: () => makeDialog({ size: 'm' }),
    controls: [
      {
        kind: 'select',
        label: 'Size',
        attribute: 'size',
        options: [
          { label: 'S', value: 's' },
          { label: 'M', value: 'm' },
          { label: 'L', value: 'l' },
        ],
      },
      {
        kind: 'select',
        label: 'Modal',
        attribute: 'modal',
        options: [
          { label: 'Modal', value: 'true' },
          { label: 'Non-modal', value: 'false' },
        ],
      },
      { kind: 'toggle', label: 'Closable', attribute: 'closable' },
    ],
  },

  api: {
    props: [
      {
        name: 'open',
        type: 'boolean | null',
        default: 'null (Lit); undefined (React)',
        description:
          'Explicit Boolean controls visibility. Omit it for local state; open-change proposes a change and never overwrites a controlled value.',
      },
      {
        name: 'defaultOpen',
        type: 'boolean',
        default: 'false',
        description: 'Initial visibility for local state; default-open in HTML.',
      },
      {
        name: 'currentOpen',
        type: 'boolean (read-only, Lit)',
        description: 'The accepted current visibility.',
      },
      {
        name: 'size',
        type: "'s' | 'm' | 'l'",
        default: "'m'",
        description: 'Control size — drives panel width band and padding.',
      },
      {
        name: 'modal',
        type: 'boolean',
        default: 'true',
        description:
          'Modal focus containment, document scroll lock and scrim. HTML modal="false" selects non-modal behavior; property/React modal is Boolean.',
      },
      {
        name: 'closable',
        type: 'boolean',
        default: 'true',
        description: 'Render a built-in close button wired to the machine.',
      },
      {
        name: 'heading',
        type: 'string',
        description: 'Optional dialog heading — wires aria-labelledby on the content.',
      },
      {
        name: 'description',
        type: 'string',
        description: 'Optional dialog description — wires aria-describedby on the content.',
      },
    ],
    events: [
      {
        name: 'open-change',
        description:
          'CustomEvent<{ open: boolean }> requests a visibility change. Local mode applies it; controlled mode waits for the consumer to update open.',
      },
    ],
    slots: [
      {
        name: 'trigger',
        description:
          'One native button with type="button", or one LabButton. React uses trigger={({props, ref}) => <Button {...props} ref={ref}>Open</Button>}. Forward both props and ref; keep the label noninteractive.',
      },
      {
        name: '(default)',
        description: 'The trigger content — wrapped in the accessible trigger button.',
      },
      {
        name: 'content',
        description:
          'The dialog body; nodes stay in their content slot and remain dynamically updateable.',
      },
    ],
  },
};
