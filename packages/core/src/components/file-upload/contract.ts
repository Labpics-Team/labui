import { getActiveElement, isShadowRoot } from '@zag-js/dom-query';
import * as fileUpload from '@zag-js/file-upload';
import type { MachineModule, SchemaOf } from '../../behaviors/types.js';

export type LabFileUploadVariant = 'dropzone' | 'input';
export type LabFileUploadSize = 's' | 'm' | 'l';
export {
  fileArtworkSvg,
  fileIconSvg,
  fileArtworkTree,
  fileDropBorderSvg,
  fileDropBorderTree,
  fileIconTree,
  type FileArtworkNode,
} from './artwork.js';
export interface LabFileLimits {
  accept?: string;
  minFileSize?: number;
  maxFileSize?: number;
  maxFiles?: number;
}
export interface LabFileRejection {
  file: File;
  errors: readonly string[];
}
export interface LabFileChangeDetails {
  value: File[];
  rejectedFiles: LabFileRejection[];
}
interface FileRemovalFocus {
  root: HTMLElement;
  control: HTMLElement;
  index: number;
}

function fileFocusScope(root: HTMLElement) {
  const tree = root.getRootNode();
  return isShadowRoot(tree) ? tree : root.ownerDocument;
}

/** @internal Read the actual focused action before the accepted list is replaced. */
export function captureFileRemovalFocus(root: HTMLElement | null): FileRemovalFocus | null {
  if (!root) return null;
  const control = fileFocusScope(root).activeElement?.closest<HTMLElement>(
    '[data-file-remove], [data-file-clear]',
  );
  if (!control || !root.contains(control)) return null;
  const index = Array.from(root.querySelectorAll('[data-file-remove]')).indexOf(control);
  return { root, control, index };
}

/** @internal Keep the same list position; only restore a control that actually disappeared. */
export function applyFileRemovalFocus(focus: FileRemovalFocus | null): void {
  if (!focus) return;
  const { root, control, index } = focus;
  if (!root.isConnected || control.isConnected) return;
  const scope = fileFocusScope(root);
  const doc = root.ownerDocument;
  const active = getActiveElement(scope) ?? getActiveElement(doc);
  if (active && active !== doc.body && active !== doc.documentElement) return;

  const removers = root.querySelectorAll<HTMLElement>('[data-file-remove]');
  const choices = [
    index < 0 ? null : removers.item(Math.min(index, removers.length - 1)),
    root.querySelector<HTMLElement>('[data-file-trigger]'),
    root.querySelector<HTMLElement>('[data-file-focus-fallback]'),
  ];
  for (const candidate of choices) {
    if (!candidate || candidate.matches('[disabled], :disabled')) continue;
    candidate.focus();
    if (scope.activeElement === candidate) return;
  }
}

/** Zag notifies accepted/rejected stores separately. Commit their one selection together. */
export function fileChangeHandlers(
  current: () => File[],
  commit: (detail: LabFileChangeDetails) => void,
) {
  let queued = false;
  let accepted: File[] | undefined;
  let rejected: LabFileRejection[] = [];
  const flush = () => {
    if (queued) return;
    queued = true;
    queueMicrotask(() => {
      const detail = { value: accepted ?? current(), rejectedFiles: rejected };
      queued = false;
      accepted = undefined;
      rejected = [];
      commit(detail);
    });
  };
  return {
    onFileAccept: ({ files }: { files: File[] }) => {
      accepted = files;
      rejected = [];
      flush();
    },
    onFileReject: ({ files }: { files: LabFileRejection[] }) => {
      rejected = files;
      flush();
    },
  };
}
const fileActions = fileUpload.machine.implementations?.actions;

/** @internal Shared chooser and drop behavior for renderer-owned file values. */
export const fileUploadModule: MachineModule<SchemaOf<fileUpload.Service>, fileUpload.Api> = {
  connect: fileUpload.connect,
  machine: {
    ...fileUpload.machine,
    implementations: {
      ...fileUpload.machine.implementations,
      actions: {
        ...fileActions,
        // The form projection belongs to the renderer, not to the temporary picker.
        syncInputElement() {},
        setEventFiles(args) {
          const { context, computed, event, prop } = args;
          if (prop('disabled') || prop('readOnly')) return;
          if (
            !fileActions?.setFiles ||
            computed('multiple') ||
            context.get('acceptedFiles').length !== 1 ||
            event.files?.length !== 1 ||
            prop('transformFiles')
          ) {
            fileActions?.setEventFiles?.(args);
            return;
          }

          // Validate the new choice as a fresh selection, not an addition to the slot.
          // The renderer owns the accepted File, including after a rejected replacement.
          fileActions.setFiles({
            ...args,
            context: {
              ...context,
              set(key, update) {
                if (key !== 'acceptedFiles') return context.set(key, update);
                const files = typeof update === 'function' ? update(context.get(key)) : update;
                if (Array.isArray(files) && files.length)
                  prop('onFileAccept')?.({ files: files as File[] });
              },
            },
          });
        },
      },
    },
  },
};

export interface LabFileUploadMessages {
  choose: string;
  or: string;
  remove: string;
  clear: string;
  drop: string;
  empty: string;
  required: string;
  invalid: string;
  type: string;
  tooLarge: string;
  tooSmall: string;
  tooMany: string;
  duplicate: string;
}
export function fileUploadMessages(
  locale = 'en-US',
  overrides: Partial<LabFileUploadMessages> = {},
): LabFileUploadMessages {
  return {
    ...(locale.toLowerCase().startsWith('ru')
      ? {
          choose: 'Выбрать файлы',
          or: 'или',
          remove: 'Удалить',
          clear: 'Очистить',
          drop: 'Перетащите файлы сюда или выберите на устройстве.',
          empty: 'Файлы не выбраны.',
          required: 'Выберите файл.',
          invalid: 'Не удалось принять файл.',
          type: 'Недопустимый тип файла.',
          tooLarge: 'Файл слишком большой.',
          tooSmall: 'Файл слишком маленький.',
          tooMany: 'Превышено число файлов.',
          duplicate: 'Файл уже выбран.',
        }
      : {
          choose: 'Choose files',
          or: 'or',
          remove: 'Remove',
          clear: 'Clear files',
          drop: 'Drop files here or choose them on your device.',
          empty: 'No files selected.',
          required: 'Choose a file.',
          invalid: 'This file cannot be accepted.',
          type: 'File type is not accepted.',
          tooLarge: 'File is too large.',
          tooSmall: 'File is too small.',
          tooMany: 'Too many files.',
          duplicate: 'File is already selected.',
        }),
    ...overrides,
  };
}
/** Stable metadata key for progress or errors supplied by the application. */
export function fileUploadKey(file: Pick<File, 'name' | 'size' | 'lastModified' | 'type'>): string {
  return JSON.stringify([file.name, file.size, file.lastModified, file.type]);
}
export function fileLimitsValid({
  minFileSize = 0,
  maxFileSize = Number.POSITIVE_INFINITY,
  maxFiles = 1,
}: LabFileLimits): boolean {
  return (
    Number.isFinite(minFileSize) &&
    minFileSize >= 0 &&
    maxFileSize >= minFileSize &&
    Number.isInteger(maxFiles) &&
    maxFiles > 0
  );
}
export function fileProblems(
  file: Pick<File, 'name' | 'type' | 'size'>,
  limits: LabFileLimits,
): string[] {
  if (!fileLimitsValid(limits) || !Number.isFinite(file.size) || file.size < 0)
    return ['FILE_INVALID'];
  const accept = (limits.accept ?? '')
    .toLowerCase()
    .split(',')
    .map((type) => type.trim())
    .filter(Boolean);
  const name = file.name.toLowerCase();
  const type = file.type.toLowerCase();
  const errors: string[] = [];
  if (
    accept.length &&
    !accept.some((rule) =>
      rule.startsWith('.')
        ? name.endsWith(rule)
        : rule.endsWith('/*')
          ? type.startsWith(rule.slice(0, -1))
          : type === rule,
    )
  )
    errors.push('FILE_INVALID_TYPE');
  if (file.size < (limits.minFileSize ?? 0)) errors.push('FILE_TOO_SMALL');
  if (file.size > (limits.maxFileSize ?? Number.POSITIVE_INFINITY)) errors.push('FILE_TOO_LARGE');
  return errors;
}
/** Supplied values pass the same constraints as newly selected files. */
export function acceptedFileValue(value: readonly File[], limits: LabFileLimits): File[] {
  if (!fileLimitsValid(limits) || value.length > (limits.maxFiles ?? 1)) return [];
  const keys = new Set<string>();
  return value.filter((file) => {
    if (fileProblems(file, limits).length) return false;
    const key = fileUploadKey(file);
    if (keys.has(key)) return false;
    keys.add(key);
    return true;
  });
}
export function fileErrorText(error: string, messages: LabFileUploadMessages): string {
  return (
    (
      {
        FILE_INVALID_TYPE: messages.type,
        FILE_TOO_LARGE: messages.tooLarge,
        FILE_TOO_SMALL: messages.tooSmall,
        TOO_MANY_FILES: messages.tooMany,
        FILE_EXISTS: messages.duplicate,
      } as Record<string, string>
    )[error] ?? messages.invalid
  );
}
/** @internal Refusing a file locally must not ask the browser to open it. */
export function refuseFileDrop(
  event: Pick<DragEvent, 'dataTransfer' | 'defaultPrevented' | 'preventDefault' | 'type'>,
): void {
  const transfer = event.dataTransfer;
  // Preserve a native parent's drop effect if its listener ran before React's delegation.
  if (!transfer?.types.includes('Files') || event.defaultPrevented) return;
  event.preventDefault();
  if (event.type === 'dragover') transfer.dropEffect = 'none';
}

/** Project only accepted files. Browser cancellation must not erase the accepted list. */
export function syncFileInput(input: HTMLInputElement, files: readonly File[]): void {
  if (
    Array.from(input.files ?? []).length === files.length &&
    Array.from(input.files ?? []).every((file, index) => file === files[index])
  )
    return;
  if (!files.length) {
    input.value = '';
    return;
  }
  const Transfer = input.ownerDocument.defaultView?.DataTransfer;
  if (!Transfer) return;
  const data = new Transfer();
  for (const file of files) data.items.add(file);
  input.files = data.files;
}
