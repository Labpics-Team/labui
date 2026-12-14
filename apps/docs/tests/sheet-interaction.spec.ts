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
