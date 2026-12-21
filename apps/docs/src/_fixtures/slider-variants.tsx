import '../foundation.css';
import '@labpics/ui-core/slider';
import { type LabSliderVariant, Slider } from '@labpics/ui-react/slider';
import { useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';

const preciseFade = new URLSearchParams(location.search).has('precise-fade');

const lit = document.querySelector<HTMLElement>('#lit');
if (!lit) throw new Error('Missing Lit fixture');
for (const variant of ['linear', 'circular', 'large'] as const) {
  const slider = document.createElement('lab-slider');
  slider.dataset.testid = variant;
  slider.variant = variant;
  slider.label = 'Brightness';
  slider.defaultValue = [25];
  slider.showValue = true;
  lit.append(slider);
}
const range = document.createElement('lab-slider');
range.dataset.testid = 'range';
range.variant = 'circular';
range.label = 'Range';
range.defaultValue = [20, 80];
lit.append(range);
const vertical = document.createElement('lab-slider');
vertical.dataset.testid = 'vertical';
vertical.variant = 'large';
vertical.orientation = 'vertical';
vertical.label = 'Volume';
vertical.defaultValue = [40];
lit.append(vertical);
const rtl = document.createElement('lab-slider');
rtl.dataset.testid = 'rtl';
rtl.variant = 'large';
rtl.dir = 'rtl';
rtl.label = 'Direction';
rtl.defaultValue = [25];
lit.append(rtl);
const controlled = document.createElement('lab-slider');
controlled.dataset.testid = 'controlled';
controlled.variant = 'circular';
controlled.label = 'Controlled';
controlled.value = [25];
let accept = false;
const request = document.createElement('output');
request.dataset.testid = 'request';
request.textContent = '[]';
controlled.addEventListener('value-change', (event) => {
  const values = (event as CustomEvent<{ value: number[] }>).detail.value;
  request.textContent = JSON.stringify(values);
  if (accept) controlled.value = values;
});
const acceptButton = document.createElement('button');
acceptButton.textContent = 'Accept requests';
acceptButton.onclick = () => {
  accept = true;
};
const disable = document.createElement('button');
disable.textContent = 'Disable control';
disable.onclick = () => {
  controlled.disabled = true;
};
const readonly = document.createElement('button');
readonly.textContent = 'Read-only control';
readonly.onclick = () => {
  controlled.readonly = true;
};
lit.append(controlled, request, acceptButton, disable, readonly);
function applyLevel(form: HTMLFormElement | null): void {
  if (form?.hasAttribute('action')) form.requestSubmit();
}

const form = document.createElement('form');
form.innerHTML = `<fieldset><lab-slider data-testid="form-circle" variant="circular" label="Angle" name="angle" default-value="25"></lab-slider>${
  preciseFade
    ? '<lab-slider data-testid="form-linear" style="width:112px" label="Fade" name="fade" default-value="5" marks="10"></lab-slider>'
    : '<lab-slider data-testid="form-large" variant="large" label="Level" name="level" default-value="50"></lab-slider>'
}</fieldset><button type="reset">Reset fields</button>${preciseFade ? '<button>Save fade</button>' : ''}`;
if (preciseFade) {
  form.action = '/save-fade';
  form.method = 'post';
} else {
  form
    .querySelector('[data-testid="form-large"]')
    ?.addEventListener('value-change-end', () => applyLevel(form));
}
lit.append(form);

function Examples() {
  const form = useRef<HTMLFormElement>(null);
  const [value, setValue] = useState([25]);
  const [request, setRequest] = useState<number[]>([]);
  const [accept, setAccept] = useState(false);
  const [disabled, setDisabled] = useState(false);
  const [readOnly, setReadOnly] = useState(false);
  return (
    <>
      <h2>React</h2>
      {(['linear', 'circular', 'large'] as LabSliderVariant[]).map((variant) => (
        <div data-testid={variant} key={variant}>
          <Slider variant={variant} label="Brightness" defaultValue={[25]} showValue />
        </div>
      ))}
      <div data-testid="range">
        <Slider variant="circular" label="Range" defaultValue={[20, 80]} />
      </div>
      <div data-testid="vertical">
        <Slider variant="large" orientation="vertical" label="Volume" defaultValue={[40]} />
      </div>
      <div data-testid="rtl">
        <Slider variant="large" dir="rtl" label="Direction" defaultValue={[25]} />
      </div>
      <div data-testid="controlled">
        <Slider
          variant="circular"
          label="Controlled"
          value={value}
          disabled={disabled}
          readOnly={readOnly}
          onValueChange={(next) => {
            setRequest(next);
            if (accept) setValue(next);
          }}
        />
      </div>
      <output data-testid="request">{JSON.stringify(request)}</output>
      <button type="button" onClick={() => setAccept(true)}>
        Accept requests
      </button>
      <button type="button" onClick={() => setDisabled(true)}>
        Disable control
      </button>
      <button type="button" onClick={() => setReadOnly(true)}>
        Read-only control
      </button>
      <form
        ref={form}
        action={preciseFade ? '/save-fade' : undefined}
        method={preciseFade ? 'post' : undefined}
      >
        <fieldset>
          <div data-testid="form-circle">
            <Slider variant="circular" label="Angle" name="angle" defaultValue={[25]} />
          </div>
          {preciseFade ? (
            <div data-testid="form-linear" style={{ width: 112 }}>
              <Slider label="Fade" name="fade" defaultValue={[5]} marks={[10]} />
            </div>
          ) : (
            <div data-testid="form-large">
              <Slider
                variant="large"
                label="Level"
                name="level"
                defaultValue={[50]}
                onValueChangeEnd={() => applyLevel(form.current)}
              />
            </div>
          )}
        </fieldset>
        <button type="reset">Reset fields</button>
        {preciseFade ? <button type="submit">Save fade</button> : null}
      </form>
    </>
  );
}
const react = document.querySelector<HTMLElement>('#react');
if (!react) throw new Error('Missing React fixture');
createRoot(react).render(<Examples />);
