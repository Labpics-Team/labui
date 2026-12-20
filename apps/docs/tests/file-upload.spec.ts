import { mkdirSync, renameSync, utimesSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import AxeBuilder from '@axe-core/playwright';
import { type Locator, expect, test } from '@playwright/test';
const artifactDirectory = process.env.LABUI_FILE_ARTIFACTS;
if (artifactDirectory) mkdirSync(artifactDirectory, { recursive: true });

const file = (name: string, content = 'hello') => ({
  name,
  mimeType: name.endsWith('.txt') ? 'text/plain' : 'image/png',
  buffer: Buffer.from(content),
});
// Only the native chooser has Zag's ID, not React's separate form value.
const picker = (form: Locator) => form.locator('input[type="file"][id]');
async function captureSubmissions(form: Locator, autoSave = true): Promise<void> {
  await form.evaluate((node: HTMLFormElement, automatic) => {
    let count = 0;
    if (automatic) node.setAttribute('data-submit-on-change', '');
    node.addEventListener('submit', async (event) => {
      event.preventDefault();
      node.setAttribute('data-submissions', String(++count));
      const files = new FormData(node).getAll('files') as File[];
      const sent = await Promise.all(files.map(async (file) => [file.name, await file.text()]));
      node.setAttribute('data-sent', JSON.stringify(sent));
    });
  }, autoSave);
}

for (const renderer of ['lit', 'react'])
  test.describe(`${renderer} file upload`, () => {
    test.beforeEach(async ({ page }) => {
      await page.goto('/_fixtures/file-upload.html');
    });
    test('compact input keeps its three authored sizes and controlled selection', async ({
      page,
    }) => {
      const form = page.getByTestId(`${renderer}-upload`);
      await form.getByRole('combobox', { name: 'Layout', exact: true }).selectOption('input');
      const button = form.locator('.lab-file-compact');
      for (const [size, height, radius] of [
        ['s', '40px', '9999px'],
        ['m', '48px', '16px'],
        ['l', '56px', '16px'],
      ] as const) {
        await form.getByRole('combobox', { name: 'Size', exact: true }).selectOption(size);
        await expect(button).toHaveCSS('height', height);
        await expect(button).toHaveCSS('border-radius', radius);
      }
      await expect(button).toHaveCSS('font-size', '16px');
      await expect(button).toContainText('No files selected.');
      const chooserPromise = page.waitForEvent('filechooser');
      await button.focus();
      await button.press('Enter');
      await (await chooserPromise).setFiles(file('report.txt'));
      await expect(form.locator('[data-request]')).toHaveText('["report.txt"]');
      await expect(button).toContainText('No files selected.');
      await form.getByRole('checkbox', { name: 'Accept changes' }).check();
      await picker(form).setInputFiles(file('report.txt'));
      await expect(button).toContainText('report.txt');
      await expect(button.locator('.lab-file-icon')).toHaveCSS('width', '24px');
      await form.getByRole('combobox', { name: 'Layout', exact: true }).selectOption('dropzone');
      await expect(form.locator('.lab-file-selected')).toContainText('report.txt');
      await form.getByRole('combobox', { name: 'Layout', exact: true }).selectOption('input');
      expect(
        await form.evaluate((node) =>
          new FormData(node as HTMLFormElement)
            .getAll('files')
            .map((entry) => (entry as File).name),
        ),
      ).toEqual(['report.txt']);
      await form.getByRole('button', { name: 'Remove report.txt', exact: true }).click();
      await expect(button).toContainText('No files selected.');
      expect(await form.evaluate((node) => (node as HTMLFormElement).checkValidity())).toBe(false);
      const report = await new AxeBuilder({ page })
        .include(`[data-testid="${renderer}-upload"]`)
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
        .analyze();
      expect(report.violations).toEqual([]);
    });
    test('authored artwork, accepted file, real drag feedback and disabled state render together', async ({
      page,
    }) => {
      const form = page.getByTestId(`${renderer}-upload`);
      const zone = form.locator('.lab-file-zone');
      await page.mouse.move(0, 0);
      await expect(zone).toHaveCSS('border-radius', '24px');
      await expect(zone.locator('.lab-file-label')).toHaveCSS('font-size', '24px');
      await expect(zone.locator('.lab-file-art')).toHaveCSS('width', '256px');
      await expect(zone.locator('.lab-file-art')).toHaveCSS('height', '128px');
      await expect(zone.locator('[data-art-state="rest"]')).toHaveCSS('display', 'inline');
      if (artifactDirectory)
        await zone.screenshot({ path: join(artifactDirectory, `${renderer}-dropzone.png`) });
      await zone.hover();
      await expect(zone.locator('[data-art-state="hover"]')).toHaveCSS('display', 'inline');
      const data = await page.evaluateHandle(() => {
        const transfer = new DataTransfer();
        transfer.items.add(new File(['hello'], 'report.txt', { type: 'text/plain' }));
        return transfer;
      });
      await zone.dispatchEvent('dragenter', { dataTransfer: data });
      await zone.dispatchEvent('dragover', { dataTransfer: data });
      await expect(zone).toHaveAttribute('data-dragging', '');
      await expect(zone.locator('[data-art-state="drag"]')).toHaveCSS('display', 'inline');
      await expect(zone.locator('[data-art-state="hover"]')).toHaveCSS('display', 'none');
      await expect(zone.locator('.lab-file-art')).toHaveCSS('width', '320px');
      const bounds = await zone.evaluate((element) => {
        const border = element.querySelector('.lab-file-drop-border');
        if (!border) throw new Error('Missing drag border');
        return {
          zone: element.getBoundingClientRect().height,
          border: border.getBoundingClientRect().height,
        };
      });
      expect(Math.abs(bounds.zone - bounds.border)).toBeLessThan(1);
      await expect(zone.locator('.lab-file-drop-border rect')).toHaveCSS(
        'stroke-dasharray',
        '0.01px, 8px',
      );
      if (artifactDirectory)
        await zone.screenshot({ path: join(artifactDirectory, `${renderer}-drag.png`) });
      await form.getByRole('checkbox', { name: 'Accept changes' }).check();
      await zone.dispatchEvent('drop', { dataTransfer: data });
      await data.dispose();
      await expect(zone.locator('[data-art-state="active"]')).toHaveCSS('display', 'inline');
      await expect(zone.locator('.lab-file-selected')).toContainText('report.txt');
      if (artifactDirectory)
        await zone.screenshot({ path: join(artifactDirectory, `${renderer}-active.png`) });
      await form.getByRole('combobox', { name: 'Layout', exact: true }).selectOption('input');
      if (artifactDirectory)
        await zone.screenshot({ path: join(artifactDirectory, `${renderer}-input.png`) });
      await form.getByRole('group', { name: 'Documents', exact: true }).evaluate((node) => {
        (node as HTMLFieldSetElement).disabled = true;
      });
      await expect(zone.locator('.lab-file-compact')).toBeDisabled();
      expect(
        await zone.locator('.lab-file-icon').evaluate((icon) => getComputedStyle(icon).color),
      ).toBe(await zone.evaluate((element) => getComputedStyle(element).color));
      expect(await form.evaluate((node) => (node as HTMLFormElement).checkValidity())).toBe(true);
    });
    test('controlled refusal preserves accepted data, choosing and removal update actual FormData', async ({
      page,
    }) => {
      const form = page.getByTestId(`${renderer}-upload`);
      const input = picker(form);
      await input.setInputFiles(file('report.txt'));
      await expect(form.locator('[data-request]')).toHaveText('["report.txt"]');
      await expect(form.locator('.lab-file-item')).toHaveCount(0);
      expect(
        await form.evaluate((node) =>
          new FormData(node as HTMLFormElement).getAll('files').map((file) => (file as File).name),
        ),
      ).toEqual([]);
      await form.getByRole('checkbox', { name: 'Accept changes' }).check();
      await input.setInputFiles(file('report.txt'));
      await expect(form.locator('.lab-file-name')).toHaveText('report.txt');
      expect(
        await form.evaluate((node) =>
          new FormData(node as HTMLFormElement).getAll('files').map((file) => (file as File).name),
        ),
      ).toEqual(['report.txt']);
      await form.getByRole('button', { name: 'Remove report.txt', exact: true }).click();
      await expect(form.locator('.lab-file-item')).toHaveCount(0);
      expect(await form.evaluate((node) => (node as HTMLFormElement).checkValidity())).toBe(false);
    });
    test('file type, size and total count are real selection constraints', async ({ page }) => {
      const form = page.getByTestId(`${renderer}-local`);
      const input = picker(form);
      await input.setInputFiles(file('image.png'));
      await expect(form.getByRole('status')).toContainText('File type is not accepted');
      await input.setInputFiles(file('large.txt', '123456789'));
      await expect(form.getByRole('status')).toContainText('File is too large');
      await input.setInputFiles(file('empty.txt', ''));
      await expect(form.getByRole('status')).toContainText('File is too small');
      await input.setInputFiles([file('one.txt'), file('two.txt')]);
      await expect(form.locator('.lab-file-item')).toHaveCount(2);
      await input.setInputFiles(file('three.txt'));
      await expect(form.getByRole('status')).toContainText('Too many files');
      await expect(form.locator('.lab-file-item')).toHaveCount(2);
    });
    test('submitting on file change only sends accepted files', async ({ page }) => {
      const autoSave = async (id: string) => {
        const form = page.getByTestId(`${renderer}-${id}`);
        await captureSubmissions(form);
        return form;
      };
      const local = await autoSave('local');
      await picker(local).setInputFiles(file('new.txt', 'new'));
      await expect(local).toHaveAttribute('data-sent', JSON.stringify([['new.txt', 'new']]));
      await expect(local).toHaveAttribute('data-submissions', '1');

      const controlled = page.getByTestId(`${renderer}-upload`);
      const accept = controlled.getByRole('checkbox', { name: 'Accept changes' });
      await accept.check();
      await picker(controlled).setInputFiles(file('accepted.txt', 'previous'));
      await expect(controlled.locator('.lab-file-name')).toHaveText('accepted.txt');
      await accept.uncheck();
      await autoSave('upload');
      await picker(controlled).setInputFiles(file('new.txt', 'new'));
      await expect(controlled).toHaveAttribute(
        'data-sent',
        JSON.stringify([['accepted.txt', 'previous']]),
      );
      await expect(controlled).toHaveAttribute('data-submissions', '1');
      await expect(controlled.locator('.lab-file-name')).toHaveText('accepted.txt');
    });
    test('one attachment can be replaced by a corrected file with the same name', async ({
      page,
    }, testInfo) => {
      await page.goto('/_fixtures/file-upload.html?single-file');
      const form = page.getByTestId(`${renderer}-upload`);
      await form.getByRole('checkbox', { name: 'Accept changes' }).check();
      const picker = form.locator('[data-file-trigger]');
      const first = testInfo.outputPath('previous', 'report.txt');
      const replacement = testInfo.outputPath('corrected', 'report.txt');
      for (const [path, content] of [
        [first, 'old'],
        [replacement, 'new'],
      ] as const) {
        mkdirSync(dirname(path), { recursive: true });
        writeFileSync(path, content);
        utimesSync(path, 1700000000, 1700000000);
        const opened = page.waitForEvent('filechooser');
        await picker.click();
        await (await opened).setFiles(path);
        await expect
          .poll(() =>
            form.evaluate((node: HTMLFormElement) =>
              (new FormData(node).get('files') as File | null)?.text(),
            ),
          )
          .toBe(content);
      }

      const revised = testInfo.outputPath('corrected', 'next.txt');
      writeFileSync(revised, 'now');
      utimesSync(revised, 1700000300, 1700000300);
      renameSync(revised, replacement);
      const reopened = page.waitForEvent('filechooser');
      await picker.click();
      await (await reopened).setFiles(replacement);
      await expect(form.locator('[data-request]')).toHaveAttribute(
        'data-file-stamp',
        '1700000300000',
      );

      await captureSubmissions(form, false);
      await form.evaluate((node) => {
        const save = document.createElement('button');
        save.textContent = 'Save attachment';
        node.append(save);
      });
      await form.getByRole('button', { name: 'Save attachment' }).click();
      await expect(form).toHaveAttribute('data-submissions', '1');
      await expect(form).toHaveAttribute('data-sent', JSON.stringify([['report.txt', 'now']]));
    });

    test('reset cancellation and fieldset disabling follow the native form', async ({ page }) => {
      const local = page.getByTestId(`${renderer}-local`);
      await picker(local).setInputFiles(file('one.txt'));
      await expect(local.locator('.lab-file-item')).toHaveCount(1);
      await local.evaluate((node) =>
        node.addEventListener('reset', (event) => event.preventDefault(), { once: true }),
      );
      await local.getByRole('button', { name: 'Reset form' }).click();
      await expect(local.locator('.lab-file-item')).toHaveCount(1);
      await local.getByRole('button', { name: 'Reset form' }).click();
      await expect(local.locator('.lab-file-item')).toHaveCount(0);
      const form = page.getByTestId(`${renderer}-upload`);
      await form.getByRole('group', { name: 'Documents', exact: true }).evaluate((node) => {
        (node as HTMLFieldSetElement).disabled = true;
      });
      await expect(form.getByRole('button', { name: 'Choose files', exact: true })).toBeDisabled();
      expect(await form.evaluate((node) => (node as HTMLFormElement).checkValidity())).toBe(true);
    });
    test('an unavailable upload refuses a dragged file without taking over other drags', async ({
      page,
      browserName,
    }, testInfo) => {
      const form = page.getByTestId(`${renderer}-upload`);
      await form.getByRole('checkbox', { name: 'Accept changes' }).check();
      const section = form.getByRole('group', { name: 'Documents', exact: true });
      await section.evaluate((node: HTMLFieldSetElement) => {
        node.disabled = true;
      });
      await expect(form.getByRole('button', { name: 'Choose files', exact: true })).toBeDisabled();
      const zone = form.locator('.lab-file-zone');
      const refused = await zone.evaluate((element) => {
        const files = new DataTransfer();
        files.items.add(new File(['file'], 'report.txt', { type: 'text/plain' }));
        const text = new DataTransfer();
        text.setData('text/plain', 'Text belongs to the surrounding editor');
        const send = (type: string, dataTransfer: DataTransfer) =>
          !element.dispatchEvent(
            new DragEvent(type, { dataTransfer, bubbles: true, cancelable: true }),
          );
        return {
          fileDrag: send('dragover', files),
          fileDrop: send('drop', files),
          textDrag: send('dragover', text),
          textDrop: send('drop', text),
        };
      });
      expect(refused).toEqual({ fileDrag: true, fileDrop: true, textDrag: false, textDrop: false });
      await expect(form.locator('.lab-file-item')).toHaveCount(0);

      if (renderer !== 'react' || browserName !== 'chromium') return;
      // A native form listener can claim the drag before React delegates it to the child.
      await form.evaluate((node: HTMLFormElement) => {
        node.addEventListener('dragover', (event) => {
          if (!event.dataTransfer) return;
          event.preventDefault();
          event.dataTransfer.dropEffect = 'copy';
        });
        node.addEventListener('drop', (event) => {
          event.preventDefault();
          node.setAttribute('data-received-file', event.dataTransfer?.files[0]?.name ?? '');
        });
      });
      mkdirSync(testInfo.outputDir, { recursive: true });
      const path = testInfo.outputPath('report.txt');
      writeFileSync(path, 'file');
      await zone.scrollIntoViewIfNeeded();
      const box = await zone.boundingBox();
      if (!box) throw new Error('Missing document dropzone');
      const cdp = await page.context().newCDPSession(page);
      try {
        for (const type of ['dragEnter', 'dragOver', 'drop'] as const) {
          await cdp.send('Input.dispatchDragEvent', {
            type,
            x: box.x + 24,
            y: box.y + 24,
            data: { items: [], files: [path], dragOperationsMask: 1 },
          });
        }
      } finally {
        await cdp.detach();
      }
      await expect(form).toHaveAttribute('data-received-file', 'report.txt');
      await expect(form.locator('.lab-file-item')).toHaveCount(0);
    });
    test('native chooser, drag and drop, and accessible structure work on the public path', async ({
      page,
    }) => {
      const form = page.getByTestId(`${renderer}-local`);
      const chooserPromise = page.waitForEvent('filechooser');
      await form.getByRole('button', { name: 'Choose files', exact: true }).click();
      await (await chooserPromise).setFiles(file('one.txt'));
      await expect(form.locator('.lab-file-item')).toHaveCount(1);
      const data = await page.evaluateHandle(() => {
        const transfer = new DataTransfer();
        transfer.items.add(new File(['two'], 'two.txt', { type: 'text/plain' }));
        return transfer;
      });
      await form.locator('.lab-file-zone').dispatchEvent('dragover', { dataTransfer: data });
      await form.locator('.lab-file-zone').dispatchEvent('drop', { dataTransfer: data });
      await data.dispose();
      await expect(form.locator('.lab-file-item')).toHaveCount(2);
      await picker(form).setInputFiles(file('image.png'));
      await expect(form.getByRole('status')).toContainText('File type is not accepted');
      const report = await new AxeBuilder({ page })
        .include(`[data-testid="${renderer}-local"]`)
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
        .analyze();
      expect(report.violations).toEqual([]);
    });
    test('keyboard removal leaves a practical next action in FileUpload', async ({ page }) => {
      const form = page.getByTestId(`${renderer}-upload`);
      const accept = form.getByRole('checkbox', { name: 'Accept changes' });
      const choose = form.getByRole('button', { name: 'Choose files', exact: true });
      const first = form.getByRole('button', { name: 'Remove one.txt', exact: true });
      const next = form.getByRole('button', { name: 'Remove two.txt', exact: true });

      await accept.check();
      await picker(form).setInputFiles([file('one.txt'), file('two.txt')]);
      await expect(next).toBeVisible();
      await accept.uncheck();
      await first.press('Enter');
      await expect(form.locator('[data-request]')).toHaveText('["two.txt"]');
      await expect(first).toBeFocused();

      await accept.check();
      await first.press('Enter');
      await expect(first).toHaveCount(0);
      await expect(next).toBeFocused();
      await page.keyboard.press('Enter');
      await expect(choose).toBeFocused();

      const chooser = page.waitForEvent('filechooser');
      await page.keyboard.press('Enter');
      await (await chooser).setFiles(file('replacement.txt', 'new'));
      await expect(form.locator('.lab-file-name')).toHaveText('replacement.txt');
      await captureSubmissions(form);
      await form.evaluate((node: HTMLFormElement) => node.requestSubmit());
      await expect(form).toHaveAttribute('data-submissions', '1');
      await expect(form).toHaveAttribute('data-sent', JSON.stringify([['replacement.txt', 'new']]));
    });
  });

test('React submits the committed attachment during a pending preview', async ({ page }) => {
  await page.goto('/_fixtures/file-upload.html?file-preview');
  const form = page.getByTestId('react-upload');
  const accept = form.getByRole('checkbox', { name: 'Accept changes' });
  await accept.check();
  await picker(form).setInputFiles(file('accepted.txt', 'previous'));
  await expect(form.locator('.lab-file-name')).toHaveText('accepted.txt');
  await accept.uncheck();
  await captureSubmissions(form);
  await form.getByRole('button', { name: 'Preview replacing files' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-file-preview-rendering', '');
  await expect(form.locator('.lab-file-name')).toHaveText('accepted.txt');
  await picker(form).setInputFiles(file('new.txt', 'new'));
  await expect(form.locator('[data-request]')).toHaveText('["accepted.txt","new.txt"]');
  await expect(form).toHaveAttribute('data-sent', JSON.stringify([['accepted.txt', 'previous']]));
  await expect(form).toHaveAttribute('data-submissions', '1');
});
