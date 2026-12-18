import type { LabSelect } from '@labpics/ui-core/select';
import { expect, test } from '@playwright/test';
import { selectList } from './support/combobox.js';

test('Select autosave submits accepted choices, not rejected requests', async ({ page }) => {
  await page.goto('/select.html');
  const posts: Record<string, string[]>[] = [];
  await page.route('**/save-select', async (route) => {
    const data = new URLSearchParams(route.request().postData() ?? '');
    await route.fulfill({ status: 204 });
    posts.push(Object.fromEntries(Array.from(data.keys(), (name) => [name, data.getAll(name)])));
  });

  const lit = page.getByTestId('lit-select-multi');
  await lit.evaluate(async (host) => {
    const select = host as LabSelect;
    await customElements.whenDefined('lab-select');
    const form = document.createElement('form');
    form.id = 'save-fruit';
    form.action = '/save-select';
    form.method = 'post';
    select.after(form);
    select.setAttribute('form', form.id);
    select.name = 'fruit';
    select.required = true;
    await select.updateComplete;
    select.addEventListener('value-change', () => form.requestSubmit());
  });
  const litTrigger = lit.getByRole('combobox');
  await litTrigger.click();
  await (await selectList(litTrigger)).getByRole('option', { name: 'Apple' }).click();
  const litSave = { fruit: ['apple'] };
  await expect.poll(() => posts).toEqual([litSave]);
  await page.keyboard.press('Escape');

  const react = page.getByTestId('react-select-form');
  await react.evaluate((form) => {
    form.setAttribute('action', '/save-select');
    form.setAttribute('method', 'post');
  });
  const reactTrigger = react.getByRole('combobox', { name: 'Initial team', exact: true });
  await reactTrigger.click();
  await (await selectList(reactTrigger)).getByRole('option', { name: 'Cherry' }).click();
  const reactSave = { team: ['', 'banana'], initial: ['banana', 'cherry'] };
  await expect.poll(() => posts).toEqual([litSave, reactSave]);
  await page.keyboard.press('Escape');

  // A native choice (e.g. autofill) requests a change but the owner does not accept it.
  await react.locator('select[name="team"]').evaluate((native: HTMLSelectElement) => {
    native.value = 'apple';
    native.dispatchEvent(new Event('input', { bubbles: true }));
  });
  await expect(react.getByTestId('select-request')).toHaveText('["apple"]');
  await expect.poll(() => posts).toEqual([litSave, reactSave, reactSave]);
});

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
