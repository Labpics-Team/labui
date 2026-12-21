import '@labpics/ui-core/kbd';
import type { ComponentDoc } from '../template/component-doc.js';

function makeKbd(attrs: Readonly<Record<string, string | boolean>>): HTMLElement {
  const kbd = document.createElement('lab-kbd');
  kbd.size = attrs.size === 'l' ? 'l' : 's';
  if (attrs.label === 'sequence') kbd.keys = ['Ctrl', 'N'];
  else kbd.textContent = String(attrs.label ?? '⌘');
  return kbd;
}

export const kbdDoc: ComponentDoc = {
  slug: 'kbd',
  tag: 'lab-kbd',
  title: 'Kbd',
  statesMatrix: {
    axes: [
      {
        name: 'Size',
        attribute: 'size',
        options: [
          { label: 'Small', value: 's' },
          { label: 'Large', value: 'l' },
        ],
      },
      {
        name: 'Label',
        attribute: 'label',
        options: [
          { label: 'Symbol', value: '⌘' },
          { label: 'Key name', value: 'Control' },
          { label: 'One cap', value: 'Ctrl+N' },
          { label: 'Separate caps', value: 'sequence' },
        ],
      },
    ],
    make: makeKbd,
  },
  anatomy: [
    {
      index: 1,
      name: 'Key cap',
      description:
        'A subtle vertical gradient, a one-pixel inside border and a soft outside bottom edge. The first key is slightly stronger than the following keys.',
    },
    {
      index: 2,
      name: 'Key label',
      description:
        'Labels stay text and use the design system font family. Longer labels such as Ctrl+N make the cap wider.',
    },
    {
      index: 3,
      name: 'Shortcut',
      description:
        'Each entry in keys becomes a separate cap. A label such as Ctrl+N remains one cap when passed as text.',
    },
  ],
  meaning: {
    purpose: 'Kbd displays a key label. It does not parse shortcuts or handle key events.',
    dos: [
      'Use the default slot or children for one cap, including a complete label such as Ctrl+N.',
      'Use keys when each entry should have its own cap.',
    ],
    donts: ['Do not use a key cap as a clickable button.'],
  },
  liveExample: {
    make: () => makeKbd({ size: 's', label: 'Ctrl+N' }),
    controls: [
      {
        kind: 'select',
        label: 'Size',
        attribute: 'size',
        options: [
          { label: 'Small', value: 's' },
          { label: 'Large', value: 'l' },
        ],
      },
    ],
  },
  api: {
    props: [
      {
        name: 'size',
        type: "'s' | 'l'",
        default: "'s'",
        description:
          'Small 16px or large 24px minimum cap height. The previous m spelling remains an alias for l.',
      },
      {
        name: 'keys',
        type: 'readonly string[]',
        default: '[]',
        description:
          'Ordered labels rendered as separate caps. An empty list uses the default slot or children. Lit also accepts a JSON keys attribute.',
      },
    ],
    events: [],
    slots: [
      {
        name: '(default) / children',
        description: 'One cap label, including a composed label such as Ctrl+N.',
      },
    ],
  },
};
