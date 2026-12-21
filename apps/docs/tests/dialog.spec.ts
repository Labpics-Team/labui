import { expect, test } from '@playwright/test';
import { overlayFocus } from './overlay-focus';

const examples = ['lit-dialog', 'react-dialog'];

test.describe('before hydration', () => {
  test.use({ javaScriptEnabled: false });

  test('the HTML carries the Lit content and the React mount', async ({ page }) => {
    await page.goto('/dialog.html');
    await expect(page.locator('lab-dialog').getByTestId('lit-dialog-action')).toBeAttached();
    await expect(page.locator('#react-root')).toBeAttached();
  });
});

for (const id of examples) {
  test(`${id} announces its content, traps Tab and restores focus and scrolling on Escape`, async ({
    page,
  }) => {
    await page.goto('/dialog.html');
    const root = page.locator('html');
    const host = page.getByTestId(id);
    const trigger = host.locator('button[aria-haspopup="dialog"]');
    const dialog = host.locator('dialog');

    await expect(dialog).toBeHidden();
    await expect(root).not.toHaveCSS('overflow', 'hidden');
    await trigger.click();
    await expect(dialog).toBeVisible();
    await expect(dialog).toHaveRole('dialog');
    await expect(dialog).toHaveAttribute('aria-modal', 'true');
    await expect(trigger).toHaveAttribute('aria-expanded', 'true');
    await expect(root).toHaveCSS('overflow', 'hidden');

    const heading = dialog.locator('.heading, .lab-dialog-heading');
    const description = dialog.locator('.description, .lab-dialog-description');
    for (const [owner, attr, target] of [
      [trigger, 'aria-controls', dialog],
      [dialog, 'aria-labelledby', heading],
      [dialog, 'aria-describedby', description],
    ] as const) {
      await expect(target).toHaveAttribute('id', /\S+/);
      await expect(owner).toHaveAttribute(attr, await target.evaluate((node) => node.id));
    }
    await expect(dialog).toHaveAccessibleName(await heading.innerText());
    await expect(dialog).toHaveAccessibleDescription(await description.innerText());

    await expect.poll(() => dialog.evaluate(overlayFocus).then((f) => f.inside)).toBe(true);
    const actionId = `${id}-action`;
    let onAction = (await dialog.evaluate(overlayFocus)).onAction === actionId;
    let entered = false;
    let left = false;
    for (let i = 1; i <= 8; i++) {
      await page.keyboard.press('Tab');
      const focus = await dialog.evaluate(overlayFocus);
      expect(focus.inside, `Tab ${i} left ${id}`).toBe(true);
      const next = focus.onAction === actionId;
      entered ||= !onAction && next;
      left ||= onAction && !next;
      onAction = next;
    }
    expect(entered, 'Tab reaches the caller’s button').toBe(true);
    expect(left, 'Tab moves on from the caller’s button').toBe(true);

    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expect(trigger).toHaveAttribute('aria-expanded', 'false');
    await expect(trigger).toBeFocused();
    await expect(root).not.toHaveCSS('overflow', 'hidden');
  });
}

test('both renderers paint the same panel and dismiss on a scrim click', async ({ page }) => {
  await page.goto('/dialog.html');
  const backgrounds: string[] = [];
  for (const id of examples) {
    const host = page.getByTestId(id);
    const trigger = host.getByRole('button', { name: 'Open', exact: true });
    await trigger.click();
    const dialog = host.locator('dialog:modal');
    const panel = dialog.locator('[part="content"], .lab-dialog-content');
    await expect(panel).toBeVisible();
    backgrounds.push(await panel.evaluate((element) => getComputedStyle(element).backgroundColor));
    await dialog.locator('[data-overlay="base"]').click({ position: { x: 5, y: 5 } });
    await expect(host.locator('dialog')).toBeHidden();
    await expect(trigger).toBeFocused();
  }
  expect(backgrounds[0]).toBe(backgrounds[1]);
});

test.describe('note editing with touch', () => {
  test.use({ hasTouch: true });

  for (const id of examples) {
    test(`${id} keeps a rejected submit usable after the viewport narrows`, async ({ page }) => {
      await page.setViewportSize({ width: 840, height: 665 });
      await page.goto('/dialog.html');
      const host = page.getByTestId(id);
      const trigger = host.getByRole('button', { name: 'Open', exact: true });
      const dialog = host.locator('dialog');
      await trigger.click();
      await expect(dialog).toBeVisible();
      await host.evaluate((element) => {
        const content = element.querySelector('[slot="content"], .lab-dialog-content');
        if (!content) throw new Error('Missing settings content');
        const form = document.createElement('form');
        form.method = 'dialog';
        form.innerHTML = `<label>Note<input name="note" style="box-sizing:border-box;max-inline-size:100%"></label>
          <p role="alert"></p><button value="saved">Save note</button>`;
        content.append(form);
        const note = form.querySelector('input');
        const error = form.querySelector('[role="alert"]');
        if (!note || !error) throw new Error('Missing note editor');
        // A settings screen can delegate validation outside the dialog's own tree.
        element.addEventListener('submit', (event) => {
          if (event.target !== form || note.value.trim().length >= 5) return;
          event.preventDefault();
          error.textContent = 'Enter at least 5 letters';
          note.focus();
        });
      });
      const note = host.getByRole('textbox', { name: 'Note' });
      await note.fill('No');
      await page.setViewportSize({ width: 320, height: 665 });
      await page.locator('html').evaluate((root) => {
        root.style.fontSize = '32px';
      });
      await expect(note).toBeFocused();
      const save = host.getByRole('button', { name: 'Save note' });
      await page.keyboard.press('Tab');
      await expect(save).toBeFocused();
      await expect(save).toBeInViewport({ ratio: 1 });
      const panel = dialog.locator('[part="content"], .lab-dialog-content');
      await expect
        .poll(() =>
          panel.evaluate((element) => {
            const heading = element.querySelector('h2');
            const close = element.querySelector('[aria-label="Close"]');
            if (!heading || !close) return false;
            const range = document.createRange();
            range.selectNodeContents(heading);
            const hit = close.getBoundingClientRect();
            const lines = [...range.getClientRects()];
            return (
              lines.length > 0 &&
              lines.every(
                (line) =>
                  line.bottom <= hit.top ||
                  line.top >= hit.bottom ||
                  line.right <= hit.left ||
                  line.left >= hit.right,
              )
            );
          }),
        )
        .toBe(true);
      await save.tap();
      await expect(host.getByRole('alert')).toHaveText('Enter at least 5 letters');
      await expect(dialog).toBeVisible();
      await expect(note).toBeFocused();
      await expect(note).toHaveValue('No');
      await expect(dialog).toHaveJSProperty('returnValue', '');
      await note.fill('Keep this note');
      await note.press('Enter');
      await expect(dialog).toBeHidden();
      await expect(dialog).toHaveJSProperty('returnValue', 'saved');
      await expect(trigger).toBeFocused();

      await trigger.tap();
      const close = host.getByRole('button', { name: 'Close', exact: true });
      await close.scrollIntoViewIfNeeded();
      await expect(close).toBeInViewport({ ratio: 1 });
      await close.tap();
      await expect(dialog).toBeHidden();
      await expect(trigger).toBeFocused();
    });
  }
});
