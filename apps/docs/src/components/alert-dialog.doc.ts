/** Authored confirmation over the shared native modal boundary. */
import '@labpics/ui-core/alert-dialog';
import type { ComponentDoc } from '../template/component-doc.js';

function makeAlertDialog(attrs: Readonly<Record<string, string | boolean>>): HTMLElement {
  const el = document.createElement('lab-alert-dialog');
  el.open = false;
  el.heading = 'Are you absolutely sure?';
  el.description =
    'This action cannot be undone. This will permanently delete your account and remove your data from our servers.';
  el.confirmLabel = 'Continue';
  el.cancelLabel = 'Cancel';
  const trigger = document.createElement('lab-button');
  trigger.slot = 'trigger';
  trigger.textContent = 'Open alert';
  el.append(trigger);
  el.addEventListener('open-change', (event) => {
    el.open = (event as CustomEvent<{ open: boolean }>).detail.open;
  });
  el.addEventListener('confirm', () => {
    el.open = false;
  });
  for (const [key, value] of Object.entries(attrs)) {
    if (value !== false) el.setAttribute(key, value === true ? '' : String(value));
  }
  return el;
}

export const alertDialogDoc: ComponentDoc = {
  slug: 'alert-dialog',
  order: 12,
  tag: 'lab-alert-dialog',
  title: 'Alert Dialog',
  summary:
    'An explicit confirmation with native modality and the authored 480 px M panel. The safe Cancel action receives initial focus; confirmation remains an intent until the application accepts it.',
  status: { kind: 'stable' },
  statesMatrix: {
    axes: [
      {
        name: 'Size',
        attribute: 'size',
        options: [
          { label: 'S · extension', value: 's' },
          { label: 'M · authored', value: 'm' },
          { label: 'L · extension', value: 'l' },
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
        'One real button with the dialog relationship and focus restoration. Use slot="trigger" for a LabButton or a native button.',
    },
    {
      index: 2,
      name: 'Elevated surface',
      description:
        'The M composition has width 480, padding and section gap 36, radius 24 with 0.6 corner smoothing. It retains the caller’s DOM and theme while entering the native top layer.',
    },
    {
      index: 3,
      name: 'Question and consequence',
      description:
        '20/20 semibold heading, 16/24 description and a 12 px gap, connected through aria-labelledby and aria-describedby.',
    },
    {
      index: 4,
      name: 'Decision actions',
      description:
        'Equal 200 × 48 px Medium buttons: Neutral Fill confirmation first, Neutral Tinted cancellation second, with an 8 px gap. They wrap on a narrow viewport.',
    },
  ],
  meaning: {
    purpose:
      'Request an explicit decision before irreversible work. Give the question and its consequence meaningful text. The component supplies both actions, retains focus inside the modal and returns focus when accepted visibility closes.',
    dos: [
      'Use confirm-label / confirmLabel and cancel-label / cancelLabel to describe the actual decision.',
      'Accept confirm explicitly after completing the action. Set busy while work is pending.',
      'Keep the safe Cancel action as the initial focus target.',
      'Use the default M composition for the authored design; choose S/L for narrower or wider application content.',
    ],
    donts: [
      'Do not use an interruption for a nonblocking status message.',
      'Do not omit the question or consequence.',
      'Do not interpret confirm as automatic success: the application completes and accepts the operation.',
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
          { label: 'S · 384', value: 's' },
          { label: 'M · 480', value: 'm' },
          { label: 'L · 640', value: 'l' },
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
          'An explicit Boolean is accepted visibility. Omit it for local state; requests never overwrite a controlled value.',
      },
      {
        name: 'defaultOpen',
        type: 'boolean',
        default: 'false',
        description: 'Initial visibility, sampled once. HTML: default-open.',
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
        description:
          'M is authored: 480 px width / 36 px padding. S (384 / 24) and L (640 / 40) are responsive application extensions.',
      },
      { name: 'heading', type: 'string', description: 'Visible question and accessible name.' },
      {
        name: 'description',
        type: 'string',
        description: 'Consequence, connected with aria-describedby.',
      },
      {
        name: 'confirmLabel',
        type: 'string',
        default: "'Подтвердить'",
        description: 'Primary action label. HTML: confirm-label.',
      },
      {
        name: 'cancelLabel',
        type: 'string',
        default: "'Отмена'",
        description: 'Safe action label. HTML: cancel-label.',
      },
      {
        name: 'danger',
        type: 'boolean',
        default: 'false',
        description:
          'Use the shared Danger Fill button for a destructive action; Neutral Fill is the source default.',
      },
      {
        name: 'busy',
        type: 'boolean',
        default: 'false',
        description:
          'Disable both actions, show confirmation progress and reject cancellation requests while work is pending.',
      },
      {
        name: 'closable',
        type: 'boolean',
        default: 'false',
        description:
          'Optional extra close control. The authored composition supplies a Cancel button.',
      },
      {
        name: 'modal',
        type: 'true',
        default: 'true',
        description:
          'Alert Dialog is always modal. A false value from untyped JavaScript or HTML cannot disable focus containment, backdrop or scroll lock.',
      },
    ],
    events: [
      {
        name: 'open-change',
        description:
          'CustomEvent<{open:boolean}> proposes visibility; React onOpenChange receives the Boolean. Local mode accepts automatically. Controlled mode waits for the application.',
      },
      {
        name: 'confirm',
        description:
          'Confirmation intent. React: onConfirm. Does not close the dialog or perform the operation.',
      },
      {
        name: 'cancel',
        description:
          'Cancellation intent from Cancel, Escape or the optional close control. React: onCancel. Followed by an open-change(false) request when not busy.',
      },
    ],
    slots: [
      {
        name: 'trigger',
        description:
          'One native button or LabButton. React trigger={({props,ref}) => <Button {...props} ref={ref}>Open</Button>} forwards both props and ref.',
      },
      {
        name: '(default)',
        description: 'Noninteractive trigger label when no explicit trigger is supplied.',
      },
      {
        name: 'content',
        description:
          'Explicit custom composition replacing the default actions; nodes and local state remain in the caller’s tree. Supply and wire both decision actions yourself. React: content.',
      },
    ],
  },
};
