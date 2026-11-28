import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const file = (name: string, content = 'hello') => ({
  name,
  mimeType: name.endsWith('.txt') ? 'text/plain' : 'image/png',
  buffer: Buffer.from(content),
});
for (const renderer of ['lit', 'react'])
  test.describe(`${renderer} file upload`, () => {
    test.beforeEach(async ({ page }) => {
      await page.goto('/_fixtures/file-upload.html');
    });
    test('controlled refusal preserves accepted data, choosing and removal update actual FormData', async ({
      page,
    }) => {
      const form = page.getByTestId(`${renderer}-upload`);
      const input = form.locator('input[type=file]');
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
      const input = form.locator('input[type=file]');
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
    test('reset cancellation and fieldset disabling follow the native form', async ({ page }) => {
      const local = page.getByTestId(`${renderer}-local`);
      await local.locator('input[type=file]').setInputFiles(file('one.txt'));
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
      const report = await new AxeBuilder({ page })
        .include(`[data-testid="${renderer}-local"]`)
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
        .analyze();
      expect(report.violations).toEqual([]);
    });
  });
