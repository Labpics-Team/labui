import { type Locator, expect, test } from '@playwright/test';

// PW 1.55.1's WebKit role lookup includes replaced slot fallback (a 0×0 box).
// Keep strict uniqueness among rendered controls; the separate ARIA/Tab oracle
// below also proves the fallback never becomes a second accessible trigger.
// Keep navigation behavior covered through actual user interactions.
const commandsTrigger = (scope: Locator) =>
  scope.getByRole('button', { name: 'Commands', exact: true }).filter({ visible: true });

for (const renderer of ['lit', 'react']) {
  test.describe(`${renderer} action menus and Dock`, () => {
    test.beforeEach(async ({ page }) => {
      await page.goto('/_fixtures/navigation.html');
      await expect(page.getByTestId('react').getByRole('navigation')).toBeVisible();
    });

    test('composed trigger contributes one accessible button and one keyboard stop', async ({
      page,
    }) => {
      const wrap = page.getByTestId(renderer);
      const host = wrap.getByTestId('menu');
      const trigger = commandsTrigger(host);
      await expect(trigger).toHaveCount(1);
      await expect.poll(() => host.ariaSnapshot()).toBe('- button "Commands"');
      await wrap.locator('[data-action="accept"]').focus();
      await page.keyboard.press('Tab');
      await expect(trigger).toBeFocused();
      await page.keyboard.press('Tab');
      await expect(wrap.getByRole('group', { name: 'Design file' })).toBeFocused();
      await page.keyboard.press('Shift+Tab');
      await expect(trigger).toBeFocused();
      await page.keyboard.press('Enter');
      await expect(host.getByRole('menu', { name: 'Commands', exact: true })).toBeFocused();
      await page.keyboard.press('Escape');
      await expect(trigger).toBeFocused();
    });

    test('context menu opens at the object and restores keyboard focus', async ({ page }) => {
      const context = page.getByTestId(renderer).getByTestId('context');
      const target = context.getByRole('group', { name: 'Design file' });
      await context.locator('.target-preview').click({ button: 'right' });
      const menu = context.getByRole('menu', { name: 'Design file', exact: true });
      await expect(menu).toBeVisible();
      expect((await menu.boundingBox())?.width).toBe(256);
      expect((await menu.getByRole('menuitem', { name: 'Rename' }).boundingBox())?.height).toBe(40);
      await expect(menu).toBeFocused();
      await page.keyboard.press('Escape');
      await expect(menu).toBeHidden();
      await target.focus();
      await page.keyboard.press('Shift+F10');
      await expect(menu).toBeFocused();
      await page.keyboard.press('ArrowDown');
      await expect(menu.getByRole('menuitem', { name: 'Rename' })).toHaveAttribute(
        'data-highlighted',
        '',
      );
      await page.keyboard.press('Escape');
      await expect(target).toBeFocused();
    });

    test('updating context commands preserves the file title draft', async ({ page }) => {
      const wrap = page.getByTestId(renderer);
      const context = wrap.getByTestId('context');
      const target = context.getByRole('group', { name: 'Design file' });
      const title = context.getByRole('textbox', { name: 'File title' });
      await target.focus();
      await page.keyboard.press('Tab');
      await expect(title).toBeFocused();
      await page.keyboard.press('End');
      await page.keyboard.type(' for review');

      await page.evaluate((renderer) => {
        window.dispatchEvent(
          new CustomEvent('lab-fixture-disabled', {
            detail: { renderer, contextExport: true, disabled: true },
          }),
        );
      }, renderer);

      await expect(context.locator('[data-command="export"]')).toHaveCount(0);
      await expect(title).toBeFocused();
      await page.keyboard.type('!');
      await expect(title).toHaveValue('Untitled for review!');

      await title.press('Shift+F10');
      const menu = context.getByRole('menu', { name: 'Design file', exact: true });
      await expect(menu).toBeFocused();
      await expect(menu.getByRole('menuitem', { name: 'Export' })).toHaveCount(0);
      await page.keyboard.press('ArrowDown');
      await page.keyboard.press('Enter');
      await expect(menu).toBeHidden();
      await expect(wrap.getByTestId('request')).toHaveText('{"value":"rename"}');
    });

    test('nested commands select once and a disabled submenu never opens', async ({ page }) => {
      const wrap = page.getByTestId(renderer);
      const host = wrap.getByTestId('menu');
      await commandsTrigger(host).click();
      const root = host.getByRole('menu', { name: 'Commands', exact: true });
      await expect(root).toBeFocused();
      await root.getByRole('menuitem', { name: 'Unavailable submenu', exact: true }).hover();
      await expect(
        host.getByRole('menu', { name: 'Unavailable submenu', exact: true }),
      ).toBeHidden();
      await root.getByRole('menuitem', { name: 'Export', exact: true }).hover();
      const child = host.getByRole('menu', { name: 'Export', exact: true });
      await expect(child).toBeVisible();
      await child.getByRole('menuitem', { name: 'PNG', exact: true }).click();
      await expect(wrap.getByTestId('request')).toHaveText('{"value":"png"}');
      await expect(root).toBeHidden();
      await expect(child).toBeHidden();
    });

    test('checked option requests preserve accepted state when refused', async ({ page }) => {
      const wrap = page.getByTestId(renderer);
      await wrap.locator('[data-action="accept"]').uncheck();
      const host = wrap.getByTestId('menu');
      await commandsTrigger(host).click();
      const option = host.getByRole('menuitemcheckbox', { name: 'Notifications' });
      await expect(option).toHaveAttribute('aria-checked', 'true');
      await option.click();
      await expect(option).toHaveAttribute('aria-checked', 'true');
      await expect(host.getByRole('menu', { name: 'Commands', exact: true })).toBeVisible();
      await page.keyboard.press('Escape');
    });

    test('submenu remains reachable within a narrow viewport', async ({ page }) => {
      await page.setViewportSize({ width: 390, height: 844 });
      const wrap = page.getByTestId(renderer);
      const host = wrap.getByTestId('menu');
      await commandsTrigger(host).click();
      await host.getByRole('menuitem', { name: 'Export', exact: true }).hover();
      const child = host.getByRole('menu', { name: 'Export', exact: true });
      await expect(child).toBeVisible();
      await expect
        .poll(async () => {
          const bounds = await child.boundingBox();
          return !!bounds && bounds.x >= 0 && bounds.x + bounds.width <= 390;
        })
        .toBe(true);
      await child.getByRole('menuitem', { name: 'PNG', exact: true }).click();
      await expect(wrap.getByTestId('request')).toHaveText('{"value":"png"}');
    });

    test('accepted checkbox and radio requests update without dismissing the menu', async ({
      page,
    }) => {
      const wrap = page.getByTestId(renderer);
      const host = wrap.getByTestId('menu');
      await commandsTrigger(host).click();
      const option = host.getByRole('menuitemcheckbox', { name: 'Notifications' });
      expect(
        await option
          .locator('svg path')
          .evaluate((path) => path instanceof SVGElement && path.getBoundingClientRect().width > 0),
      ).toBe(true);
      await option.click();
      await expect(option).toHaveAttribute('aria-checked', 'false');
      await host.getByRole('menuitemradio', { name: 'Comfortable' }).click();
      await expect(host.getByRole('menuitemradio', { name: 'Comfortable' })).toHaveAttribute(
        'aria-checked',
        'true',
      );
      await expect(host.getByRole('menuitemradio', { name: 'Compact' })).toHaveAttribute(
        'aria-checked',
        'false',
      );
      await expect(host.getByRole('menu', { name: 'Commands', exact: true })).toBeVisible();
    });

    test('disabling an already open menu removes every actionable panel', async ({ page }) => {
      const wrap = page.getByTestId(renderer);
      const host = wrap.getByTestId('menu');
      await commandsTrigger(host).click();
      await expect(host.getByRole('menu', { name: 'Commands', exact: true })).toBeFocused();
      await page.evaluate(
        (renderer) =>
          window.dispatchEvent(
            new CustomEvent('lab-fixture-disabled', { detail: { renderer, disabled: true } }),
          ),
        renderer,
      );
      await expect(commandsTrigger(host)).toBeDisabled();
      await expect(host.getByRole('menu', { name: 'Commands', exact: true })).toBeHidden();
      await page.keyboard.press('Enter');
      await expect(wrap.getByTestId('request')).toHaveText('');
      await page.evaluate(
        (renderer) =>
          window.dispatchEvent(
            new CustomEvent('lab-fixture-disabled', { detail: { renderer, disabled: false } }),
          ),
        renderer,
      );
      await expect(host.getByRole('menu', { name: 'Commands', exact: true })).toBeHidden();
    });

    test('Escape closes commands while preserving an enclosing native modal', async ({ page }) => {
      await page.evaluate((renderer) => {
        // Keep the React event root around its children when nesting the fixture.
        const host = document.querySelector(`[data-testid="${renderer}"]`);
        if (!host) throw new Error(`Missing renderer ${renderer}`);
        const dialog = document.createElement('dialog');
        dialog.id = 'modal-host';
        dialog.setAttribute('aria-label', 'Host dialog');
        dialog.append(host);
        document.body.append(dialog);
        dialog.showModal();
      }, renderer);
      const dialog = page.getByRole('dialog', { name: 'Host dialog' });
      await commandsTrigger(dialog).click();
      await expect(dialog.getByRole('menu', { name: 'Commands', exact: true })).toBeFocused();
      await dialog.getByRole('menuitem', { name: 'Export', exact: true }).hover();
      await expect(dialog.getByRole('menu', { name: 'Export', exact: true })).toBeVisible();
      await page.keyboard.press('Escape');
      await expect(dialog.getByRole('menu', { name: 'Commands', exact: true })).toBeHidden();
      await expect(dialog).toBeVisible();
      await expect(commandsTrigger(dialog)).toBeFocused();
    });

    test('menubar skips disabled groups and switches open groups with arrows', async ({ page }) => {
      const host = page.getByTestId(renderer).getByTestId('menubar');
      const file = host.locator('.lab-menubar-item').filter({ hasText: 'File' });
      const view = host.locator('.lab-menubar-item').filter({ hasText: 'View' });
      await expect(host.locator('.lab-menubar-item[tabindex="0"]')).toHaveCount(1);
      await file.focus();
      await page.keyboard.press('ArrowRight');
      await expect(view).toBeFocused();
      await page.keyboard.press('ArrowDown');
      await expect(host.getByRole('menu', { name: 'View', exact: true })).toBeFocused();
      await page.keyboard.press('ArrowLeft');
      await expect(host.getByRole('menu', { name: 'File', exact: true })).toBeVisible();
      await page.keyboard.press('Escape');
      await expect(file).toBeFocused();
    });

    test('a restored menu group stays closed and leaves keyboard focus alone', async ({ page }) => {
      const fixture = page.getByTestId(renderer);
      const host = fixture.getByTestId('menubar');
      const file = host.getByRole('menuitem', { name: 'File', exact: true });
      const fileMenu = host.getByRole('menu', { name: 'File', exact: true });
      const outside = fixture.getByRole('checkbox', { name: 'Accept option changes' });
      const setFileDisabled = (disabled: boolean) =>
        page.evaluate(
          (detail) => window.dispatchEvent(new CustomEvent('lab-fixture-disabled', { detail })),
          { renderer, disabled, menuGroup: 'file' },
        );

      await file.focus();
      await page.keyboard.press('ArrowDown');
      await expect(fileMenu).toBeFocused();
      await setFileDisabled(false);
      await expect(fileMenu).toBeFocused();
      await setFileDisabled(true);
      await expect(file).toBeDisabled();
      await expect(fileMenu).toBeHidden();
      await outside.focus();
      await setFileDisabled(false);
      await expect(file).toBeEnabled();
      await expect(fileMenu).toBeHidden();
      await expect(outside).toBeFocused();
      await page.keyboard.press('Space');
      await expect(outside).not.toBeChecked();

      await file.focus();
      await page.keyboard.press('ArrowDown');
      await expect(fileMenu).toBeFocused();
      await page.keyboard.press('Home');
      await page.keyboard.press('Enter');
      await expect(fixture.getByTestId('request')).toHaveText('{"value":"rename"}');
    });

    test('Dock magnifies one item and its neighbors while keeping real navigation', async ({
      page,
    }) => {
      const host = page.getByTestId(renderer).getByTestId('dock');
      const home = host.getByRole('link', { name: 'Home' });
      const projects = host.getByRole('link', { name: 'Projects' });
      await expect(home).toHaveAttribute('aria-current', 'page');
      await projects.hover();
      await expect
        .poll(async () => Math.round((await projects.boundingBox())?.width ?? 0))
        .toBe(80);
      await expect.poll(async () => Math.round((await home.boundingBox())?.width ?? 0)).toBe(56);
      await expect(host.getByRole('button', { name: 'Settings' })).toBeDisabled();
      await projects.click();
      await expect(page).toHaveURL(/#projects$/);
      await page.setViewportSize({ width: 390, height: 844 });
      await expect
        .poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth))
        .toBe(0);
      const shell = await host.boundingBox();
      const scrollport = await host.locator('.lab-dock-scroll').boundingBox();
      if (!shell || !scrollport) throw new Error('Missing Dock viewport geometry');
      expect(scrollport.x).toBeGreaterThanOrEqual(shell.x);
      expect(scrollport.x + scrollport.width).toBeLessThanOrEqual(shell.x + shell.width + 1);
      await host.getByRole('link', { name: 'Messages' }).focus();
      await expect(host.getByRole('link', { name: 'Messages' })).toBeInViewport();
    });
  });
}

test('Lit trigger slot restores its fallback and accepts a replacement native button', async ({
  page,
}) => {
  await page.goto('/_fixtures/navigation.html');
  const host = page.getByTestId('lit').getByTestId('menu');
  await expect(commandsTrigger(host)).toBeVisible();
  await host.locator('lab-button[slot="trigger"]').evaluate((element) => element.remove());

  for (const supplied of [false, true, false]) {
    await host.evaluate((element, supplied) => {
      element.querySelector('[slot="trigger"]')?.remove();
      if (supplied) {
        const button = document.createElement('button');
        button.type = 'button';
        button.slot = 'trigger';
        button.textContent = 'Commands';
        element.append(button);
      }
    }, supplied);
    const trigger = commandsTrigger(host);
    await expect(trigger).toHaveCount(1);
    await expect.poll(() => host.ariaSnapshot()).toBe('- button "Commands"');
    await expect(host.locator('.trigger')).toBeVisible({ visible: !supplied });
    await trigger.focus();
    await trigger.press('Enter');
    await expect(host.getByRole('menu', { name: 'Commands', exact: true })).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(trigger).toBeFocused();
  }
});
