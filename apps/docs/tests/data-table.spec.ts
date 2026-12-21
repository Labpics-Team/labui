import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/_fixtures/data-table.html');
});

for (const renderer of ['lit', 'react']) {
  test(`${renderer}: ordinary CSS size bounds the viewport while the header stays fixed`, async ({
    page,
  }) => {
    const host = page.getByTestId(renderer);
    const root = host.locator(renderer === 'lit' ? 'lab-data-table' : '[data-lab-data-table]');
    await root.evaluate((element, renderer) => {
      (element as HTMLElement).style.maxBlockSize = '180px';
      element.setAttribute(renderer === 'lit' ? 'sticky-header' : 'data-sticky-header', '');
    }, renderer);
    const viewport = host.getByRole('region', { name: 'Счета участников' });
    await expect
      .poll(() => viewport.evaluate((el) => el.scrollHeight > el.clientHeight))
      .toBe(true);
    expect(await root.evaluate((el) => el.getBoundingClientRect().height)).toBeLessThanOrEqual(181);
    const header = viewport.locator('thead th').first();
    const before = await header.evaluate((el) => el.getBoundingClientRect().top);
    await viewport.evaluate((el) => {
      el.scrollTop = 80;
    });
    await expect.poll(() => viewport.evaluate((el) => el.scrollTop)).toBeGreaterThan(0);
    expect(await header.evaluate((el) => el.getBoundingClientRect().top)).toBeCloseTo(before, 1);
  });

  test(`${renderer}: controlled selection, mixed state and page changes preserve record identity`, async ({
    page,
  }) => {
    const host = page.getByTestId(renderer);
    const header = host.getByRole('checkbox', {
      name: 'Выбрать все доступные строки на этой странице',
    });
    const anna = host.getByRole('checkbox', { name: 'Выбрать строку Анна Морозова' });
    await expect(header).toHaveAttribute('aria-checked', 'mixed');
    await expect(host.getByRole('checkbox', { name: 'Выбрать строку Кай Небула' })).toBeDisabled();
    await host.getByRole('checkbox', { name: 'Принимать изменения' }).uncheck();
    await anna.focus();
    await anna.press('Space');
    await expect(anna).not.toBeChecked();
    await expect(host.getByTestId('request')).toContainText('anna');
    await host.getByRole('checkbox', { name: 'Принимать изменения' }).check();
    await host.locator('thead .lab-selection-control').click();
    await expect(header).toBeChecked();
    await expect(anna).toBeChecked();
    await host.getByRole('button', { name: 'Другая страница' }).click();
    await expect(header).not.toBeChecked();
    await host.locator('thead .lab-selection-control').click();
    await expect(host.locator('.lab-data-table-summary')).toHaveText('Выбрано строк: 5');
    await host.getByRole('button', { name: 'Другая страница' }).click();
    await expect(anna).toBeChecked();
    await host.locator('thead .lab-selection-control').click();
    await expect(host.locator('.lab-data-table-summary')).toHaveText('Выбрано строк: 3');
  });

  test(`${renderer}: sorting requests data, preserves rejected state and exposes only accepted aria-sort`, async ({
    page,
  }) => {
    const host = page.getByTestId(renderer);
    const sort = host.getByRole('button', { name: 'Сумма: сортировать по возрастанию' });
    const rows = host.locator('tbody tr[data-row-key]');
    const rowKeys = () =>
      rows.evaluateAll((items) => items.map((row) => row.getAttribute('data-row-key')));
    await expect(rows).toHaveCount(3);
    const before = await rowKeys();
    await host.getByRole('checkbox', { name: 'Принимать изменения' }).uncheck();
    await sort.focus();
    await sort.press('Enter');
    await expect(host.getByTestId('request')).toContainText('ascending');
    expect(await rowKeys()).toEqual(before);
    await expect(host.locator('th[aria-sort]')).toHaveCount(0);
    await host.getByRole('checkbox', { name: 'Принимать изменения' }).check();
    // Keyboard focus must survive the row update. Mouse activation is checked
    // separately below because native click-focus policy differs by platform.
    await sort.focus();
    await sort.press('Enter');
    await expect(host.locator('th[aria-sort="ascending"]')).toHaveCount(1);
    expect(await rowKeys()).toEqual(['luna', 'maria', 'anna']);
    const descending = host.getByRole('button', { name: 'Сумма: сортировать по убыванию' });
    await expect(descending).toBeFocused();
    await descending.press('Enter');
    expect(await rowKeys()).toEqual(['kai', 'daniel', 'alex']);
    await expect(host.getByRole('checkbox', { name: 'Выбрать строку Даниил Ершов' })).toBeChecked();
    await expect(host.locator('th[aria-sort="descending"]')).toHaveCount(1);
    await sort.click();
    await expect(host.locator('th[aria-sort="ascending"]')).toHaveCount(1);
    expect(await rowKeys()).toEqual(['luna', 'maria', 'anna']);
  });

  test(`${renderer}: a pending sort keeps keyboard focus and ignores repeated activation`, async ({
    page,
  }) => {
    let requests = 0;
    let release = () => {};
    const pending = new Promise<void>((resolve) => {
      release = resolve;
    });
    await page.route('**/_fixtures/data-table-sort*', async (route) => {
      requests += 1;
      await pending;
      await route.fulfill({ status: 204 });
    });
    try {
      await page.goto('/_fixtures/data-table.html?async-sort');
      const host = page.getByTestId(renderer);
      const table = host.getByRole('table', { name: 'Счета участников' });
      const sort = host.locator('[data-column-key="amount"] > button');
      await sort.focus();
      await page.keyboard.press('Enter');
      await expect(table).toHaveAttribute('aria-busy', 'true');
      await expect(sort).toBeDisabled();
      await expect(sort).toBeFocused();
      await expect(table.locator('th[aria-sort]')).toHaveCount(0);
      // Reject the sort without consuming the surrounding app's click (e.g. outside dismissal).
      await page.evaluate(() => {
        document.addEventListener(
          'click',
          () => {
            document.body.dataset.sawSortClick = 'true';
          },
          { once: true },
        );
      });
      await page.keyboard.press('Enter');
      await page.keyboard.press('Space');
      await sort.evaluate((button) => (button as HTMLButtonElement).click());
      await expect(page.locator('body')).toHaveAttribute('data-saw-sort-click', 'true');
      release();
      await expect(table).toHaveAttribute('aria-busy', 'false');
      await expect(table.locator('th[aria-sort="ascending"]')).toHaveCount(1);
      await expect(sort).toBeFocused();
      await page.keyboard.press('Enter');
      await expect(table.locator('th[aria-sort="descending"]')).toHaveCount(1);
      expect(requests).toBe(2);
    } finally {
      release();
    }
  });

  test(`${renderer}: busy and empty states retain the table name and header relation`, async ({
    page,
  }) => {
    const host = page.getByTestId(renderer);
    await host.getByRole('checkbox', { name: 'Загрузка' }).check();
    await expect(host.getByRole('table', { name: 'Счета участников' })).toHaveAttribute(
      'aria-busy',
      'true',
    );
    await expect(
      host.getByRole('button', { name: 'Сумма: сортировать по возрастанию' }),
    ).toBeDisabled();
    await expect(
      host.getByRole('checkbox', { name: 'Выбрать строку Даниил Ершов' }),
    ).toBeDisabled();
    await host.getByRole('checkbox', { name: 'Загрузка' }).uncheck();
    await host.getByRole('textbox', { name: 'Фильтр' }).fill('нет-совпадений');
    await expect(host.getByRole('table', { name: 'Счета участников' })).toBeVisible();
    await expect(host.locator('thead th[scope="col"]')).toHaveCount(4);
    await expect(host.locator('td[colspan="4"]')).toHaveText('Нет данных');
    await expect(
      host.getByRole('checkbox', { name: 'Выбрать все доступные строки на этой странице' }),
    ).toBeDisabled();
  });
}

test('authored geometry and local scroll survive mobile width and both themes', async ({
  page,
}) => {
  for (const theme of ['light', 'dark']) {
    await page.evaluate(
      (value) => document.documentElement.setAttribute('data-theme', value),
      theme,
    );
    await page.setViewportSize({ width: 320, height: 844 });
    await page.evaluate(() => document.fonts.ready);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth - innerWidth),
    ).toBeLessThanOrEqual(1);
    for (const renderer of ['lit', 'react']) {
      const host = page.getByTestId(renderer);
      const viewport = host.getByRole('region', { name: 'Счета участников' });
      const shell = await host.boundingBox();
      const scrollport = await viewport.boundingBox();
      if (!shell || !scrollport) throw new Error('Missing table viewport geometry');
      expect(scrollport.x).toBeGreaterThanOrEqual(shell.x);
      expect(scrollport.x + scrollport.width).toBeLessThanOrEqual(shell.x + shell.width + 1);
      expect(await viewport.evaluate((element) => element.scrollWidth > element.clientWidth)).toBe(
        true,
      );
      await viewport.focus();
      await viewport.press('ArrowRight');
      await expect
        .poll(() => viewport.evaluate((element) => element.scrollLeft))
        .toBeGreaterThan(0);
      expect(
        await host
          .locator('thead tr')
          .evaluate((element) => element.getBoundingClientRect().height),
      ).toBe(48);
      expect(
        await host
          .locator('tbody tr')
          .first()
          .evaluate((element) => element.getBoundingClientRect().height),
      ).toBe(64);
      const cell = await host.locator('tbody .lab-data-table-selection').first().boundingBox();
      const control = await host.locator('tbody .lab-selection-control').first().boundingBox();
      expect(cell).not.toBeNull();
      expect(control).not.toBeNull();
      if (cell && control)
        expect(
          Math.abs(cell.y + cell.height / 2 - control.y - control.height / 2),
        ).toBeLessThanOrEqual(0.5);
      await host.getByRole('button', { name: 'Изменить размер' }).click();
      expect(
        await host
          .locator('tbody tr')
          .first()
          .evaluate((element) => element.getBoundingClientRect().height),
      ).toBe(48);
      await host.getByRole('button', { name: 'Изменить размер' }).click();
    }
  }
});
