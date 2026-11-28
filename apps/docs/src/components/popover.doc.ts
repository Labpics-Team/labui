/** Live popover examples; slots remain in the consumer tree. */
import '@labpics/ui-core/popover';
import type { ComponentDoc } from '../template/component-doc.js';

/** Build a real `<lab-popover>` with the given attribute map applied. The default
 * slot becomes the trigger; a slot="content" child is the panel body. */
function makePopover(attrs: Readonly<Record<string, string | boolean>>): HTMLElement {
  const el = document.createElement('lab-popover');
  el.append(document.createTextNode('Open settings'));
  const panel = document.createElement('div');
  panel.setAttribute('slot', 'content');
  panel.textContent =
    'This panel applies its setting immediately and dismisses on outside-click or Escape.';
  el.append(panel);
  el.setAttribute('heading', 'Settings');
  el.setAttribute('closable', '');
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

export const popoverDoc: ComponentDoc = {
  slug: 'popover',
  order: 10,
  tag: 'lab-popover',
  title: 'Popover',
  summary:
    'An interactive panel anchored to a trigger, opened by click. Zag supplies accepted state, accessible bindings and dynamic positioning. The shared native top-layer boundary owns focus, ordered Escape, outside dismissal and optional modality. The panel retains its DOM, theme and form ancestry in both renderers.',
  status: { kind: 'stable' },

  statesMatrix: {
    axes: [
      {
        name: 'Placement',
        attribute: 'placement',
        options: [
          { label: 'Top', value: 'top' },
          { label: 'Right', value: 'right' },
          { label: 'Bottom', value: 'bottom' },
          { label: 'Left', value: 'left' },
        ],
      },
      {
        name: 'Size',
        attribute: 'size',
        options: [
          { label: 'S', value: 's' },
          { label: 'M', value: 'm' },
          { label: 'L', value: 'l' },
        ],
      },
    ],
    make: makePopover,
  },

  anatomy: [
    {
      index: 1,
      name: 'Trigger',
      description:
        'The Zag trigger element — a real <button>. The machine spreads aria-haspopup="dialog", aria-controls, aria-expanded, the toggle handler and focus restoration here.',
    },
    {
      index: 2,
      name: 'Backdrop (modal)',
      description:
        'A scrim shown only when modal && open. Reads --lab-bg-overlay-base at --lab-z-modal-underlay. The machine already blocks outside interaction; the scrim is the visual signal.',
    },
    {
      index: 3,
      name: 'Positioner',
      description:
        'The Zag positioner. Floating UI writes --x / --y here (fixed coordinates in the native top layer) and mirrors the content z-index into --z-index.',
    },
    {
      index: 4,
      name: 'Content (dialog)',
      description:
        'The floating panel — role="dialog", tabindex=-1, hidden until open, aria-modal when modal. The raised surface (--lab-bg-secondary + --lab-label-primary) with a --lab-border-soft hairline, --lab-fx-shadow-major lift, layered at --lab-z-dropdown / --lab-z-modal.',
    },
    {
      index: 5,
      name: 'Heading / description',
      description:
        'Optional title and description elements. When present, the machine wires aria-labelledby / aria-describedby on the dialog from their ids.',
    },
    {
      index: 6,
      name: 'Close trigger',
      description:
        'Optional built-in close button (closable). The machine wires its click handler to dismiss and restore focus to the trigger.',
    },
    {
      index: 7,
      name: 'Arrow',
      description:
        'The optional Zag arrow + tip; the tip inherits --arrow-background (the same raised surface) so it fuses to the panel edge.',
    },
  ],

  meaning: {
    purpose:
      'A popover is an interactive panel for a compact task next to its trigger. It opens on click, closes through Escape or outside interaction, and returns focus to its trigger. Set modal when outside interaction must be blocked. Both renderers retain consumer DOM, projected controls and theme inheritance; nested popovers and tooltips remain inside the native modal subtree.',
    dos: [
      'Use for a small, contextual cluster of content or controls tied to a trigger.',
      'Let the native boundary move focus into the panel and restore the real trigger on close.',
      'Reach for modal only when outside interaction must be blocked; keep the default non-modal otherwise.',
      'Place controls in slot="content" or React content; native modality includes the composed subtree and nested overlays.',
    ],
    donts: [
      "Don't pour a whole form or a long flow into it — that is a dialog or a page.",
      "Don't add a second focus trap or dismissal handler; the native boundary already owns these interactions.",
      "Don't use it for a passive label — a tooltip is lighter and correct there.",
      'Do not portal a nested interactive panel to document.body: that removes it from its native modal and theme subtree.',
    ],
  },

  liveExample: {
    make: () => makePopover({ placement: 'bottom' }),
    // Honest live controls: placement and size are reflected attributes the machine
    // reads; modal really flips the focus-trap + scrim. Clicking the trigger runs
    // the Zag machine (open/close, focus, dismiss) — the primary interaction.
    controls: [
      {
        kind: 'select',
        label: 'Placement',
        attribute: 'placement',
        options: [
          { label: 'Top', value: 'top' },
          { label: 'Right', value: 'right' },
          { label: 'Bottom', value: 'bottom' },
          { label: 'Left', value: 'left' },
        ],
      },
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
      { kind: 'toggle', label: 'Modal', attribute: 'modal' },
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
        name: 'placement',
        type: "Placement ('top' | 'right' | 'bottom' | 'left' (+ '-start' | '-end'))",
        default: "'bottom'",
        description: 'Where the panel sits relative to the trigger (Zag popper).',
      },
      {
        name: 'size',
        type: "'s' | 'm' | 'l'",
        default: "'m'",
        description: 'Control size — drives panel padding and width band.',
      },
      {
        name: 'modal',
        type: 'boolean',
        default: 'false',
        description:
          'Native modal focus containment includes slotted controls, locks document scroll and shows a scrim. The default non-modal panel dismisses when focus or pointer interaction leaves it.',
      },
      {
        name: 'closable',
        type: 'boolean',
        default: 'false',
        description: 'Render a built-in close button wired to the machine.',
      },
      {
        name: 'arrow',
        type: 'boolean',
        default: 'true',
        description: 'Whether to render the pointing arrow.',
      },
      {
        name: 'heading',
        type: 'string',
        description: 'Optional panel heading — wires aria-labelledby on the dialog.',
      },
      {
        name: 'description',
        type: 'string',
        description: 'Optional panel description — wires aria-describedby on the dialog.',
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
      { name: 'content', description: 'The panel body.' },
    ],
  },
};
