import { requiredElement } from './required-element';
import '@labpics/ui-core/color-picker';
import { ColorPicker } from '@labpics/ui-react/color-picker';
import { useState } from 'react';
import { createRoot } from 'react-dom/client';
const emptyRequired = new URLSearchParams(location.search).has('empty-required');
const root = requiredElement('#lit-root');
root.innerHTML =
  '<h2>Core</h2><form data-testid="lit-color" method="post" action="/save-edited-color"><label><input type="checkbox" data-accept> Accept changes</label><fieldset><legend>Brand</legend></fieldset><button type="reset">Reset form</button><button type="submit">Save color</button><output data-request></output></form>';
const color = document.createElement('lab-color-picker');
color.value = '#1f6ded';
color.label = 'Brand color';
color.name = 'color';
const accept = requiredElement<HTMLInputElement>('[data-accept]', root);
color.addEventListener('value-change', (event) => {
  const value = (event as CustomEvent<{ value: string }>).detail.value;
  requiredElement('[data-request]', root).textContent = value;
  if (accept.checked) color.value = value;
});
requiredElement('fieldset', root).append(color);
for (const kind of ['local', 'wide', 'readonly']) {
  const form = document.createElement('form');
  form.dataset.testid = `lit-${kind}`;
  const element = document.createElement('lab-color-picker');
  element.name = 'color';
  element.label = `${kind} color`;
  if (kind === 'wide') {
    element.defaultValue = 'color(display-p3 1 0 0 / .5)';
    element.defaultFormat = 'lch';
  }
  if (kind === 'readonly') {
    element.defaultValue = '';
    element.readonly = true;
    element.required = true;
  }
  const reset = document.createElement('button');
  reset.type = 'reset';
  reset.textContent = 'Reset form';
  form.append(element, reset);
  if (kind === 'local' && emptyRequired) {
    element.defaultValue = '';
    element.required = true;
    form.method = 'post';
    form.action = '/save-edited-color';
    const save = document.createElement('button');
    save.type = 'submit';
    save.textContent = 'Save color';
    form.append(save);
  }
  root.append(form);
}
function Harness() {
  const [value, setValue] = useState('#1f6ded');
  const [accept, setAccept] = useState(false);
  const [request, setRequest] = useState('');
  return (
    <>
      <h2>React</h2>
      <form data-testid="react-color" method="post" action="/save-edited-color">
        <label>
          <input
            type="checkbox"
            checked={accept}
            onChange={(event) => setAccept(event.currentTarget.checked)}
          />{' '}
          Accept changes
        </label>
        <fieldset>
          <legend>Brand</legend>
          <ColorPicker
            value={value}
            name="color"
            label="Brand color"
            onValueChange={(detail) => {
              setRequest(detail.value);
              if (accept) setValue(detail.value);
            }}
          />
        </fieldset>
        <button type="reset">Reset form</button>
        <button type="submit">Save color</button>
        <output data-request="">{request}</output>
      </form>
      <form
        data-testid="react-local"
        method={emptyRequired ? 'post' : undefined}
        action={emptyRequired ? '/save-edited-color' : undefined}
      >
        <ColorPicker
          name="color"
          label="local color"
          defaultValue={emptyRequired ? '' : undefined}
          required={emptyRequired}
        />
        <button type="reset">Reset form</button>
        {emptyRequired && <button type="submit">Save color</button>}
      </form>
      <form data-testid="react-wide">
        <ColorPicker
          name="color"
          label="wide color"
          defaultValue="color(display-p3 1 0 0 / .5)"
          defaultFormat="lch"
        />
        <button type="reset">Reset form</button>
      </form>
      <form data-testid="react-readonly">
        <ColorPicker name="color" label="readonly color" defaultValue="" readOnly required />
        <button type="reset">Reset form</button>
      </form>
    </>
  );
}
createRoot(requiredElement('#react-root')).render(<Harness />);
