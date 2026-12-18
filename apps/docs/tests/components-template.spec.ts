import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import type { CatalogRegistry } from '../../../catalog/types.js';

const catalog = JSON.parse(
  readFileSync(new URL('../../../catalog/registry.json', import.meta.url), 'utf8'),
) as CatalogRegistry;

test('the example page shows the live internal example first without an install link', async ({
  page,
}) => {
  await page.goto('/components.html?component=proof');
  await expect(page.locator('#doc-title')).toContainText('lab-proof');
  const badge = page.locator('.status-badge');
  await expect(badge).toHaveAttribute('data-status', 'proof');
  await expect(badge).toContainText('Proof');
  await expect(
    page.locator('main .doc-section').first().getByRole('heading', { level: 2 }),
  ).toHaveText('Живой пример');
  await expect(page.getByRole('link', { name: /Подключить/ })).toHaveCount(0);
});

test('disabling the live example leaves every button state available for comparison', async ({
  page,
}) => {
  await page.goto('/components.html?component=proof');
  const specimen = page.locator('.live-stage lab-proof');
  const button = specimen.getByRole('button');
  await expect(button).toBeEnabled();
  await page.getByLabel('Disabled', { exact: true }).check();
  await expect(specimen).toHaveAttribute('disabled', '');
  await expect(button).toBeDisabled();

  const cells = page.locator('.matrix-cell lab-proof');
  await expect(cells).toHaveCount(4);
  for (const disabled of [false, true]) {
    for (const pressed of [false, true]) {
      await expect(cells.getByRole('button', { disabled, pressed })).toBeVisible();
    }
  }
});

test('live control starts at the component value and changes its rendered spacing', async ({
  page,
}) => {
  await page.goto('/components.html?component=card');
  const card = page.locator('.live-stage lab-card');
  const spacing = page.getByRole('combobox', { name: 'Отступы', exact: true });
  await expect(spacing).toHaveValue('l');
  await expect(card.locator('.lab-card-content')).toHaveCSS('padding', '24px');
  await spacing.selectOption('none');
  await expect(card.locator('.lab-card-content')).toHaveCSS('padding', '0px');
});

test('the theme switch changes the example border', async ({ page }) => {
  await page.goto('/components.html?component=proof');

  const button = page.locator('.live-stage lab-proof button');
  const darkBorder = await button.evaluate((el) => getComputedStyle(el).borderTopColor);

  await page.getByTestId('data-theme-select').selectOption('light');

  await expect
    .poll(() => button.evaluate((el) => getComputedStyle(el).borderTopColor))
    .not.toBe(darkBorder);
});

test('the Calendar link opens its live example and Figma sources', async ({ page }) => {
  await page.goto('/components.html');
  await expect(page.locator('#doc-title')).toHaveText('Каталог компонентов');
  expect(await page.evaluate(() => customElements.get('lab-button') === undefined)).toBe(true);
  await page.screenshot({ path: test.info().outputPath('catalog-desktop.png') });
  await page
    .locator('.catalog-grid')
    .getByRole('link', { name: /^Calendar/ })
    .click();
  await expect(page.locator('#doc-title')).toContainText('Calendar');
  await expect(page.locator('.live-stage lab-calendar')).toBeVisible();
  await expect(page.locator('main .catalog-capabilities')).toContainText('Web · есть API');
  await expect(page.locator('main lab-button')).toHaveCount(0);
  await page.getByText('Состав семейства и соответствие Figma', { exact: true }).click();
  await expect(page.getByRole('rowheader', { name: 'Calendar Calendar/Mini' })).toBeVisible();
  await page.screenshot({ path: test.info().outputPath('catalog-calendar.png') });
});

test('Data Table keeps the selected record and keyboard place across pages', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 646 });
  await page.goto('/components.html?component=data-table');
  const live = page.getByRole('region', { name: 'Живой пример' });
  const table = live.getByRole('table', { name: 'Счета участников' });
  const row = table.getByRole('checkbox', { name: 'Выбрать строку Анна Морозова' });
  const pager = live.getByRole('navigation', { name: 'Pagination' });
  const previous = pager.getByRole('button', { name: 'Previous page' });
  const next = pager.getByRole('button', { name: 'Next page' });
  const current = pager.locator('[aria-current="page"]');

  await row.press('Space');
  await expect(row).toBeChecked();
  await next.press('Enter');
  await expect(table.getByRole('rowheader', { name: /Мария Соколова/ })).toBeVisible();
  await expect(live.locator('[slot="bottom"] [aria-live="polite"]')).toHaveText('Выбрано строк: 1');
  await expect(next).toBeDisabled();
  await expect(current).toHaveAccessibleName('Page 2');
  await expect(current).toBeFocused();

  await previous.press('Space');
  await expect(row).toBeChecked();
  await expect(previous).toBeDisabled();
  await expect(current).toHaveAccessibleName('Page 1');
  await expect(current).toBeFocused();
});

test('materials link to their guide instead of showing an unrelated demo', async ({ page }) => {
  await page.goto('/components.html?component=materials');
  const main = page.getByRole('main');
  await expect(main.getByRole('heading', { level: 1 })).toHaveText('Материалы');
  await expect(main.getByRole('link', { name: 'Материалы в живом интерфейсе' })).toHaveAttribute(
    'href',
    'experience.html',
  );
  await expect(main.locator('.live-stage, lab-button')).toHaveCount(0);
});

test('Button leads from its live example to the installed Web and Compose entries', async ({
  page,
}) => {
  await page.goto('/components.html');
  await page
    .locator('.catalog-grid')
    .getByRole('link', { name: /^Button / })
    .click();
  await expect(page.locator('#doc-title')).toContainText('lab-button');
  await expect(page.locator('.live-stage lab-button')).toBeVisible();
  await expect(page.locator('.doc-header .catalog-capabilities')).toContainText('Web · есть API');
  await expect(page.locator('.doc-header .catalog-capabilities')).toContainText(
    'Compose · есть API',
  );
  const live = page.getByRole('region', { name: 'Живой пример' });
  await expect(live.getByText("import '@labpics/ui/button';", { exact: true })).toBeVisible();
  await expect(live.getByRole('link', { name: 'Подключить Web' })).toHaveAttribute(
    'href',
    /use-components\.md$/,
  );
  await expect(live.getByRole('link', { name: 'Подключить Compose' })).toHaveAttribute(
    'href',
    /DISTRIBUTION\.md$/,
  );
  await expect(
    page.getByText('Состав семейства и соответствие Figma', { exact: true }).locator('..'),
  ).not.toHaveAttribute('open');
  await expect(page.locator('.status-badge')).toHaveCount(0);
  await page.screenshot({ path: test.info().outputPath('catalog-button.png') });
});

test('Progress keeps circular and linear examples with their own Web and Compose details', async ({
  page,
}) => {
  await page.goto('/components.html?component=progress');
  const example = page.locator('.live-stage lab-progress');
  await expect(example).toBeVisible();
  const view = page.getByRole('combobox', { name: 'Представление', exact: true });
  for (const variant of ['circular', 'linear']) {
    await view.selectOption(variant);
    await expect(example).toHaveAttribute('variant', variant);
    await expect(example.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '25');
  }

  await page.getByText('Состав семейства и соответствие Figma', { exact: true }).click();
  const table = page.getByRole('table', { name: 'Соответствие авторскому источнику' });
  for (const name of ['Circular progress', 'Linear progress']) {
    const source = catalog.sources.find((source) => source.name === name);
    const binding = source?.uses.find((use) => use.family === 'progress');
    if (!binding?.web || !binding.native)
      throw new Error(`Missing Web or Compose binding for ${name}`);
    const cells = table
      .getByRole('row')
      .filter({ has: page.getByRole('rowheader', { name }) })
      .getByRole('cell');
    await expect(cells.nth(1), `${name} on Web`).toHaveText(binding.web.scope);
    await expect(cells.nth(2), `${name} in Compose`).toHaveText(binding.native.scope);
  }
  await page.screenshot({ path: test.info().outputPath('catalog-progress.png') });
});

test('unknown component preserves its identity and provides a route back to the catalog', async ({
  page,
}) => {
  await page.goto('/components.html?component=does-not-exist');
  await expect(page.locator('#doc-title')).toHaveText('Компонент не найден');
  await expect(page.locator('main')).toContainText('does-not-exist');
  await expect(page.locator('main lab-button')).toHaveCount(0);
  await page.getByRole('link', { name: 'Открыть каталог компонентов' }).click();
  await expect(page.locator('#doc-title')).toHaveText('Каталог компонентов');
});

test('catalog fits a narrow viewport and every public family is reachable', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 844 });
  await page.goto('/components.html');
  await expect(page.locator('#doc-title')).toBeVisible();
  const routes = await page
    .locator('.catalog-grid a')
    .evaluateAll((links) =>
      links.map((link) => [
        link.querySelector('h3')?.textContent,
        (link as HTMLAnchorElement).href,
      ]),
    );
  const expected = catalog.families
    .filter((family) => family.kind !== 'internal')
    .map(({ slug, title }) => [title, new URL(`?component=${slug}`, page.url()).href]);
  expect(routes.sort(), 'Every public family links to its own page').toEqual(expected.sort());
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth,
  );
  expect(overflow).toBe(false);
  await page.screenshot({ path: test.info().outputPath('catalog-mobile.png') });
  await page
    .locator('.catalog-grid')
    .getByRole('link', { name: /^Chip / })
    .click();
  await expect(page.locator('#doc-title')).toContainText('Chip');
  await expect(page.locator('.live-stage lab-chip')).toBeVisible();
});

test('component detail keeps reading width while API tables scroll by keyboard', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 844 });
  for (const slug of [
    'button',
    'input',
    'select',
    'number-input',
    'color-picker',
    'charts',
    'combobox',
  ]) {
    await page.goto(`/components.html?component=${slug}`);
    await expect(page.locator('#doc-title')).toBeInViewport();
    await page.evaluate(() => document.fonts.ready);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(overflow, `${slug} must not widen the page`).toBeLessThanOrEqual(1);
    await expect(page.locator('.live-stage').first()).toBeVisible();
    if (slug === 'color-picker') {
      const sliders = page
        .locator('.live-stage')
        .getByRole('radio', { name: 'Ползунки', exact: true });
      await sliders.check();
      await expect(sliders).toBeChecked();
      expect(await page.evaluate(() => window.scrollX)).toBe(0);
    }
    if (slug === 'charts') {
      const states = page.getByRole('group', { name: 'Состояния, прокручиваемая таблица' });
      await states.focus();
      await page.keyboard.press('ArrowRight');
      await expect.poll(() => states.evaluate((el) => el.scrollLeft)).toBeGreaterThan(0);
      expect(await page.evaluate(() => window.scrollX)).toBe(0);
    }
  }

  const api = page.getByRole('group', {
    name: 'Props / attributes, прокручиваемая таблица',
    exact: true,
  });
  await api.focus();
  await page.keyboard.press('ArrowRight');
  await expect.poll(() => api.evaluate((el) => el.scrollLeft)).toBeGreaterThan(0);
});

test('desktop component navigation remains reachable when its groups are expanded', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto('/components.html?component=input');
  const nav = page.getByRole('navigation', { name: 'Компоненты', exact: true });
  for (const group of await nav.locator('details').all()) {
    if (!(await group.evaluate((el) => (el as HTMLDetailsElement).open))) {
      await group.locator('summary').click();
    }
  }
  const last = nav.getByRole('link').last();
  await last.focus();
  await expect(last).toBeInViewport();
  expect(await nav.evaluate((el) => el.scrollHeight > el.clientHeight)).toBe(true);
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
});
