import { expect, test } from '@playwright/test';

// The home page consumes the installed color package through its CSS tokens.

// Helper: parse a CSS color string to normalized rgb for comparison.
function normalizeColor(value: string): string {
  return value.replace(/\s+/g, '').toLowerCase();
}

test('home provides a path from browsing components to installing either SDK', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  const nav = page.getByRole('navigation', { name: 'Документация' });
  await expect(nav.getByRole('link', { name: 'Подключить Web' })).toHaveAttribute(
    'href',
    'https://github.com/Labpics-Team/labui/blob/main/docs/how-to/use-components.md',
  );
  await expect(nav.getByRole('link', { name: 'Подключить Compose' })).toHaveAttribute(
    'href',
    'https://github.com/Labpics-Team/labui/blob/main/native/compose/DISTRIBUTION.md',
  );
  await nav.getByRole('link', { name: 'Каталог компонентов' }).click();
  await expect(page).toHaveURL(/\/components\.html$/);
});

test('heading applies the --lab-label-primary token from @labpics/ui-colors', async ({ page }) => {
  await page.goto('/');

  const title = page.getByTestId('title');

  // The token value declared by the @labpics/ui-colors contract, read from :root.
  const tokenValue = await page.evaluate(() =>
    getComputedStyle(document.documentElement).getPropertyValue('--lab-label-primary').trim(),
  );
  // The generated Lab UI colour contract must actually be loaded.
  expect(tokenValue.length).toBeGreaterThan(0);

  // The heading's resolved color must equal the token — i.e. it comes from the
  // package contract, not a literal hardcoded somewhere else.
  const headingColor = await title.evaluate((el) => getComputedStyle(el).color);

  // Browsers report `color` as rgb(); resolve the token through the same engine
  // by painting it on a throwaway element and reading it back.
  const tokenAsRgb = await page.evaluate((raw) => {
    const probe = document.createElement('span');
    probe.style.color = raw;
    document.body.appendChild(probe);
    const resolved = getComputedStyle(probe).color;
    probe.remove();
    return resolved;
  }, tokenValue);

  expect(normalizeColor(headingColor)).toBe(normalizeColor(tokenAsRgb));

  // The decisive check (CodeRabbit #1): equality above would also pass if the
  // heading hardcoded the same hex. Re-point the token at :root and assert the
  // heading FOLLOWS it — only true var() consumption can do that.
  const sentinel = 'rgb(1, 2, 3)';
  await page.evaluate((value) => {
    document.documentElement.style.setProperty('--lab-label-primary', value);
  }, sentinel);
  const followedColor = await title.evaluate((el) => getComputedStyle(el).color);
  expect(normalizeColor(followedColor)).toBe(normalizeColor(sentinel));
});
