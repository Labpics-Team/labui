import * as fileUpload from '@zag-js/file-upload';
import { VanillaMachine, normalizeProps } from '@zag-js/vanilla';
import { type TemplateResult, css, html, isServer, nothing, unsafeCSS } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import { unsafeHTML } from 'lit/directives/unsafe-html.js';
import type { SchemaOf } from '../../behaviors/types.js';
import { LabFormElement } from '../../lit/lab-form-element.js';
import type { ZagController } from '../../lit/zag-controller.js';
import '../button/index.js';
import {
  type LabFileChangeDetails,
  type LabFileRejection,
  type LabFileUploadMessages,
  type LabFileUploadSize,
  type LabFileUploadVariant,
  acceptedFileValue,
  applyFileRemovalFocus,
  captureFileRemovalFocus,
  fileArtworkSvg,
  fileChangeHandlers,
  fileDropBorderSvg,
  fileErrorText,
  fileIconSvg,
  fileLimitsValid,
  fileUploadKey,
  fileUploadMessages,
  refuseFileDrop,
  syncFileInput,
} from './contract.js';
import { fileUploadCss } from './styles.js';
const artwork = fileArtworkSvg('lab-file');
const fileGlyph = fileIconSvg();
const dropBorder = fileDropBorderSvg();

type Schema = SchemaOf<fileUpload.Service>;
/** File selection and constraints; uploading belongs to the application's transport. */
export class LabFileUpload extends LabFormElement {
  static override properties = {
    value: { attribute: false },
    variant: { reflect: true },
    size: { reflect: true },
    defaultValue: { attribute: false },
    accept: {},
    maxFiles: { type: Number, attribute: 'max-files' },
    minFileSize: { type: Number, attribute: 'min-file-size' },
    maxFileSize: { type: Number, attribute: 'max-file-size' },
    allowDrop: { type: Boolean, attribute: 'allow-drop' },
    label: {},
    description: {},
    locale: {},
    name: { reflect: true },
    messages: { type: Object },
    disabled: { type: Boolean, reflect: true },
    readonly: { type: Boolean, reflect: true },
    required: { type: Boolean, reflect: true },
    invalid: { type: Boolean, reflect: true },
    error: {},
    localValue: { state: true },
    rejections: { state: true },
  };
  declare value: readonly File[] | null;
  declare variant: LabFileUploadVariant;
  declare size: LabFileUploadSize;
  declare defaultValue: readonly File[];
  declare accept: string;
  declare maxFiles: number;
  declare minFileSize: number;
  declare maxFileSize: number;
  declare allowDrop: boolean;
  declare label: string;
  declare description: string;
  declare locale: string;
  declare name: string;
  declare messages: Partial<LabFileUploadMessages>;
  declare disabled: boolean;
  declare readonly: boolean;
  declare required: boolean;
  declare invalid: boolean;
  declare error: string;
  private declare localValue: readonly File[] | undefined;
  private declare rejections: LabFileRejection[];
  private initialValue?: readonly File[];
  private removalFocus: ReturnType<typeof captureFileRemovalFocus> = null;
  private readonly controller: ZagController<Schema, fileUpload.Api>;
  private readonly changes = fileChangeHandlers(
    () => this.currentValue,
    (detail) => this.change(detail),
  );
  constructor() {
    super();
    this.value = null;
    this.variant = 'dropzone';
    this.size = 'm';
    this.defaultValue = [];
    this.accept = '';
    this.maxFiles = 1;
    this.minFileSize = 0;
    this.maxFileSize = Number.POSITIVE_INFINITY;
    this.allowDrop = true;
    this.label = 'Files';
    this.description = '';
    this.locale = 'en-US';
    this.name = '';
    this.messages = {};
    this.disabled = false;
    this.readonly = false;
    this.required = false;
    this.invalid = false;
    this.error = '';
    this.localValue = undefined;
    this.rejections = [];
    this.controller = this.runMachine(fileUpload, () => this.machineProps());
  }
  static override styles = [
    css`:host { display: block; min-inline-size: 0; }`,
    unsafeCSS(fileUploadCss),
  ];
  private get limits() {
    return {
      accept: this.accept,
      maxFiles: this.maxFiles,
      minFileSize: this.minFileSize,
      maxFileSize: this.maxFileSize,
    };
  }
  private get text() {
    return fileUploadMessages(this.locale, this.messages);
  }
  private get effectiveDisabled() {
    return this.disabled || this.disabledByForm || !fileLimitsValid(this.limits);
  }
  get currentValue(): File[] {
    return acceptedFileValue(
      this.value ?? this.localValue ?? this.initialValue ?? this.defaultValue,
      this.limits,
    );
  }
  private change(detail: LabFileChangeDetails): void {
    if (this.effectiveDisabled || this.readonly) return;
    this.rejections = detail.rejectedFiles;
    if (this.value === null) this.localValue = detail.value;
    const input = this.renderRoot?.querySelector<HTMLInputElement>('input');
    if (input) this.syncAcceptedForm(input);
    if (!this.restoringForm)
      this.dispatchEvent(
        new CustomEvent<LabFileChangeDetails>('value-change', {
          detail,
          bubbles: true,
          composed: true,
        }),
      );
    this.requestUpdate();
  }
  private machineProps(): fileUpload.Props {
    return {
      id: 'lab-file',
      ids: { hiddenInput: 'lab-file-input' },
      ...this.limits,
      acceptedFiles: this.currentValue,
      disabled: this.effectiveDisabled,
      readOnly: this.readonly,
      required: this.required && !this.readonly,
      allowDrop: this.allowDrop,
      preventDocumentDrop: false,
      locale: this.locale,
      translations: {
        dropzone: this.label,
        deleteFile: (file) => `${this.text.remove} ${file.name}`,
      },
      ...this.changes,
    };
  }
  private get api(): fileUpload.Api {
    return isServer || !this.isConnected
      ? fileUpload.connect(
          new VanillaMachine(fileUpload.machine, () => this.machineProps()).service,
          normalizeProps,
        )
      : this.controller.api;
  }
  protected override willUpdate(): void {
    this.initialValue ??= [...this.defaultValue];
    if (!isServer)
      this.removalFocus = captureFileRemovalFocus(
        this.renderRoot.querySelector<HTMLElement>('[data-lab-file-upload]'),
      );
  }
  protected override restoreFormState(): void {
    if (this.value === null) this.localValue = this.initialValue ?? this.defaultValue;
    this.rejections = [];
    this.requestUpdate();
  }
  override formStateRestoreCallback(state: string | File | FormData): void {
    if (this.value !== null || typeof state === 'string') return;
    const restored =
      state instanceof FormData
        ? Array.from(state.values()).filter((file): file is File => typeof file !== 'string')
        : [state];
    this.localValue = acceptedFileValue(restored, this.limits);
    this.rejections = [];
    this.requestUpdate();
  }
  clear(): void {
    this.api.clearFiles();
  }
  override render(): TemplateResult {
    const files = this.currentValue;
    const text = this.text;
    const api = this.api;
    const disabled = this.effectiveDisabled;
    const names = files.map((file) => file.name).join(', ');
    const triggerLabel = `${text.choose}: ${this.label}${names ? `. ${names}` : ''}`;
    return html`<div data-lab-file-upload data-variant=${this.variant} data-size=${this.size} ?data-disabled=${disabled}>
      <input id="lab-file-input" class="lab-file-input" type="file" tabindex="-1" aria-hidden="true"
        accept=${this.accept} ?multiple=${this.maxFiles > 1} ?disabled=${disabled} ?required=${this.required && !this.readonly}>
      <span class="lab-file-a11y" id="lab-file-label">${this.label}${this.required ? ' *' : ''}</span>
      <p class=${this.description ? 'lab-file-description' : 'lab-file-a11y'} id="lab-file-description">${this.description || text.drop}</p>
      <div class="lab-file-zone" data-file-focus-fallback tabindex="-1" role="group" aria-labelledby="lab-file-label" aria-describedby="lab-file-description" ?data-invalid=${this.invalid}
        ?data-has-files=${files.length > 0} ?data-disabled=${disabled} aria-disabled=${disabled || this.readonly ? 'true' : nothing}>
        ${unsafeHTML(dropBorder)}
        ${
          this.variant === 'input'
            ? html`<button type="button" class="lab-file-compact" data-file-trigger aria-label=${triggerLabel}
          ?disabled=${disabled || this.readonly} @click=${() => api.openFilePicker()}>
          ${files.length ? unsafeHTML(fileGlyph) : html`<span class="lab-file-choice">${text.choose}</span>`}
          <span class="lab-file-summary" title=${names}>${names || text.empty}</span></button>`
            : files.length
              ? html`<button type="button" class="lab-file-selected" data-file-trigger aria-label=${triggerLabel}
            ?disabled=${disabled || this.readonly} @click=${() => api.openFilePicker()}>
            ${unsafeHTML(artwork)}<span class="lab-file-label">${names}</span></button>`
              : html`${unsafeHTML(artwork)}<h3 class="lab-file-label">${this.label}${this.required ? ' *' : ''}</h3>
            <p class="lab-file-or">${text.or}</p>
            <lab-button class="lab-file-browse" data-file-trigger type="accent" kind="fill" size="l" ?disabled=${disabled || this.readonly}
              @click=${() => api.openFilePicker()}>${text.choose}</lab-button>`
        }
      </div>
      <ul class="lab-file-list" aria-label=${this.label}>${repeat(
        files,
        fileUploadKey,
        (file) => html`<li class="lab-file-item">
        <div class="lab-file-info"><span class="lab-file-name">${file.name}</span><span class="lab-file-size">${api.getFileSize(file)}</span></div>
        <lab-button data-file-remove type="neutral" kind="ghost" size="s" aria-label=${`${text.remove} ${file.name}`} ?disabled=${disabled || this.readonly}
          @click=${() => api.deleteFile(file)}>${text.remove}</lab-button>
      </li>`,
      )}</ul>
      ${files.length ? html`<lab-button data-file-clear type="neutral" kind="ghost" size="s" ?disabled=${disabled || this.readonly} @click=${() => this.clear()}>${text.clear}</lab-button>` : nothing}
      <output class="lab-file-errors">${this.rejections.map((rejection) => html`<span class="lab-file-rejection">${rejection.file.name}: ${rejection.errors.map((error) => fileErrorText(error, text)).join(' ')}</span>`)}</output>
      ${this.invalid ? html`<p class="lab-file-errors" role="alert">${this.error || text.invalid}</p>` : nothing}
    </div>`;
  }
  override updated(): void {
    const api = this.api;
    const input = this.renderRoot.querySelector<HTMLInputElement>('input');
    const zone = this.renderRoot.querySelector<HTMLElement>('.lab-file-zone');
    if (!input || !zone) return;
    this.controller.spread(input, {
      ...api.getHiddenInputProps(),
      id: 'lab-file-input',
      name: undefined,
      disabled: this.effectiveDisabled,
      onClick: (event: MouseEvent) => {
        event.stopPropagation();
        if (this.readonly) event.preventDefault();
      },
      onFocus: () => this.renderRoot.querySelector<HTMLElement>('[data-file-trigger]')?.focus(),
    });
    const dropProps = api.getDropzoneProps({ disableClick: true });
    const canDrop = () => this.allowDrop && !this.effectiveDisabled && !this.readonly;
    this.controller.spread(zone, {
      ...dropProps,
      role: 'group',
      'aria-label': undefined,
      onDragOver: (event: DragEvent) => {
        if (canDrop()) dropProps.onDragOver?.(event);
        else refuseFileDrop(event);
      },
      onDrop: (event: DragEvent) => {
        if (!canDrop()) {
          refuseFileDrop(event);
          return;
        }
        event.preventDefault();
        event.stopPropagation();
        // Flat files use DataTransfer directly; no nonstandard directory-entry dependency.
        api.setClipboardFiles(event.dataTransfer);
        dropProps.onDragLeave?.(event);
      },
      'aria-labelledby': 'lab-file-label',
      'aria-describedby': 'lab-file-description',
      tabIndex: -1,
    });
    this.syncAcceptedForm(input);
    const focus = this.removalFocus;
    this.removalFocus = null;
    // The empty dropzone can have just mounted a new LabButton.
    if (focus && !focus.control.isConnected) queueMicrotask(() => applyFileRemovalFocus(focus));
  }
  private syncAcceptedForm(input: HTMLInputElement): void {
    const files = this.currentValue;
    syncFileInput(input, files);
    const data = new FormData();
    if (this.name) for (const file of files) data.append(this.name, file, file.name);
    this.internals?.setFormValue(this.effectiveDisabled || !files.length ? null : data, data);
    const error = this.invalid
      ? this.error || this.text.invalid
      : !this.readonly && this.required && !files.length
        ? this.text.required
        : '';
    const trigger = this.renderRoot.querySelector<HTMLElement>('[data-file-trigger]');
    this.internals?.setValidity(
      error && !this.effectiveDisabled && !this.readonly ? { customError: true } : {},
      error,
      trigger ?? undefined,
    );
  }
}
declare global {
  interface HTMLElementTagNameMap {
    'lab-file-upload': LabFileUpload;
  }
}
if (!customElements.get('lab-file-upload')) customElements.define('lab-file-upload', LabFileUpload);
