import type { LabSelect } from '@labpics/ui-core/select';
import { type Page, expect, test } from '@playwright/test';
import { expectPositionedCombobox, selectList } from './support/combobox.js';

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

for (const availability of ['moved', 'removed', 'disabled'] as const) {
  test(`Select keeps keyboard intent when a choice is ${availability}`, async ({ page }) => {
    await page.goto('/select.html');
    const host = page.getByTestId('lit-select');
    const trigger = host.getByRole('combobox');
    const options: LabSelect['items'] = [
      { value: 'apricot', label: 'Apricot' },
      { value: 'banana', label: 'Banana' },
    ];
    if (availability === 'moved') options.unshift({ value: 'cherry', label: 'Cherry today' });
    if (availability === 'disabled')
      options.push({ value: 'cherry', label: 'Cherry today', disabled: true });
    await page.route('**/available-fruit', (route) => route.fulfill({ json: options }));
    const submitted: string[][] = [];
    await page.route('**/submit-fruit', async (route) => {
      expect(route.request().method()).toBe('POST');
      submitted.push(new URLSearchParams(route.request().postData() ?? '').getAll('fruit'));
      await route.fulfill({ status: 204 });
    });
    await host.evaluate(async (el) => {
      const select = el as LabSelect;
      await customElements.whenDefined('lab-select');
      const form = Object.assign(document.createElement('form'), {
        method: 'post',
        action: '/submit-fruit',
      });
      const save = Object.assign(document.createElement('button'), {
        type: 'submit',
        textContent: 'Save fruit',
      });
      select.before(form);
      form.append(select, save);
      select.name = 'fruit';
      await select.updateComplete;
    });
    await trigger.focus();
    await page.keyboard.press('ArrowDown');
    const list = await selectList(trigger);
    await expectPositionedCombobox(list);
    await page.keyboard.press('ArrowDown');
    await expect(list.getByRole('option', { name: 'Cherry', exact: true })).toHaveAttribute(
      'data-highlighted',
      '',
    );
    await host.evaluate(async (el) => {
      const select = el as LabSelect;
      select.items = await (await fetch('/available-fruit')).json();
      await select.updateComplete;
    });
    await expect(list).toBeFocused();
    const chosen = availability === 'moved' ? ['cherry'] : ['banana'];
    if (availability === 'moved') {
      await expect(list.getByRole('option', { name: 'Cherry today' })).toHaveAttribute(
        'data-highlighted',
        '',
      );
      await page.keyboard.press('Enter');
    } else {
      await expect(list).not.toHaveAttribute('aria-activedescendant');
      await page.keyboard.press('Enter');
      await expect(list).toBeFocused();
      expect(submitted).toEqual([]);
      await page.keyboard.press('ArrowDown');
      await expect(list.getByRole('option', { name: 'Apricot' })).toHaveAttribute(
        'data-highlighted',
        '',
      );
      await page.keyboard.press('Escape');
    }
    await expect(trigger).toBeFocused();
    await page.keyboard.press('ArrowDown');
    await expect(list.getByRole('option', { selected: true })).toHaveAttribute(
      'data-highlighted',
      '',
    );
    await expectPositionedCombobox(list);
    await page.keyboard.press('Escape');
    await expect(trigger).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(page.getByRole('button', { name: 'Save fruit' })).toBeFocused();
    await page.keyboard.press('Enter');
    await expect.poll(() => submitted).toEqual([chosen]);
  });
}

test('a table Select keeps long choices on screen and restores focus', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/select.html');
  const long = 'Санкт-Петербург, распределительный центр Северо-Западного федерального округа';
  await page.evaluate(async (label) => {
    await customElements.whenDefined('lab-select');
    document.documentElement.style.fontSize = '20px';
    document.body.style.padding = '8px';
    const template = document.createElement('template');
    template.innerHTML = `
      <h1 style="font-size:1.6rem;line-height:1.15">Пункт доставки</h1>
      <p style="font-size:.875rem;line-height:1.4">Выберите склад для этого маршрута. Адрес получателя и содержимое заказа не изменятся.</p>
      <form>
        <div aria-label="Warehouses" role="region" tabindex="0" style="height:107px;overflow:auto">
          <table style="width:690px;table-layout:fixed">
            <tbody><tr><th scope="row">Order route</th><td>Pending</td>
              <td><lab-select name="warehouse" label="Warehouse" default-value='["local"]'></lab-select></td>
            </tr></tbody>
          </table>
        </div>
        <button type="submit">Save warehouse</button>
      </form>`;
    const select = template.content.querySelector('lab-select');
    const form = template.content.querySelector('form');
    const main = document.querySelector('main');
    if (!select || !form || !main) throw new Error('Missing warehouse form');
    select.setAttribute(
      'items',
      JSON.stringify([
        { value: 'local', label: 'Local warehouse' },
        { value: 'regional', label },
        { value: 'west', label: 'Санкт-Петербург, грузовой терминал' },
        { value: 'center', label: 'Подмосковный транспортный узел' },
        { value: 'east', label: 'Региональный склад Нижний Новгород' },
        { value: 'north', label: 'Городской склад Санкт-Петербурга на Выборгской набережной' },
        { value: 'port', label: 'Калининград, распределительный центр' },
        { value: 'reserve', label: 'Склад в Казани' },
      ]),
    );
    main.replaceChildren(template.content);
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      form.dataset.saved = String(new FormData(form).get('warehouse'));
    });
  }, long);

  const table = page.getByRole('region', { name: 'Warehouses' });
  const trigger = table.getByRole('combobox', { name: 'Warehouse' });
  const pageFits = () =>
    page.evaluate(
      () => document.documentElement.scrollWidth <= document.documentElement.clientWidth,
    );
  await expect(trigger).toContainText('Local warehouse');
  await expect.poll(pageFits).toBe(true);
  await table.focus();
  await page.keyboard.press('ArrowRight');
  await expect.poll(() => table.evaluate((node) => node.scrollLeft)).toBeGreaterThan(0);
  await page.keyboard.press('Tab');
  await expect(trigger).toBeFocused();
  await trigger.click();

  const list = await selectList(trigger);
  const option = list.getByRole('option', { name: long, exact: true });
  await expect(option).toBeVisible();
  await expect
    .poll(() =>
      option.evaluate((node) => {
        const text = node.querySelector('.lab-select-item-text');
        if (!text) return false;
        const range = document.createRange();
        range.selectNodeContents(text);
        const rows = [...range.getClientRects()];
        return rows.length > 1 && rows.every((rect) => rect.left >= 0 && rect.right <= innerWidth);
      }),
    )
    .toBe(true);
  const clip = await table.boundingBox();
  const choice = await option.boundingBox();
  if (!clip || !choice) throw new Error('Missing open warehouse choice');
  const center = choice.y + choice.height / 2;
  expect(center < clip.y || center > clip.y + clip.height).toBe(true);
  await option.click();
  await expect(trigger).toBeFocused();
  await expect(trigger).toContainText(long);

  const save = page.getByRole('button', { name: 'Save warehouse' });
  const form = page.locator('main form');
  await save.click();
  await expect(form).toHaveAttribute('data-saved', 'regional');

  await trigger.press('Enter');
  await expect(list).toBeVisible();
  await page.setViewportSize({ width: 375, height: 445 });
  await page.evaluate(() => {
    document.documentElement.style.fontSize = '24px';
  });
  await page.keyboard.press('Home');
  const first = list.getByRole('option', { name: 'Local warehouse', exact: true });
  await expect(first).toHaveAttribute('data-highlighted', '');
  await expect(first).toBeInViewport({ ratio: 1 });
  await first.click();
  await expect(list).toBeHidden();
  await expect(trigger).toBeFocused();
  await expect.poll(pageFits).toBe(true);
  await save.click();
  await expect(form).toHaveAttribute('data-saved', 'local');
});

async function mountScrollableRoutes(page: Page, focusNotes = false): Promise<void> {
  await page.goto('/select.html');
  await page.evaluate(async (focusNotes) => {
    await customElements.whenDefined('lab-select');
    const main = document.querySelector('main');
    if (!main) throw new Error('Missing routes fixture');
    const rows = Array.from(
      { length: 10 },
      (_, i) => `<tr style="height:44px"><th>A-${i + 105}</th><td>Scheduled</td></tr>`,
    ).join('');
    main.innerHTML = `<form method="post" action="/save-scrolled-route">
      <div role="region" aria-label="Routes" style="height:172px;overflow:auto">
        <table style="width:100%;table-layout:fixed;border-spacing:0"><tbody>
          <tr style="height:52px"><th style="width:25%">A-104</th><td><lab-select name="pickup" label="Pickup for A-104" default-value='["north"]'></lab-select></td></tr>
          ${rows}
        </tbody></table>
      </div>
      <label>Notes <input name="notes"></label>
      <button type="submit">Save pickup</button>
    </form>`;
    const select = main.querySelector<LabSelect>('lab-select');
    if (!select) throw new Error('Missing route Select');
    select.items = [
      { value: 'north', label: 'North hub' },
      ...Array.from({ length: 9 }, (_, i) => ({
        value: `hub-${i}`,
        label: `Freight terminal ${i} for warehouse collection and overnight parcels`,
      })),
    ];
    if (focusNotes)
      select.addEventListener('open-change', (event) => {
        if (!(event as CustomEvent<{ open: boolean }>).detail.open)
          main.querySelector<HTMLInputElement>('input[name="notes"]')?.focus();
      });
    await select.updateComplete;
  }, focusNotes);
}

test('a Select scrolled out of its table releases wheel input without changing the order', async ({
  page,
}) => {
  await page.setViewportSize({ width: 460, height: 640 });
  await mountScrollableRoutes(page, true);
  const posts: string[] = [];
  await page.route('**/save-scrolled-route', async (route) => {
    posts.push(route.request().postData() ?? '');
    await route.fulfill({ status: 204 });
  });
  const panel = page.getByRole('region', { name: 'Routes' });
  const trigger = panel.getByRole('combobox', { name: 'Pickup for A-104' });
  await trigger.focus();
  await page.keyboard.press('ArrowDown');
  const list = await selectList(trigger);
  await page.setViewportSize({ width: 315, height: 640 });
  await expect(list).toBeFocused();
  const point = await panel.boundingBox();
  if (!point) throw new Error('Missing scrollable routes');
  const scrollTop = () => panel.evaluate((node) => node.scrollTop);
  await page.mouse.move(point.x + 5, point.y + 8);
  await page.mouse.wheel(0, 115);
  await expect.poll(scrollTop).toBeGreaterThan(80);
  await expect(list).toBeHidden();
  await expect(page.getByRole('textbox', { name: 'Notes' })).toBeFocused();
  const previous = await scrollTop();
  expect(await panel.evaluate((node) => node.scrollHeight - node.clientHeight)).toBeGreaterThan(
    previous + 55,
  );
  await page.mouse.wheel(0, 55);
  await expect.poll(scrollTop).toBeGreaterThan(previous + 25);
  await expect
    .poll(() => page.evaluate(() => document.documentElement.scrollWidth))
    .toBeLessThanOrEqual(315);
  await expect(page.getByRole('textbox', { name: 'Notes' })).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'Save pickup' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect.poll(() => posts).toEqual(['pickup=north&notes=']);
});

test.describe('mobile Select', () => {
  test.skip(
    ({ browserName }) => browserName !== 'chromium',
    'Browser-level touch gestures use CDP.',
  );
  test.use({ viewport: { width: 390, height: 780 }, isMobile: true, hasTouch: true });

  test('a visible Select list can be swiped until the pickup row is clipped', async ({ page }) => {
    await mountScrollableRoutes(page);
    const panel = page.getByRole('region', { name: 'Routes' });
    const trigger = panel.getByRole('combobox', { name: 'Pickup for A-104' });
    const scrollTop = () => panel.evaluate((node) => node.scrollTop);
    const moveRoutes = (top: number) => panel.evaluate((node, y) => node.scrollTo({ top: y }), top);
    await trigger.tap();
    const list = await selectList(trigger);
    const anchor = await trigger.boundingBox();
    if (!anchor) throw new Error('Missing pickup trigger');
    const clipTop = await panel.evaluate(
      (node) => node.getBoundingClientRect().top + node.clientTop,
    );
    const edge = anchor.y + anchor.height - clipTop;

    const partlyVisible = edge - 20;
    await moveRoutes(partlyVisible);
    await expect.poll(scrollTop).toBe(partlyVisible);
    await expect(list).toBeVisible();

    const box = await list.boundingBox();
    if (!box || box.height < 145) throw new Error('Missing scrollable pickup options');
    const x = Math.round(box.x + box.width / 2);
    const y = Math.round(box.y + 135);
    const session = await page.context().newCDPSession(page);
    const touch = (distance: number) => [{ x, y: y - distance, id: 0 }];
    try {
      await session.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: touch(0) });
      for (const distance of [15, 30, 45, 60, 75, 90, 105]) {
        await page.evaluate(() => new Promise(requestAnimationFrame));
        await session.send('Input.dispatchTouchEvent', {
          type: 'touchMove',
          touchPoints: touch(distance),
        });
      }
      await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    } finally {
      await session.detach();
    }
    await expect.poll(() => list.evaluate((node) => node.scrollTop)).toBeGreaterThan(40);
    await expect(list).toBeVisible();
    expect(await scrollTop()).toBe(partlyVisible);

    await moveRoutes(edge);
    await expect.poll(scrollTop).toBe(edge);
    await expect(list).toBeHidden();
    await expect(trigger).toBeFocused();
    expect(await scrollTop()).toBe(edge);

    await moveRoutes(0);
    await page.keyboard.press('ArrowDown');
    const north = list.getByRole('option', { name: 'North hub' });
    await expect(north).toHaveAttribute('data-highlighted', '');
    await expect(north).toHaveAttribute('aria-selected', 'true');
  });
});
