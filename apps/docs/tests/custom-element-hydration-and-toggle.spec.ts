import { expect, test } from '@playwright/test';

test('the server-selected Chip responds to the first click in both renderers', async ({ page }) => {
  const response = await page.goto('/_fixtures/chip.html');
  const html = await response?.text();
  const chip = html?.match(/<div id="ssr-lit">([\s\S]*?)<\/lab-chip>/)?.[1];
  expect(chip).toContain('shadowrootmode="open"');
  expect(chip).toMatch(/<button[^>]*aria-pressed="true"/);
  for (const renderer of ['lit', 'react']) {
    const button = page.locator(`#ssr-${renderer}`).getByRole('button');
    await expect(button).toHaveAttribute('aria-pressed', 'true');
    await button.click();
    await expect(button).toHaveAttribute('aria-pressed', 'false');
    await button.press('Space');
    await expect(button).toHaveAttribute('aria-pressed', 'true');
  }
});

test('a selected Chip follows theme and role changes in place', async ({ page }) => {
  await page.goto('/_fixtures/chip.html');
  const filter = page.locator('#lit-form').getByRole('button', { name: 'Дизайн', exact: true });
  const original = await filter.elementHandle();
  const color = () => filter.evaluate((el) => getComputedStyle(el).backgroundColor);
  const light = await color();
  await page.evaluate(() => document.documentElement.setAttribute('data-theme', 'dark'));
  await expect.poll(color).not.toBe(light);
  await page.evaluate(() =>
    document.documentElement.style.setProperty('--lab-fill-tertiary', 'rgb(1, 2, 3)'),
  );
  await expect(filter).toHaveCSS('background-color', 'rgb(1, 2, 3)');
  expect(await filter.evaluate((el, before) => el === before, original)).toBe(true);
});
