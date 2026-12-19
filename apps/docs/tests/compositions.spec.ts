import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
test.beforeEach(async ({ page }) => {
  await page.goto('/_fixtures/compositions.html');
});
test('Lit compositions preserve browser form and slot contracts', async ({ page, browserName }) => {
  test.skip(browserName === 'firefox', 'Original composition contract targets Chromium and WebKit');
  const host = page.getByTestId('composition-contract');
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.evaluate(async () => {
    await Promise.all(
      ['lab-input', 'lab-button', 'lab-alert', 'lab-timeline', 'lab-chat-bubble'].map((name) =>
        customElements.whenDefined(name),
      ),
    );
    const root = document.createElement('section');
    root.dataset.testid = 'composition-contract';
    document.body.append(root);
  });
  const mount = (markup: string) =>
    host.evaluate((root, html) => {
      root.innerHTML = html;
      root.dataset.events = '[]';
      const append = (entry: unknown) => {
        root.dataset.events = JSON.stringify([...JSON.parse(root.dataset.events ?? '[]'), entry]);
      };
      const form = root.querySelector('form');
      form?.addEventListener('invalid', () => append({ invalid: true }), { capture: true });
      form?.addEventListener('submit', (event) => {
        event.preventDefault();
        append([...new FormData(event.currentTarget as HTMLFormElement, event.submitter)]);
      });
      root.querySelector('lab-alert')?.addEventListener('lab-open-change', (event) => {
        append((event as CustomEvent).detail);
      });
    }, markup);
  const events = () => host.evaluate((root) => JSON.parse(root.dataset.events ?? '[]'));
  const form =
    '<form><fieldset><lab-input label="Имя" name="person" required></lab-input><lab-button html-type="submit" name="action" value="save">Сохранить</lab-button><lab-button html-type="reset">Сбросить</lab-button></fieldset></form>';
  const input = host.getByRole('textbox', { name: 'Имя' });
  const save = host.getByRole('button', { name: 'Сохранить' });

  await test.step('required validation, real submitter and implicit Enter', async () => {
    for (const action of ['click', 'enter'] as const) {
      await mount(form);
      const rejected = action === 'click' ? [{ invalid: true }] : [];
      if (action === 'click') {
        await save.click();
        await expect.poll(events).toEqual(rejected);
      }
      await input.fill('Даня');
      if (action === 'click') await save.click();
      else await input.press('Enter');
      await expect.poll(events).toEqual([
        ...rejected,
        [
          ['person', 'Даня'],
          ['action', 'save'],
        ],
      ]);
    }
  });
  await test.step('cancel click, reset and disabled fieldset', async () => {
    await mount(form);
    await input.fill('Даня');
    await host.evaluate((root) => {
      const form = root.querySelector('form');
      if (!form) throw new Error('Missing composition form');
      form.addEventListener('click', (event) => event.preventDefault(), { once: true });
    });
    await save.click();
    // A canceled click must not submit in a later browser task either.
    await page.evaluate(() => new Promise<void>((done) => window.setTimeout(done, 0)));
    expect(await events()).toEqual([]);
    await host.getByRole('button', { name: 'Сбросить' }).click();
    await expect(input).toHaveValue('');
    await host.locator('form > fieldset').evaluate((el) => {
      (el as HTMLFieldSetElement).disabled = true;
    });
    await expect(save).toBeDisabled();
  });
  await test.step('external form and keyboard submitter', async () => {
    await mount(
      '<form id="contract-form"></form><lab-button form="contract-form" html-type="submit" name="send" value="yes">Внешняя</lab-button>',
    );
    await host.getByRole('button', { name: 'Внешняя' }).press('Space');
    await expect.poll(events).toEqual([[['send', 'yes']]]);
  });
  await test.step('controlled Alert rejects close and one-time default remains unchanged', async () => {
    await mount('<lab-alert heading="Готово" description="Сохранено" dismissible></lab-alert>');
    const alert = host.locator('lab-alert');
    const close = host.getByRole('button', { name: 'Закрыть уведомление' });
    await alert.evaluate((node) => {
      const el = node as HTMLElementTagNameMap['lab-alert'];
      el.open = true;
    });
    await close.click();
    await expect(host.getByRole('status')).toBeVisible();
    expect(await events()).toEqual([{ open: false }]);
    await alert.evaluate((node) => {
      const el = node as HTMLElementTagNameMap['lab-alert'];
      el.open = null;
    });
    await close.click();
    await expect(host.getByRole('status')).toBeHidden();

    await mount('<lab-alert heading="Сохранено"></lab-alert>');
    await expect(host.getByRole('status')).toBeVisible();
    await alert.evaluate(async (node) => {
      const el = node as HTMLElementTagNameMap['lab-alert'];
      el.defaultOpen = false;
      await el.updateComplete;
    });
    await expect(host.getByRole('status')).toBeVisible();
    await alert.evaluate((node) => {
      const el = node as HTMLElementTagNameMap['lab-alert'];
      el.open = false;
    });
    await expect(host.getByRole('status')).toBeHidden();
  });
  await test.step('ordered steps and dynamic Chat status slot', async () => {
    await mount('<lab-timeline></lab-timeline>');
    await host.locator('lab-timeline').evaluate((node) => {
      const el = node as HTMLElementTagNameMap['lab-timeline'];
      el.items = [
        { key: 'a', title: 'Принято', status: 'complete' },
        { key: 'b', title: 'В работе', status: 'current' },
        { key: 'c', title: 'Готово' },
      ];
    });
    await expect(host.getByRole('listitem')).toHaveCount(3);
    await expect(host.locator('[aria-current="step"]')).toHaveCount(1);

    await mount('<lab-chat-bubble text="Сообщение"></lab-chat-bubble>');
    await expect(host.getByRole('article')).toBeVisible();
    await expect
      .poll(() =>
        host.locator('.lab-chat-footer').evaluate((el) => el.getBoundingClientRect().height),
      )
      .toBe(0);
    await host.locator('lab-chat-bubble').evaluate((el) => {
      const child = document.createElement('span');
      child.slot = 'status';
      child.textContent = 'Вчера';
      el.append(child);
    });
    await expect(host.getByText('Вчера')).toBeVisible();
  });
  expect(errors).toEqual([]);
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
