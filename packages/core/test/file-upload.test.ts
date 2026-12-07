import { describe, expect, it } from 'vitest';
import {
  acceptedFileValue,
  fileLimitsValid,
  fileProblems,
} from '../src/components/file-upload/contract.js';
import { html, renderToString } from '../src/ssr/index.js';
import '../src/components/file-upload/index.js';

describe('File Upload contract', () => {
  const file = new File(['abc'], 'report.txt', { type: 'text/plain', lastModified: 1 });
  it('applies type, size and count restrictions to supplied values', () => {
    expect(acceptedFileValue([file], { accept: 'text/*', maxFileSize: 3 })).toEqual([file]);
    expect(acceptedFileValue([file], { accept: '.pdf' })).toEqual([]);
    expect(fileProblems(file, { minFileSize: 4 })).toEqual(['FILE_TOO_SMALL']);
    expect(fileProblems(file, { maxFileSize: 2 })).toEqual(['FILE_TOO_LARGE']);
    expect(acceptedFileValue([file, file], { maxFiles: 2 })).toEqual([file]);
    expect(fileLimitsValid({ maxFiles: 0 })).toBe(false);
  });
  it('renders the empty picker and constraints before hydration', () => {
    const out = renderToString(
      html`<lab-file-upload .value=${[]} label="Attachments" accept=".pdf" disabled required></lab-file-upload>`,
    );
    expect(out).toContain('Attachments');
    expect(out).toMatch(/<input[^>]*type="file"[^>]*disabled/);
    expect(out).toContain('aria-disabled="true"');
    expect(out).toContain('accept=".pdf"');
    expect(out).toContain('Choose files');
    expect(out).toContain('data-variant="dropzone"');
  });
  it('renders the compact picker with its authored size before hydration', () => {
    const out = renderToString(
      html`<lab-file-upload variant="input" size="s" label="Attachments" accept=".txt" required></lab-file-upload>`,
    );
    expect(out).toContain('data-variant="input"');
    expect(out).toContain('data-size="s"');
    expect(out).toMatch(/<button[^>]*class="lab-file-compact"/);
    expect(out).toContain('No files selected.');
    expect(out).toContain('accept=".txt"');
    expect(out).not.toContain('class="lab-file-art"');
  });
  it('rejects non-serializable file objects at the server/client boundary', () => {
    expect(() =>
      renderToString(html`<lab-file-upload .value=${[file]}></lab-file-upload>`),
    ).toThrow('JSON-serializable SSR input');
  });
});
