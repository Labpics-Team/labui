/**
 * СГЕНЕРИРОВАНО @labpics/adapter-codegen — НЕ РЕДАКТИРОВАТЬ вручную.
 * Источник истины: packages/adapter-codegen/manifest.generated.json,
 * выведенный из исходников @labpics/ui-core (тэги lab-*, @property, события).
 * Регенерация: pnpm --filter @labpics/adapter-codegen generate.
 * Правки вносить в генератор/манифест, иначе перегенерация их сотрёт.
 */
import { type LabComponent, createLabComponent } from '../runtime/create-lab-component.js';
import '@labpics/ui-core/file-upload';
import type { LabFileUpload } from '@labpics/ui-core/file-upload';

/** Пропы <lab-file-upload>, взятые прямо из класса ядра (LabFileUpload). */
export type FileUploadProps = Pick<LabFileUpload, 'value' | 'variant' | 'size' | 'defaultValue' | 'accept' | 'maxFiles' | 'minFileSize' | 'maxFileSize' | 'allowDrop' | 'label' | 'description' | 'locale' | 'name' | 'messages' | 'disabled' | 'readonly' | 'required' | 'invalid' | 'error'>;

/**
 * <FileUpload> — тонкая Vue-обёртка над <lab-file-upload>.
 * События: onValueChange.
 */
export const FileUpload: LabComponent<FileUploadProps, 'value-change'> = createLabComponent<
  FileUploadProps,
  'value-change'
>('lab-file-upload', {
  specs: [
      { name: 'value', attr: 'value', kind: 'prop' },
      { name: 'variant', attr: 'variant', kind: 'string' },
      { name: 'size', attr: 'size', kind: 'string' },
      { name: 'defaultValue', attr: 'defaultValue', kind: 'prop' },
      { name: 'accept', attr: 'accept', kind: 'string' },
      { name: 'maxFiles', attr: 'max-files', kind: 'string' },
      { name: 'minFileSize', attr: 'min-file-size', kind: 'string' },
      { name: 'maxFileSize', attr: 'max-file-size', kind: 'string' },
      { name: 'allowDrop', attr: 'allow-drop', kind: 'boolean' },
      { name: 'label', attr: 'label', kind: 'string' },
      { name: 'description', attr: 'description', kind: 'string' },
      { name: 'locale', attr: 'locale', kind: 'string' },
      { name: 'name', attr: 'name', kind: 'string' },
      { name: 'messages', attr: 'messages', kind: 'prop' },
      { name: 'disabled', attr: 'disabled', kind: 'boolean' },
      { name: 'readonly', attr: 'readonly', kind: 'boolean' },
      { name: 'required', attr: 'required', kind: 'boolean' },
      { name: 'invalid', attr: 'invalid', kind: 'boolean' },
      { name: 'error', attr: 'error', kind: 'string' },
  ],
  events: ['value-change'],
});
