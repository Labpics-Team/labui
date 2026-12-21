import { defaultConfig } from '@labpics/ui-tokens';
import { expect, test } from '@playwright/test';

test('dialog panels stay above their scrims and follow the caller’s layers', async ({ page }) => {
  await page.goto('/dialog.html');

  const { levels, startAt, gap } = defaultConfig.zIndex;
  const deployed = await page.evaluate((names) => {
    const style = getComputedStyle(document.documentElement);
    return names.map((name) => style.getPropertyValue(`--lab-z-${name}`).trim());
  }, levels);
  const layer = (name: string) => String(startAt + levels.indexOf(name) * gap);
  expect(deployed).toEqual(levels.map(layer));

  for (const [id, theme] of [
    ['lit-dialog', 'dark'],
    ['react-dialog', 'light'],
  ] as const) {
    await test.step(id, async () => {
      await page.getByTestId('theme-select').selectOption(theme);
      const host = page.getByTestId(id);
      const trigger = host.getByRole('button', { name: 'Open', exact: true });
      await trigger.click();
      const plane = host.locator('dialog:modal');
      await expect(plane).toBeVisible();
      // A set of layer names cannot tell whether the scrim steals this click.
      const action = host.getByTestId(`${id}-action`);
      await action.click();
      await expect(plane).toBeVisible();

      const scrim = plane.locator('[part="backdrop"], .lab-dialog-backdrop');
      const panel = plane.locator('[part="positioner"], .lab-dialog-positioner');
      await expect(scrim).toHaveCSS('z-index', layer('modal-underlay'));
      await expect(panel).toHaveCSS('z-index', layer('modal'));

      // Equal defaults can mask hardcoded values or a portal outside the caller's theme.
      await host.evaluate((element) => {
        element.style.setProperty('--lab-z-modal-underlay', '41');
        element.style.setProperty('--lab-z-modal', '42');
      });
      await expect(scrim).toHaveCSS('z-index', '41');
      await expect(panel).toHaveCSS('z-index', '42');
      await action.click();
      await expect(plane).toBeVisible();
      await plane.getByRole('button', { name: 'Close' }).click();
      await expect(host.locator('dialog')).toBeHidden();
      await expect(trigger).toBeFocused();
    });
  }
});
