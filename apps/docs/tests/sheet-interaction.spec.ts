import type { LabSheet } from '@labpics/ui-core/sheet';
import { expect, test } from '@playwright/test';

test('Closing a non-modal Sheet leaves typing in the field the user clicked', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 1000, height: 812 });
  await page.goto('/_fixtures/sheet.html');
  await page.locator('lab-sheet').evaluate((host: LabSheet) => {
    host.modal = false;
  });
  const trigger = page.getByRole('button', { name: 'Изменить настройки', exact: true });
  await trigger.click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  expect(await dialog.evaluate((el) => el.matches(':popover-open'))).toBe(true);
  const outside = page.getByRole('button', { name: 'Внешнее действие' });
  await outside.focus();
  await expect(outside).toBeFocused();
  await page.getByRole('textbox', { name: 'Название пространства' }).focus();
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();
  await trigger.click();
  await expect(dialog).toBeVisible();
  const outsideInput = page.getByRole('textbox', { name: 'Внешний ввод' });
  await outsideInput.click();
  await expect(dialog).toBeHidden();
  await page.keyboard.press('q');
  await expect(outsideInput).toHaveValue('q');
  await expect(outsideInput).toBeFocused();
});

test('A Sheet releases the page at the end of its exit unless it reopens', async ({ page }) => {
  const exit = 320;
  await page.clock.install({ time: new Date(0) });
  await page.clock.pauseAt(60_000);
  await page.goto('/_fixtures/sheet.html');
  const sheet = page.locator('lab-sheet');
  await sheet.evaluate((host, duration) => {
    host.style.setProperty('--lab-motion-entrance-duration', '0ms');
    host.style.setProperty('--lab-motion-exit-duration', `${duration / 1000}s`);
    host.style.setProperty('--lab-motion-exit-easing', 'linear');
  }, exit);
  const trigger = page.getByRole('button', { name: 'Изменить настройки', exact: true });
  const dialog = page.getByRole('dialog');
  const handle = dialog.getByRole('button', { name: 'Изменить высоту панели' });
  const top = () => handle.evaluate((el) => el.getBoundingClientRect().top);
  await trigger.click();
  await expect(dialog).toBeVisible();
  await page.clock.runFor(32);
  const opened = await top();
  await page.keyboard.press('Escape');
  await page.clock.runFor(exit / 2);
  const viewport = await page.evaluate(() => ({ width: innerWidth, height: innerHeight }));
  const progress = ((await top()) - opened) / (viewport.height - opened);
  expect(progress, 'The linear exit should be halfway down').toBeGreaterThan(1 / 3);
  expect(progress, 'The linear exit should be halfway down').toBeLessThan(2 / 3);
  await expect(dialog).toBeVisible();

  // Keep hold past the old deadline, then let go near the bottom.
  await handle.hover();
  await page.mouse.down();
  await page.mouse.move(viewport.width / 2, viewport.height - 64, { steps: 4 });
  await page.clock.runFor(exit);
  await expect(sheet).toHaveJSProperty('open', true);
  const held = await top();
  await page.mouse.up();
  await page.clock.runFor(exit / 2);
  await expect(sheet).toHaveJSProperty('open', false);
  expect(await dialog.isVisible(), 'Releasing the handle starts a fresh exit').toBe(true);
  expect(await top()).toBeGreaterThan(held);

  await sheet.evaluate((host: LabSheet) => {
    host.open = true;
  });
  await page.clock.runFor(exit);
  await expect(dialog).toBeVisible();
  const field = page.getByRole('textbox', { name: 'Название пространства' });
  await field.fill('Черновик');
  await expect(field).toBeFocused();
  await sheet.evaluate((host) => host.style.setProperty('--lab-motion-exit-easing', 'initial'));
  await page.keyboard.press('Escape');
  await page.clock.runFor(exit / 2);
  const departure = ((await top()) - opened) / (viewport.height - opened);
  expect(departure, 'The default exit accelerates even without CSS').toBeLessThan(0.5);
  // Rotation during dismissal should not restart the exit.
  const resized = await page.evaluateHandle(() => ({
    done: new Promise<void>((resolve) =>
      addEventListener('resize', () => resolve(), { once: true }),
    ),
  }));
  await page.setViewportSize({ width: 720, height: 900 });
  await resized.evaluate(({ done }) => done);
  // Let the last animation frame commit and release focus.
  await page.clock.runFor(exit / 2 + 32);
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();
  const outside = page.getByRole('textbox', { name: 'Внешний ввод' });
  await outside.click();
  await page.keyboard.press('x');
  await expect(outside).toHaveValue('x');
});
