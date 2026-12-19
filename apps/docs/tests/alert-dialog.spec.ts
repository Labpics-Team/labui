import { expect, test } from '@playwright/test';
import { overlayFocus } from './overlay-focus';

test.beforeEach(async ({ page }) => {
  await page.goto('/alert-dialog.html');
});

test('delivered HTML includes the Lit alert and React island', async ({ request }) => {
  const body = await (await request.get('/alert-dialog.html')).text();
  expect(body).toContain('<lab-alert-dialog');
  expect(body).toContain('id="react-root"');
});

for (const renderer of ['lit', 'react']) {
  test(`${renderer}: authored actions, semantics and safe focus`, async ({ page }) => {
    const host = page.getByTestId(`${renderer}-alert`);
    await host.getByRole('button', { name: 'Open alert' }).click();
    const dialog = host.getByRole('alertdialog');
    await expect(dialog).toBeVisible();
    await expect(dialog).toHaveAttribute('aria-modal', 'true');
    await expect(dialog).toHaveAccessibleName('Are you absolutely sure?');
    await expect(dialog).toHaveAccessibleDescription(/This action cannot be undone/);
    await expect(dialog.getByRole('button', { name: 'Cancel', exact: true })).toBeFocused();
    await expect(dialog.getByRole('button', { name: 'Close', exact: true })).toHaveCount(0);
    await page.evaluate(() => document.fonts.ready);
    await expect
      .poll(() =>
        host.locator('.lab-alert-dialog').evaluate((node) => node.getBoundingClientRect().width),
      )
      .toBe(480);
  });

  test(`${renderer}: outside click retains the decision; Escape returns focus`, async ({
    page,
  }) => {
    const host = page.getByTestId(`${renderer}-alert`);
    const trigger = host.getByRole('button', { name: 'Open alert' });
    await trigger.click();
    const dialog = host.getByRole('alertdialog');
    await expect(dialog.getByRole('button', { name: 'Cancel', exact: true })).toBeFocused();
    await page.mouse.click(5, 5);
    await expect(dialog).toBeVisible();
    await expect
      .poll(() => page.evaluate(() => getComputedStyle(document.documentElement).overflow))
      .toBe('hidden');
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expect(trigger).toBeFocused();
    await expect
      .poll(() => page.evaluate(() => getComputedStyle(document.documentElement).overflow))
      .not.toBe('hidden');
  });

  test(`${renderer}: Tab reaches both actions and remains within native modality`, async ({
    page,
  }) => {
    const host = page.getByTestId(`${renderer}-alert`);
    await host.getByRole('button', { name: 'Open alert' }).click();
    const dialog = host.getByRole('alertdialog');
    await expect(dialog.getByRole('button', { name: 'Cancel', exact: true })).toBeFocused();
    let reachedConfirm = false;
    for (let index = 0; index < 6; index++) {
      expect((await dialog.evaluate(overlayFocus)).inside).toBe(true);
      reachedConfirm ||= await dialog
        .getByRole('button', { name: 'Continue', exact: true })
        .evaluate((node) => node.matches(':focus'));
      await page.keyboard.press('Tab');
    }
    expect(reachedConfirm).toBe(true);
  });

  test(`${renderer}: actual example accepts Cancel and confirmation`, async ({ page }) => {
    const host = page.getByTestId(`${renderer}-alert`);
    const trigger = host.getByRole('button', { name: 'Open alert' });
    const dialog = host.getByRole('alertdialog');
    for (const label of ['Cancel', 'Continue']) {
      await trigger.click();
      await dialog.getByRole('button', { name: label, exact: true }).click();
      await expect(dialog).toBeHidden();
      await expect(trigger).toBeFocused();
    }
  });
}
