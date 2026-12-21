import { requiredElement } from './required-element';
import '@labpics/ui-core/calendar';
import '@labpics/ui-core/date-picker';
import type { LabDateChangeDetails } from '@labpics/ui-core/calendar/contract';
import { Calendar } from '@labpics/ui-react/calendar';
import { DatePicker } from '@labpics/ui-react/date-picker';
import { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';

const bounds = {
  min: '2025-05-10',
  max: '2025-06-20',
  unavailableDates: ['2025-05-18'],
  defaultFocusedValue: '2025-05-15',
};
const query = new URLSearchParams(location.search);
const controlledPicker = query.has('controlled-picker');
const requiredPicker = !query.has('optional-picker');
const initialDate = ['2025-05-15'];
type AppointmentUpdate = {
  max?: string;
  open?: boolean;
  unavailableDates?: string[];
  value?: string[];
};
const root = requiredElement('#lit-root');
root.innerHTML =
  '<h2>Core</h2><div class="case" data-testid="lit-calendar"></div><div class="case" data-testid="lit-range"></div><form class="case" data-testid="lit-picker"><fieldset><legend>Appointment</legend></fieldset><button type="submit">Save appointment</button><button type="reset">Reset form</button></form>';
const calendar = document.createElement('lab-calendar');
Object.assign(calendar, bounds, {
  value: ['2025-05-15'],
  label: 'Appointment calendar',
  indicators: { '2025-05-14': 2 },
});
const checkbox = document.createElement('input');
checkbox.type = 'checkbox';
checkbox.setAttribute('aria-label', 'Accept changes');
const requested = document.createElement('output');
requested.dataset.request = '';
calendar.addEventListener('value-change', (event) => {
  const detail = (event as CustomEvent<LabDateChangeDetails>).detail;
  requested.textContent = JSON.stringify(detail.value);
  if (checkbox.checked) calendar.value = detail.value;
});
requiredElement('[data-testid="lit-calendar"]', root).append(checkbox, calendar, requested);
const range = document.createElement('lab-calendar');
Object.assign(range, bounds, { selectionMode: 'range', size: 's', label: 'Range calendar' });
const rangeValue = document.createElement('output');
rangeValue.dataset.request = '';
range.addEventListener('value-change', (event) => {
  rangeValue.textContent = JSON.stringify(
    (event as CustomEvent<LabDateChangeDetails>).detail.value,
  );
});
requiredElement('[data-testid="lit-range"]', root).append(range, rangeValue);
const picker = document.createElement('lab-date-picker');
Object.assign(picker, bounds, {
  defaultValue: initialDate,
  value: controlledPicker ? initialDate : null,
  name: 'date',
  required: requiredPicker,
  label: 'Appointment date',
});
requiredElement('fieldset', root).append(picker);
const pickerForm = requiredElement('[data-testid="lit-picker"]', root);
watchAppointment(pickerForm, (update) => {
  Object.assign(picker, update);
  void picker.updateComplete.then(() => {
    pickerForm.dataset.availableMax = picker.max;
  });
});
const readonlyForm = document.createElement('form');
readonlyForm.dataset.testid = 'lit-readonly';
const readonlyCalendar = document.createElement('lab-calendar');
Object.assign(readonlyCalendar, bounds, {
  value: [],
  readonly: true,
  required: true,
  name: 'readonly-date',
  label: 'Read-only date',
});
readonlyForm.append(readonlyCalendar);
root.append(readonlyForm);

/** Deliver new availability or the owner's date without moving focus out of the editor. */
function watchAppointment(
  form: HTMLElement,
  update: (data: AppointmentUpdate) => void,
): () => void {
  const listener = (event: Event) => update((event as CustomEvent<AppointmentUpdate>).detail);
  form.addEventListener('appointment-update', listener);
  return () => form.removeEventListener('appointment-update', listener);
}

function Harness() {
  const [appointment, setAppointment] = useState<AppointmentUpdate>({
    max: bounds.max,
    value: controlledPicker ? initialDate : undefined,
  });
  const pickerForm = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (pickerForm.current)
      return watchAppointment(pickerForm.current, (update) =>
        setAppointment((current) => ({ ...current, ...update })),
      );
  }, []);
  const [value, setValue] = useState(['2025-05-15']);
  const [accept, setAccept] = useState(false);
  const [requested, setRequested] = useState<string[]>([]);
  const [range, setRange] = useState<string[]>([]);
  return (
    <>
      <h2>React</h2>
      <div className="case" data-testid="react-calendar">
        <input
          type="checkbox"
          aria-label="Accept changes"
          checked={accept}
          onChange={(event) => setAccept(event.currentTarget.checked)}
        />
        <Calendar
          {...bounds}
          value={value}
          label="Appointment calendar"
          indicators={{ '2025-05-14': 2 }}
          onValueChange={(detail) => {
            setRequested(detail.value);
            if (accept) setValue(detail.value);
          }}
        />
        <output data-request="">{JSON.stringify(requested)}</output>
      </div>
      <div className="case" data-testid="react-range">
        <Calendar
          {...bounds}
          selectionMode="range"
          size="s"
          label="Range calendar"
          onValueChange={(detail) => setRange(detail.value)}
        />
        <output data-request="">{JSON.stringify(range)}</output>
      </div>
      <form
        className="case"
        data-testid="react-picker"
        data-available-max={appointment.max}
        ref={pickerForm}
      >
        <fieldset>
          <legend>Appointment</legend>
          <DatePicker
            {...bounds}
            {...appointment}
            defaultValue={initialDate}
            name="date"
            required={requiredPicker}
            label="Appointment date"
          />
        </fieldset>
        <button type="submit">Save appointment</button>
        <button type="reset">Reset form</button>
      </form>
      <form data-testid="react-readonly">
        <Calendar
          {...bounds}
          value={[]}
          readOnly
          required
          name="readonly-date"
          label="Read-only date"
        />
      </form>
    </>
  );
}
createRoot(requiredElement('#react-root')).render(<Harness />);
