/** Live alert-dialog examples; slots remain in the consumer tree. */
import '@labpics/ui-core/alert-dialog';
import type { ComponentDoc } from '../template/component-doc.js';

/** Build a real `<lab-alert-dialog>` with the given attribute map applied. The default
 * slot becomes the trigger; a slot="content" child carries the confirm/cancel controls
 * (kept in the content slot). */
function makeAlertDialog(attrs: Readonly<Record<string, string | boolean>>): HTMLElement {
  const el = document.createElement('lab-alert-dialog');
  el.append(document.createTextNode('Delete item'));
  const body = document.createElement('div');
  body.setAttribute('slot', 'content');
  const confirm = document.createElement('button');
  confirm.type = 'button';
  confirm.textContent = 'Delete';
  const cancel = document.createElement('button');
  cancel.type = 'button';
  cancel.textContent = 'Cancel';
  body.append(confirm, cancel);
  el.append(body);
  el.setAttribute('heading', 'Delete this item?');
  el.setAttribute('description', 'This action cannot be undone.');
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

export const alertDialogDoc: ComponentDoc = {
  slug: 'alert-dialog',
  order: 12,
  tag: 'lab-alert-dialog',
  title: 'Alert-Dialog',
  summary:
    'A blocking confirmation with role="alertdialog" that demands an explicit decision. Outside clicks do not dismiss it; Escape and the close button request cancellation. Both renderers use native dialog modality while retaining the caller’s DOM and local theme. Both inherit controlled state, focus restoration and scroll locking from Dialog.',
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
    ],
    make: makeAlertDialog,
  },

  anatomy: [
    {
      index: 1,
      name: 'Trigger',
      description:
        'A real button with aria-haspopup="dialog", aria-controls, aria-expanded and focus restoration. Use the default text label or supply a native button or LabButton through slot="trigger".',
    },
    {
      index: 2,
      name: 'Content (alertdialog)',
      description:
        'The modal surface uses role="alertdialog" and aria-modal. Outside clicks leave the decision open. Both renderers enter the native top layer without changing their DOM ancestry. The visual panel uses the shared --lab-* roles.',
    },
    {
      index: 3,
      name: 'Heading / description',
      description:
        'The question and its consequence. Strongly recommended (an alert without a question is not an alert). When present, the machine wires aria-labelledby / aria-describedby on the dialog.',
    },
    {
      index: 4,
      name: 'Confirm / cancel (body)',
      description:
        'The projected slot="content" controls express the decision. They retain their caller-owned DOM and local state while native modality includes them in keyboard focus navigation.',
    },
    {
      index: 5,
      name: 'Close trigger',
      description:
        'The built-in close button (closable, default on) — the canonical cancel and the machine default initialFocus target.',
    },
  ],

  meaning: {
    purpose:
      'An alert-dialog interrupts to demand a decision that should not happen by accident. Use it for destructive or irreversible confirmations — delete, discard, sign-out-everywhere. It is the dialog with role="alertdialog", and that role makes the machine REFUSE outside-click dismissal: the only ways out are a confirm action, a cancel action, the close button, or Escape (the keyboard cancel). Always give it a clear question (heading) and consequence (description), and put the confirm and cancel controls in the body. It is NOT a plain dialog (which dismisses on outside-click) and NOT a toast or inline message (which do not block).',
    dos: [
      'Use for a destructive or irreversible decision that must be explicit.',
      'Phrase the heading as the question and the description as the consequence.',
      'Provide both a confirm and a cancel control in the body; keep the close button as the safe default focus.',
      'Trust the machine: it refuses outside-click, traps focus, locks scroll, and restores focus on close.',
    ],
    donts: [
      "Don't use it for a non-blocking message — that is a toast, a banner, or inline text.",
      "Don't make confirm the default focus for a destructive action; the safe control (cancel / close) is the machine default.",
      "Don't re-enable outside-click dismissal for a destructive decision — the whole point of the alert role is that it cannot be dismissed by accident.",
      "Don't omit the heading; an alert without a question is just a dialog.",
    ],
  },

  liveExample: {
    make: () => makeAlertDialog({ size: 'm' }),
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
          'When true: focus trap + scroll lock + outside-content hidden + scrim. An alert-dialog is modal by intent; the role already disables outside-click dismissal regardless.',
      },
      {
        name: 'closable',
        type: 'boolean',
        default: 'true',
        description:
          'Render the built-in close button — the canonical cancel and the machine default initialFocus target.',
      },
      {
        name: 'heading',
        type: 'string',
        description: 'The question — wires aria-labelledby on the dialog. Strongly recommended.',
      },
      {
        name: 'description',
        type: 'string',
        description: 'The consequence — wires aria-describedby on the dialog.',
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
          'Confirm and cancel controls stay in the content slot and participate in native modal focus order.',
      },
    ],
  },
};
