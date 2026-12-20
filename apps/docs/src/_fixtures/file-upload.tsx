import { requiredElement } from './required-element';
import '@labpics/ui-core/file-upload';
import type { LabFileChangeDetails } from '@labpics/ui-core/file-upload/contract';
import { FileUpload } from '@labpics/ui-react/file-upload';
import { Suspense, startTransition, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
function submitOnChange(form: HTMLFormElement | null): void {
  if (form?.hasAttribute('data-submit-on-change')) form.requestSubmit();
}

const singleFile = new URLSearchParams(location.search).has('single-file');
const limits = {
  accept: '.txt',
  maxFiles: singleFile ? 1 : 2,
  maxFileSize: 8,
  minFileSize: 1,
  label: 'Attachments',
  name: 'files',
  required: true,
};
const root = requiredElement('#lit-root');
root.innerHTML =
  '<h2>Core</h2><form data-testid="lit-upload"><label><input type="checkbox" data-accept> Accept changes</label><label>Layout<select data-layout><option>dropzone</option><option>input</option></select></label><label>Size<select data-size><option>s</option><option selected>m</option><option>l</option></select></label><fieldset><legend>Documents</legend></fieldset><button type="reset">Reset form</button><output data-request></output></form>';
const element = document.createElement('lab-file-upload');
Object.assign(element, limits, { value: [] });
requiredElement<HTMLSelectElement>('[data-layout]', root).addEventListener('change', (event) => {
  element.setAttribute('variant', (event.currentTarget as HTMLSelectElement).value);
});
requiredElement<HTMLSelectElement>('[data-size]', root).addEventListener('change', (event) => {
  element.setAttribute('size', (event.currentTarget as HTMLSelectElement).value);
});
const checkbox = requiredElement<HTMLInputElement>('[data-accept]', root);
const output = requiredElement('[data-request]', root);
element.addEventListener('value-change', (event) => {
  const d = (event as CustomEvent<LabFileChangeDetails>).detail;
  output.textContent = JSON.stringify(d.value.map((file) => file.name));
  output.dataset.fileStamp = String(d.value[0]?.lastModified ?? '');
  if (checkbox.checked) element.value = d.value;
  submitOnChange(element.form);
});
requiredElement('fieldset', root).append(element);
const localForm = document.createElement('form');
localForm.dataset.testid = 'lit-local';
const local = document.createElement('lab-file-upload');
Object.assign(local, limits);
local.addEventListener('value-change', () => submitOnChange(local.form));
localForm.append(local);
const reset = document.createElement('button');
reset.type = 'reset';
reset.textContent = 'Reset form';
localForm.append(reset);
root.append(localForm);
const previewEnabled = new URLSearchParams(location.search).has('file-preview');
const previewFiles = [new File(['preview'], 'preview.txt', { type: 'text/plain' })];
const pendingPreview = new Promise<void>(() => {});
function PendingPreview(): never {
  document.documentElement.setAttribute('data-file-preview-rendering', '');
  throw pendingPreview;
}
function Harness() {
  const [value, setValue] = useState<File[]>([]);
  const [accept, setAccept] = useState(false);
  const [request, setRequest] = useState<{ names: string[]; stamp?: number }>({ names: [] });
  const [preview, setPreview] = useState(false);
  const [variant, setVariant] = useState<'dropzone' | 'input'>('dropzone');
  const [size, setSize] = useState<'s' | 'm' | 'l'>('m');
  const controlledForm = useRef<HTMLFormElement>(null);
  const localForm = useRef<HTMLFormElement>(null);
  return (
    <>
      <h2>React</h2>
      <form data-testid="react-upload" ref={controlledForm}>
        <label>
          Layout
          <select
            value={variant}
            onChange={(event) =>
              setVariant(event.currentTarget.value === 'input' ? 'input' : 'dropzone')
            }
          >
            <option>dropzone</option>
            <option>input</option>
          </select>
        </label>
        <label>
          Size
          <select
            value={size}
            onChange={(event) =>
              setSize(
                event.currentTarget.value === 's'
                  ? 's'
                  : event.currentTarget.value === 'l'
                    ? 'l'
                    : 'm',
              )
            }
          >
            <option>s</option>
            <option>m</option>
            <option>l</option>
          </select>
        </label>
        <label>
          <input
            type="checkbox"
            checked={accept}
            onChange={(event) => setAccept(event.currentTarget.checked)}
          />{' '}
          Accept changes
        </label>
        <fieldset>
          <legend>Documents</legend>
          <Suspense fallback={<p>Loading preview</p>}>
            <FileUpload
              {...limits}
              name={preview ? 'preview-files' : limits.name}
              variant={variant}
              size={size}
              value={preview ? previewFiles : value}
              onValueChange={(detail) => {
                setRequest({
                  names: detail.value.map((file) => file.name),
                  stamp: detail.value[0]?.lastModified,
                });
                if (accept) setValue(detail.value);
                submitOnChange(controlledForm.current);
              }}
            />
            {preview && <PendingPreview />}
          </Suspense>
        </fieldset>
        {previewEnabled && (
          <button type="button" onClick={() => startTransition(() => setPreview(true))}>
            Preview replacing files
          </button>
        )}
        <button type="reset">Reset form</button>
        <output data-request="" data-file-stamp={request.stamp}>
          {JSON.stringify(request.names)}
        </output>
      </form>
      <form data-testid="react-local" ref={localForm}>
        <FileUpload {...limits} onValueChange={() => submitOnChange(localForm.current)} />
        <button type="reset">Reset form</button>
      </form>
    </>
  );
}
createRoot(requiredElement('#react-root')).render(<Harness />);
