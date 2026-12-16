import { expect, test } from '@playwright/test';
import { selectList } from './support/combobox.js';

for (const renderer of ['lit', 'react']) {
  test(`${renderer}: the visible choice and native value stay in sync`, async ({ page }) => {
    await page.goto('/select.html');
    const host = page.getByTestId(`${renderer}-select`);
    const trigger = host.getByRole('combobox');
    const label = trigger.locator('.lab-select-value-text');
    await expect(trigger).toHaveAttribute('aria-expanded', 'false');
    await expect(trigger).toHaveAttribute('aria-haspopup', 'listbox');
    await expect(page.getByRole('listbox')).toHaveCount(0);
    await expect(label).toBeVisible();
    const peer = page.getByTestId(renderer === 'lit' ? 'react-select' : 'lit-select');
    for (const [before, after, value, contrast] of [
      ['Banana', 'Cherry', 'cherry', 'normal'],
      ['Cherry', 'Apple', 'apple', 'more'],
    ] as const) {
      await page.evaluate((setting) => {
        document.documentElement.dataset.contrast = setting;
      }, contrast);
      await expect(label).toHaveText(before);
      await expect(trigger).not.toHaveAttribute('data-placeholder-shown');
      await trigger.click();
      const list = await selectList(trigger);
      await expect(list).not.toHaveAttribute('aria-multiselectable');
      const checked = list.getByRole('option', { selected: true });
      await expect(checked).toHaveAccessibleName(before);
      const brand = await list.evaluate((node) => {
        const sample = document.createElement('span');
        sample.style.color = 'var(--lab-label-brand-readable)';
        node.append(sample);
        const value = getComputedStyle(sample).color;
        sample.remove();
        return value;
      });
      await checked.hover();
      await expect(checked).toHaveAttribute('data-highlighted', '');
      await expect(checked.locator('.lab-select-item-text')).toHaveCSS('color', brand);
      await expect(checked.locator('.lab-select-item-indicator')).toHaveCSS('color', brand);
      await list.getByRole('option', { name: after, exact: true }).hover();
      await expect(checked).not.toHaveAttribute('data-highlighted', '');
      await expect(checked).toHaveCSS('color', brand);
      await list.getByRole('option', { name: after, exact: true }).click();
      await expect(list).toBeHidden();
      await expect(trigger).toHaveAttribute('aria-expanded', 'false');
      await expect(label).toBeVisible();
      await expect(label).toHaveText(after);
      await expect(host.locator('select')).toHaveValue(value);
      await expect(peer.locator('select')).toHaveValue('banana');
    }
  });
}
