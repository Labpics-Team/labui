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
    for (const [before, after, value] of [
      ['Banana', 'Cherry', 'cherry'],
      ['Cherry', 'Apple', 'apple'],
    ] as const) {
      await expect(label).toHaveText(before);
      await expect(trigger).not.toHaveAttribute('data-placeholder-shown');
      await trigger.click();
      const list = await selectList(trigger);
      await expect(list).not.toHaveAttribute('aria-multiselectable');
      await expect(list.getByRole('option', { selected: true })).toHaveAccessibleName(before);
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
