import '@labpics/ui-core/slider';
import type { ComponentDoc } from '../template/component-doc.js';

function makeSlider(attrs: Readonly<Record<string, string | boolean>>): HTMLElement {
  const slider = document.createElement('lab-slider');
  slider.setAttribute('label', 'Brightness');
  slider.setAttribute('default-value', '25');
  for (const [name, value] of Object.entries(attrs)) {
    if (value !== false) slider.setAttribute(name, value === true ? '' : value);
  }
  return slider;
}

const variants = [
  { label: 'Linear', value: 'linear' },
  { label: 'Circular', value: 'circular' },
  { label: 'Large', value: 'large' },
];
const orientations = [
  { label: 'Horizontal', value: 'horizontal' },
  { label: 'Vertical', value: 'vertical' },
];

export const sliderDoc: ComponentDoc = {
  slug: 'slider',
  order: 9,
  tag: 'lab-slider',
  title: 'Slider',
  summary:
    'Three author forms share one value contract: a linear rail, a clockwise ring, and a large filled track with an inset label. Choose one value or an ordered range; every thumb supports keyboard, native forms and controlled state.',
  status: { kind: 'stable' },
  statesMatrix: {
    axes: [
      { name: 'Variant', attribute: 'variant', options: variants },
      { name: 'Orientation', attribute: 'orientation', options: orientations },
      {
        name: 'State',
        attribute: 'disabled',
        options: [
          { label: 'Enabled', value: false },
          { label: 'Disabled', value: true },
        ],
      },
    ],
    make: makeSlider,
  },
  anatomy: [
    {
      index: 1,
      name: 'Label',
      description:
        'A readable label above every variant names each interactive thumb. Large also retains the author’s two-tone text inside the track; these extra painted copies do not duplicate the accessible name. The external label remains legible across the entire range.',
    },
    {
      index: 2,
      name: 'Track and range',
      description:
        'Linear: 4px rail and 12px thumb at medium density. Circular: 96px ring, 4px stroke, starting at twelve o’clock. Large: 56px height, radius 16, a gradient active fill and a clipped label.',
    },
    {
      index: 3,
      name: 'Thumb',
      description:
        'The focusable slider with current value, neighboring bounds and helper/error descriptions. Circular retains the fixed origin marker for a single value; a range uses two interactive ends. Large uses the author’s 3×16 indicator and label mask.',
    },
    {
      index: 4,
      name: 'Value and markers',
      description:
        'Optional readout and value markers follow the accepted values. On a circular track the readout stays outside the ring.',
    },
  ],
  meaning: {
    purpose:
      'Adjust a bounded quantity directly. The visual variant is independent of orientation: orientation chooses the linear axis and keyboard axis; Circular always paints clockwise from the top. Use Number Input when exact typed values are the primary task.',
    dos: [
      'Supply an accessible label and meaningful min, max and step.',
      'Keep the visible external label: the authored text inside Large is too faint to serve as the only readable label.',
      'Pass value only when the application owns accepted values; accept a request by supplying the new value.',
      'Use default-value for an uncontrolled form field. Reset restores its initial values without emitting a user change.',
      'Use variant="large" for the authored large track; size="l" is only a linear density extension.',
    ],
    donts: [
      'Do not treat the Circular seam as a wrap: min and max are distinct values at the same top point.',
      'Do not hide useful units in color alone; label the quantity and provide helper text.',
    ],
  },
  liveExample: {
    make: () =>
      makeSlider({
        variant: 'circular',
        'show-value': true,
        helper: 'Drag the thumb or use Arrow, Home and End keys.',
      }),
    controls: [
      { kind: 'select', label: 'Variant', attribute: 'variant', options: variants },
      { kind: 'select', label: 'Orientation', attribute: 'orientation', options: orientations },
      { kind: 'toggle', label: 'Show value', attribute: 'show-value' },
      { kind: 'toggle', label: 'Disabled', attribute: 'disabled' },
      { kind: 'toggle', label: 'Read-only', attribute: 'readonly' },
      { kind: 'toggle', label: 'Invalid', attribute: 'invalid' },
    ],
  },
  api: {
    props: [
      {
        name: 'variant',
        type: "'linear' | 'circular' | 'large'",
        default: "'linear'",
        description: 'Authored visual form. Independent from orientation.',
      },
      {
        name: 'orientation',
        type: "'horizontal' | 'vertical'",
        default: "'horizontal'",
        description: 'Physical axis for Linear/Large and keyboard axis for all variants.',
      },
      {
        name: 'size',
        type: "'s' | 'm' | 'l'",
        default: "'m'",
        description:
          'Linear density extension. Medium uses the author’s 4/12 geometry; Circular and Large retain their author dimensions.',
      },
      {
        name: 'dir',
        type: "'ltr' | 'rtl'",
        default: "'ltr'",
        description:
          'Logical direction. Linear/Large mirror; Circular keeps its clockwise value projection.',
      },
      {
        name: 'label',
        type: 'string',
        description: 'Required accessible name; also the inset label for Large.',
      },
      {
        name: 'label-hidden',
        type: 'boolean',
        default: 'false',
        description: 'Hide visible labels while retaining the accessible name.',
      },
      {
        name: 'value',
        type: 'number[]',
        description:
          'Controlled accepted values. HTML accepts a JSON array or comma-separated numbers.',
      },
      {
        name: 'default-value',
        type: 'number[]',
        default: '[50]',
        description: 'Uncontrolled initial values, also restored by native form reset.',
      },
      { name: 'min', type: 'number', default: '0', description: 'Minimum accepted value.' },
      { name: 'max', type: 'number', default: '100', description: 'Maximum accepted value.' },
      {
        name: 'step',
        type: 'number',
        default: '1',
        description: 'Positive step for pointer and keyboard requests.',
      },
      { name: 'marks', type: 'number[]', description: 'Optional value markers; not interactive.' },
      {
        name: 'show-value',
        type: 'boolean',
        default: 'false',
        description: 'Show the accepted values above the control.',
      },
      { name: 'helper', type: 'string', description: 'Description linked to every thumb.' },
      { name: 'error', type: 'string', description: 'Error description exposed when invalid.' },
      {
        name: 'invalid',
        type: 'boolean',
        default: 'false',
        description: 'Danger styling, ARIA error association and native form validity.',
      },
      {
        name: 'readonly',
        type: 'boolean',
        default: 'false',
        description: 'Retain focus and value while preventing changes.',
      },
      {
        name: 'disabled',
        type: 'boolean',
        default: 'false',
        description: 'Remove editing actions and exclude the field from form data.',
      },
      {
        name: 'name',
        type: 'string',
        description: 'Native form field name. Multiple values use name[].',
      },
    ],
    events: [
      {
        name: 'value-change',
        description:
          'A request containing { value: number[] }. Controlled callers may accept or refuse it.',
      },
      {
        name: 'value-change-end',
        description: 'Accepted values when a completed pointer or keyboard gesture ends.',
      },
    ],
    slots: [],
  },
};
