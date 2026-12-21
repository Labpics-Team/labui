'use client';
import {
  type LabFileChangeDetails,
  type LabFileLimits,
  type LabFileRejection,
  type LabFileUploadMessages,
  type LabFileUploadSize,
  type LabFileUploadVariant,
  acceptedFileValue,
  applyFileRemovalFocus,
  captureFileRemovalFocus,
  fileChangeHandlers,
  fileErrorText,
  fileLimitsValid,
  fileUploadKey,
  fileUploadMessages,
  fileUploadModule,
  refuseFileDrop,
  syncFileInput,
} from '@labpics/ui-core/file-upload/contract';
import type { CSSProperties, HTMLAttributes, MutableRefObject, ReactNode } from 'react';
import { Component, createRef, useId, useRef, useState } from 'react';
import { Button } from './button.js';
import { FileArtwork, FileDropBorder, FileGlyph } from './components/file-artwork.js';
import { useClientLayoutEffect, useNativeForm } from './use-native-form.js';
import { useZag } from './use-zag.js';
import '@labpics/ui-core/file-upload.css';

export interface FileUploadProps extends LabFileLimits {
  variant?: LabFileUploadVariant;
  size?: LabFileUploadSize;
  value?: readonly File[];
  defaultValue?: readonly File[];
  onValueChange?: (details: LabFileChangeDetails) => void;
  label?: string;
  description?: string;
  locale?: string;
  messages?: Partial<LabFileUploadMessages>;
  name?: string;
  form?: string;
  disabled?: boolean;
  readOnly?: boolean;
  required?: boolean;
  invalid?: boolean;
  error?: string;
  allowDrop?: boolean;
  id?: string;
  className?: string;
  style?: CSSProperties;
}
type RemovalFocus = ReturnType<typeof captureFileRemovalFocus>;
interface SurfaceProps extends HTMLAttributes<HTMLDivElement> {
  removalFocus: MutableRefObject<RemovalFocus>;
}

class FileUploadSurface extends Component<SurfaceProps, object, RemovalFocus> {
  private readonly root = createRef<HTMLDivElement>();

  override getSnapshotBeforeUpdate(): RemovalFocus {
    return captureFileRemovalFocus(this.root.current);
  }

  override componentDidUpdate(_props: SurfaceProps, _state: object, focus: RemovalFocus): void {
    this.props.removalFocus.current = focus;
  }

  override render(): ReactNode {
    const { removalFocus: _focus, ...attributes } = this.props;
    return <div ref={this.root} {...attributes} />;
  }
}

export function FileUpload({
  variant = 'dropzone',
  size = 'm',
  value,
  defaultValue = [],
  onValueChange,
  accept = '',
  maxFiles = 1,
  minFileSize = 0,
  maxFileSize = Number.POSITIVE_INFINITY,
  label = 'Files',
  description = '',
  locale = 'en-US',
  messages = {},
  name,
  form,
  disabled = false,
  readOnly = false,
  required = false,
  invalid = false,
  error = '',
  allowDrop = true,
  id,
  className,
  style,
}: FileUploadProps): ReactNode {
  const generated = useId();
  const machineId = id || generated;
  const formInput = useRef<HTMLInputElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const removalFocus = useRef<RemovalFocus>(null);
  const initial = useRef(defaultValue);
  const [local, setLocal] = useState<readonly File[]>(() => [...defaultValue]);
  const [rejections, setRejections] = useState<LabFileRejection[]>([]);
  const [fieldsetDisabled, setFieldsetDisabled] = useState(false);
  const [, setRevision] = useState(0);
  const limits = { accept, maxFiles, minFileSize, maxFileSize };
  const effectiveDisabled = disabled || fieldsetDisabled || !fileLimitsValid(limits);
  const files = acceptedFileValue(value ?? local, limits);
  const text = fileUploadMessages(locale, messages);
  const labelId = `${machineId}:label`;
  const descriptionId = `${machineId}:description`;
  const syncAcceptedForm = (accepted: readonly File[]) => {
    const native = formInput.current;
    if (!native) return;
    syncFileInput(native, accepted);
    if (accepted.length && name) native.name = name;
    else native.removeAttribute('name');
    native.setCustomValidity(
      effectiveDisabled || readOnly
        ? ''
        : invalid
          ? error || text.invalid
          : required && !accepted.length
            ? text.required
            : '',
    );
  };
  const latest = useRef({ files, commit: (_detail: LabFileChangeDetails) => {} });
  const commit = (detail: LabFileChangeDetails) => {
    if (effectiveDisabled || readOnly) return;
    if (value === undefined) latest.current.files = acceptedFileValue(detail.value, limits);
    // A consumer can submit in the callback. Publish what this field owns,
    // not the picker's proposed FileList, before notifying that consumer.
    syncAcceptedForm(latest.current.files);
    if (value === undefined) setLocal(detail.value);
    setRejections(detail.rejectedFiles);
    onValueChange?.(detail);
  };
  const [changes] = useState(() =>
    fileChangeHandlers(
      () => latest.current.files,
      (detail) => latest.current.commit(detail),
    ),
  );
  const api = useZag(fileUploadModule, {
    id: machineId,
    ...limits,
    name,
    acceptedFiles: files,
    allowDrop,
    preventDocumentDrop: false,
    disabled: effectiveDisabled,
    readOnly,
    required: required && !readOnly,
    locale,
    translations: { dropzone: label, deleteFile: (file) => `${text.remove} ${file.name}` },
    ...changes,
  });
  useNativeForm(
    formInput,
    () => {
      if (value === undefined) setLocal(initial.current);
      setRejections([]);
      setRevision((current) => current + 1);
    },
    setFieldsetDisabled,
  );
  useClientLayoutEffect(() => {
    // Suspended renders do not own this form until React commits them.
    latest.current = { files, commit };
    syncAcceptedForm(files);
    const focus = removalFocus.current;
    removalFocus.current = null;
    applyFileRemovalFocus(focus);
  });
  const { role: _dropRole, ...dropProps } = api.getDropzoneProps({ disableClick: true });
  const pickerProps = api.getHiddenInputProps();
  const canDrop = allowDrop && !effectiveDisabled && !readOnly;
  const names = files.map((file) => file.name).join(', ');
  const triggerLabel = `${text.choose}: ${label}${names ? `. ${names}` : ''}`;
  return (
    <FileUploadSurface
      {...api.getRootProps()}
      removalFocus={removalFocus}
      id={id}
      className={className}
      style={style}
      data-lab-file-upload=""
      data-variant={variant}
      data-size={size}
      data-disabled={effectiveDisabled || undefined}
    >
      <input {...pickerProps} name={undefined} required={false} className="lab-file-input" />
      {/* Clearing the chooser allows the same path to be picked again. It must not
          empty the accepted attachment that the native form will submit. */}
      <input
        ref={formInput}
        type="file"
        form={form}
        className="lab-file-input"
        style={pickerProps.style}
        multiple={maxFiles > 1}
        disabled={effectiveDisabled}
        required={required && !readOnly}
        aria-hidden="true"
        tabIndex={-1}
        onFocus={() => trigger.current?.focus()}
      />
      <span className="lab-file-a11y" id={labelId}>
        {label}
        {required ? ' *' : ''}
      </span>
      <p className={description ? 'lab-file-description' : 'lab-file-a11y'} id={descriptionId}>
        {description || text.drop}
      </p>
      <fieldset
        className="lab-file-group"
        data-file-focus-fallback=""
        tabIndex={-1}
        aria-labelledby={labelId}
        aria-describedby={descriptionId}
        aria-disabled={effectiveDisabled || readOnly || undefined}
      >
        <div
          {...dropProps}
          className="lab-file-zone"
          aria-label={undefined}
          onDragOver={(event) => {
            if (canDrop) dropProps.onDragOver?.(event);
            else refuseFileDrop(event);
          }}
          onDrop={(event) => {
            if (!canDrop) {
              refuseFileDrop(event);
              return;
            }
            event.preventDefault();
            event.stopPropagation();
            api.setClipboardFiles(event.dataTransfer);
            dropProps.onDragLeave?.(event);
          }}
          aria-labelledby={undefined}
          aria-describedby={undefined}
          data-invalid={invalid || undefined}
          data-has-files={files.length > 0 || undefined}
          data-disabled={effectiveDisabled || undefined}
          aria-disabled={effectiveDisabled || readOnly || undefined}
        >
          <FileDropBorder />
          {variant === 'input' ? (
            <button
              ref={trigger}
              type="button"
              className="lab-file-compact"
              data-file-trigger=""
              aria-label={triggerLabel}
              disabled={effectiveDisabled || readOnly}
              onClick={() => api.openFilePicker()}
            >
              {files.length ? (
                <FileGlyph />
              ) : (
                <span className="lab-file-choice">{text.choose}</span>
              )}
              <span className="lab-file-summary" title={names}>
                {names || text.empty}
              </span>
            </button>
          ) : files.length ? (
            <button
              ref={trigger}
              type="button"
              className="lab-file-selected"
              data-file-trigger=""
              aria-label={triggerLabel}
              disabled={effectiveDisabled || readOnly}
              onClick={() => api.openFilePicker()}
            >
              <FileArtwork id={machineId} />
              <span className="lab-file-label">{names}</span>
            </button>
          ) : (
            <>
              <FileArtwork id={machineId} />
              <h3 className="lab-file-label">
                {label}
                {required ? ' *' : ''}
              </h3>
              <p className="lab-file-or">{text.or}</p>
              <Button
                ref={trigger}
                className="lab-file-browse"
                data-file-trigger=""
                type="accent"
                kind="fill"
                size="l"
                disabled={effectiveDisabled || readOnly}
                onClick={() => api.openFilePicker()}
              >
                {text.choose}
              </Button>
            </>
          )}
        </div>
      </fieldset>
      <ul className="lab-file-list" aria-label={label}>
        {files.map((file) => (
          <li key={fileUploadKey(file)} className="lab-file-item">
            <div className="lab-file-info">
              <span className="lab-file-name">{file.name}</span>
              <span className="lab-file-size">{api.getFileSize(file)}</span>
            </div>
            <Button
              type="neutral"
              kind="ghost"
              size="s"
              data-file-remove=""
              aria-label={`${text.remove} ${file.name}`}
              disabled={effectiveDisabled || readOnly}
              onClick={() => api.deleteFile(file)}
            >
              {text.remove}
            </Button>
          </li>
        ))}
      </ul>
      {files.length ? (
        <Button
          type="neutral"
          kind="ghost"
          size="s"
          disabled={effectiveDisabled || readOnly}
          data-file-clear=""
          onClick={() => api.clearFiles()}
        >
          {text.clear}
        </Button>
      ) : null}
      <output className="lab-file-errors">
        {rejections.map((rejection) => (
          <span key={fileUploadKey(rejection.file)} className="lab-file-rejection">
            {rejection.file.name}:{' '}
            {rejection.errors.map((code) => fileErrorText(code, text)).join(' ')}
          </span>
        ))}
      </output>
      {invalid && (
        <p className="lab-file-errors" role="alert">
          {error || text.invalid}
        </p>
      )}
    </FileUploadSurface>
  );
}
