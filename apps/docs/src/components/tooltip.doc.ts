/** Live tooltip examples; slots remain in the consumer tree. */
import '@labpics/ui-core/tooltip';
import type { ComponentDoc } from '../template/component-doc.js';

/** Build a real `<lab-tooltip>` with the given attribute map applied. The default
 * slot becomes the trigger button's content; `content` is the tooltip body. */
function makeTooltip(attrs: Readonly<Record<string, string | boolean>>): HTMLElement {
  const el = document.createElement('lab-tooltip');
  el.textContent = 'Hover me';
  el.setAttribute('content', 'Saved to your library');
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

export const tooltipDoc: ComponentDoc = {
  slug: 'tooltip',
  order: 9,
  tag: 'lab-tooltip',
  title: 'Tooltip',
  summary:
    'Краткая подсказка по наведению и клавиатурному фокусу. Авторские Neutral/Inverted/Accent и хвосты Chevron/Bubble используют общий профиль Lit, React и Compose. Подсказка следует за элементом при прокрутке и переворачивается у края окна; Escape закрывает её, сохраняя фокус.',
  status: { kind: 'stable' },

  statesMatrix: {
    axes: [
      {
        name: 'Placement',
        attribute: 'placement',
        options: [
          { label: 'Top start', value: 'top-start' },
          { label: 'Top', value: 'top' },
          { label: 'Top end', value: 'top-end' },
          { label: 'Right', value: 'right' },
          { label: 'Bottom start', value: 'bottom-start' },
          { label: 'Bottom', value: 'bottom' },
          { label: 'Bottom end', value: 'bottom-end' },
          { label: 'Left', value: 'left' },
        ],
      },
      {
        name: 'Type',
        attribute: 'type',
        options: [
          { label: 'Neutral', value: 'neutral' },
          { label: 'Inverted', value: 'inverted' },
          { label: 'Accent', value: 'accent' },
        ],
      },
    ],
    make: makeTooltip,
  },

  anatomy: [
    {
      index: 1,
      name: 'Trigger',
      description:
        'The Zag trigger element — a real <button> so hover, focus and keyboard land on one accessible target. The machine spreads role/aria-describedby/handlers here. It wraps the slotted label or icon; it carries no surface of its own.',
    },
    {
      index: 2,
      name: 'Positioner',
      description:
        'The Zag positioner. Floating UI writes the computed --x / --y onto it each frame and mirrors the content z-index into --z-index. It uses fixed positioning inside the native top layer, preserving local theme inheritance.',
    },
    {
      index: 3,
      name: 'Content',
      description:
        'The floating surface — role="tooltip", hidden until open. Reads the inverted roles (--lab-bg-inverted + --lab-label-inverted-primary), lifted with --lab-fx-shadow-minor and layered at --lab-z-tooltip.',
    },
    {
      index: 4,
      name: 'Arrow',
      description:
        'Авторские Chevron/Bubble используют точные контуры, ширину 28 px и вылет 8/15 px. Цвет совпадает с поверхностью; хвост поворачивается вместе с фактическим положением подсказки.',
    },
  ],

  meaning: {
    purpose:
      'A tooltip is a passive, supplementary hint — a label or short clarification that appears when the user hovers or focuses a control, and disappears when they leave. It never holds interactive content and never demands action: it explains, it does not ask. Use it to name an icon-only button or to expand a terse label. It is NOT a popover (which is an interactive panel opened by click) and NOT a way to hide essential information.',
    dos: [
      'Use for a short, non-interactive hint on an icon or terse control.',
      'Keep the trigger a single focusable element — the machine shows the tooltip on its focus, so keyboard users get it too.',
      'Let the machine own open/close and positioning — read open-change, never place the surface by hand.',
    ],
    donts: [
      "Don't put links, buttons or form fields inside — that is a popover's job (content-on-hover that can't be reached is an a11y failure).",
      "Don't hide information the user must have to act; a tooltip is supplementary, not load-bearing.",
      "Don't nest another interactive element in the trigger slot — the trigger already IS a button.",
    ],
  },

  liveExample: {
    make: () => makeTooltip({ placement: 'top' }),
    // Honest live controls: placement and size are reflected attributes the machine
    // reads, so changing them really re-points the floating layer; disabled really
    // blocks the machine. Hovering or focusing the trigger runs the Zag machine —
    // that is the primary interaction.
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
      { kind: 'toggle', label: 'Disabled', attribute: 'disabled' },
      {
        kind: 'select',
        label: 'Type',
        attribute: 'type',
        options: [
          { label: 'Neutral', value: 'neutral' },
          { label: 'Inverted', value: 'inverted' },
          { label: 'Accent', value: 'accent' },
        ],
      },
      {
        kind: 'select',
        label: 'Tail',
        attribute: 'tail',
        options: [
          { label: 'Chevron', value: 'chevron' },
          { label: 'Bubble', value: 'bubble' },
        ],
      },
    ],
  },

  api: {
    props: [
      {
        name: 'type',
        type: "'neutral' | 'inverted' | 'accent'",
        default: "'inverted'",
        description: 'Авторские цветовые типы; surface и label получаются из общего профиля.',
      },
      {
        name: 'tail',
        type: "'chevron' | 'bubble'",
        default: "'chevron'",
        description:
          'Точный контур Tail: ширина 28 px, вылет 8 или 15 px. Поворот следует фактической стороне после flip. Compose: tail и логические placement/alignment с поддержкой RTL.',
      },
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
        description: 'Where the floating layer sits relative to the trigger (Zag popper).',
      },
      {
        name: 'size',
        type: "'s' | 'm' | 'l'",
        default: "'m'",
        description: 'Control size — drives content padding, font-size and max-width.',
      },
      {
        name: 'content',
        type: 'string',
        description: 'Tooltip body text (the simple case). For rich content use slot="content".',
      },
      {
        name: 'open-delay',
        type: 'number',
        default: '400',
        description: 'Delay in ms before the tooltip opens on hover/focus.',
      },
      {
        name: 'close-delay',
        type: 'number',
        default: '150',
        description: 'Delay in ms before the tooltip closes.',
      },
      {
        name: 'disabled',
        type: 'boolean',
        default: 'false',
        description: 'When set, the machine never opens.',
      },
      {
        name: 'arrow',
        type: 'boolean',
        default: 'true',
        description: 'Whether to render the pointing arrow.',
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
        description: 'Rich tooltip body, overriding the `content` text attribute.',
      },
    ],
  },
};
