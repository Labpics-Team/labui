import { expect, test } from '@playwright/test';
import { assertAxeAA, assertLabelContrast } from './support/axe.js';

test('Disabling a button does not hide a missing name or image description', async ({ page }) => {
  await page.setContent(`<!doctype html><html lang="en"><title>Receipt</title>
    <body><main>
      <button id="save" disabled></button>
      <div role="group" aria-disabled="true" data-disabled="true">
        <img id="receipt" src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7">
      </div>
    </main></body></html>`);

  const failure = await assertAxeAA(page).catch((error: Error) => error.message);
  expect(failure).toMatch(/button-name.*#save/s);
  expect(failure).toMatch(/image-alt.*#receipt/s);

  await page.locator('#save').evaluate((button) => {
    button.textContent = 'Save';
    button.setAttribute('style', 'color: #eee; background: white');
  });
  await page.locator('#receipt').evaluate((image) => image.setAttribute('alt', 'Paid receipt'));
  await assertAxeAA(page);
});

test('Text must stay legible after its color blends with the background', async ({ page }) => {
  await page.setContent(`<main style="background: black">
    <span id="same" style="color: white; background: white">Save</span>
    <span id="faint" style="color: rgb(255 255 255 / 10%)">Save</span>
    <span id="clear" style="color: white">Save</span>
  </main>`);

  await expect(assertLabelContrast(page.locator('#same'))).rejects.toThrow(/1\.00:1/);
  await expect(assertLabelContrast(page.locator('#faint'))).rejects.toThrow(/1\.2\d:1/);
  await assertLabelContrast(page.locator('#clear'));
});
