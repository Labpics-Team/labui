import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
test.beforeEach(async ({ page }) => {
  await page.goto('/_fixtures/compositions.html');
});
for (const renderer of ['lit', 'react']) {
  test(`${renderer}: drag confirms once, partial drag cancels, keyboard and click are alternatives`, async ({
    page,
  }) => {
    const host = page.getByTestId(renderer);
    const button = host.getByRole('button', { name: 'Подтвердить', exact: true });
    const track = host.locator('.lab-drag-track');
    const count = host.getByTestId('confirm-count');
    await expect(button).toBeVisible();
    await button.scrollIntoViewIfNeeded();
    const box = await button.boundingBox();
    const area = await track.boundingBox();
    if (!box || !area) throw new Error('Missing drag geometry');
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width / 2 + (area.width - 56) / 3, box.y + box.height / 2, {
      steps: 5,
    });
    await page.mouse.up();
    await expect(count).toHaveText('0');
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width / 2 + area.width - 56, box.y + box.height / 2, {
      steps: 8,
    });
    await page.mouse.up();
    await expect(count).toHaveText('1');
    await expect(host.getByRole('button', { name: 'Готово', exact: true })).toBeDisabled();
    await host.getByRole('button', { name: 'Сначала' }).click();
    await host.getByRole('checkbox', { name: 'Принимать подтверждение' }).uncheck();
    await button.focus();
    await button.press('Space');
    await expect(count).toHaveText('1');
    await expect(button).toBeEnabled();
    await button.click();
    await expect(count).toHaveText('2');
    await host.getByRole('checkbox', { name: 'Отключить', exact: true }).check();
    await expect(button).toBeDisabled();
  });
  test(`${renderer}: charts render all nine contracts and keep exact data keyboard-accessible`, async ({
    page,
  }) => {
    const host = page.getByTestId(renderer);
    await expect(host.getByRole('img')).toHaveCount(9);
    const chart = host.locator('.chart-case[data-kind="line"]');
    const plot = chart.getByRole('img', { name: 'Пример line' });
    await plot.focus();
    await plot.press('Home');
    await expect(chart.locator('.lab-chart-highlight')).toContainText('78');
    await plot.press('End');
    await expect(chart.locator('.lab-chart-highlight')).toContainText('72');
    await plot.press('Escape');
    await expect(chart.locator('.lab-chart-highlight')).toBeHidden();
    await chart.getByText('Данные графика', { exact: true }).click();
    await expect(chart.getByRole('table', { name: 'Пример line' })).toBeVisible();
    await expect(chart.getByRole('rowheader')).toHaveCount(16);
    const invalid = await host
      .locator('svg *')
      .evaluateAll((elements) =>
        elements.some((element) =>
          [...element.attributes].some((attribute) => /NaN|Infinity/.test(attribute.value)),
        ),
      );
    expect(invalid).toBe(false);
  });
  test(`${renderer}: compositions expose accepted state and authored dimensions`, async ({
    page,
  }) => {
    const host = page.getByTestId(renderer);
    await expect(host.getByRole('status').filter({ hasText: 'Изменения сохранены' })).toBeVisible();
    const dismiss = host.getByRole('button', { name: 'Закрыть уведомление' });
    await host.evaluate((node) => node.style.setProperty('--lab-radius-s', '9px'));
    await dismiss.focus();
    await expect(dismiss).toHaveCSS('border-radius', '9px');
    await dismiss.click();
    await expect(host.getByRole('status').filter({ hasText: 'Изменения сохранены' })).toBeHidden();
    await expect(host.locator('[aria-current="step"]')).toHaveCount(2);
    await expect(host.getByRole('article')).toHaveCount(2);
    expect(
      await host
        .locator('.lab-drag-track')
        .evaluate((element) => element.getBoundingClientRect().height),
    ).toBe(56);
    expect(
      await host
        .locator('.lab-chat-surface')
        .first()
        .evaluate((element) => getComputedStyle(element).borderRadius),
    ).toBe('16px');
  });
}
test('both themes fit mobile width and retain painted data', async ({ page }) => {
  for (const theme of ['light', 'dark']) {
    await page.evaluate(
      (value) => document.documentElement.setAttribute('data-theme', value),
      theme,
    );
    await page.setViewportSize({ width: 390, height: 844 });
    await page.evaluate(() => document.fonts.ready);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth - innerWidth),
    ).toBeLessThanOrEqual(1);
    for (const renderer of ['lit', 'react']) {
      const host = page.getByTestId(renderer);
      const fill = await host
        .locator('.chart-case[data-kind="donut"] .lab-chart-mark')
        .first()
        .evaluate((element) => getComputedStyle(element).fill);
      expect(fill).not.toBe('none');
      expect(fill).not.toBe('rgb(0, 0, 0)');
    }
  }
});

for (const theme of ['light', 'dark']) {
  test(`accessible compositions in ${theme}`, async ({ page }) => {
    await page.evaluate(
      (value) => document.documentElement.setAttribute('data-theme', value),
      theme,
    );
    const report = await new AxeBuilder({ page }).include('main').analyze();
    expect(
      report.violations.map(({ id, nodes }) => ({
        id,
        nodes: nodes.map(({ target, failureSummary }) => ({ target, failureSummary })),
      })),
    ).toEqual([]);
  });
}
