import type { LabSheet } from '@labpics/ui-core/sheet';
import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 1000, height: 812 });
  await page.goto('/_fixtures/sheet.html');
});

test('Sheet uses its profile without inherited geometry and does not measure a closed panel', async ({
  page,
}) => {
  await page.evaluate(async () => {
    await customElements.whenDefined('lab-sheet');
    const sheet = document.createElement('lab-sheet');
    sheet.id = 'geometry-sheet';
    sheet.heading = 'Проверка геометрии';
    sheet.modal = false;
    sheet.style.setProperty('--lab-sheet-ghost-overlap', 'initial');
    let errors = 0;
    document.documentElement.dataset.sheetErrors = '0';
    sheet.addEventListener('motion-error', () => {
      document.documentElement.dataset.sheetErrors = String(++errors);
      // Keep an erroneous render loop from starving the browser's event loop.
      if (errors > 1) sheet.remove();
    });
    document.body.append(sheet);
    await sheet.updateComplete;
  });
  const sheet = page.locator('#geometry-sheet');
  await expect(page.locator('html')).toHaveAttribute('data-sheet-errors', '0');
  await expect(sheet.locator('dialog')).toBeHidden();
  await expect(sheet.locator('.lab-sheet-frame')).not.toHaveAttribute('data-lab-motion');
  await sheet.evaluate((element) => {
    (element as LabSheet).open = true;
  });
  await expect(sheet.locator('dialog')).toBeVisible();
  await expect(sheet.locator('.lab-sheet-content')).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('data-sheet-errors', '0');
  const top = await sheet.locator('.lab-sheet-content').evaluate((element) => {
    return element.getBoundingClientRect().top;
  });
  expect(top).toBeCloseTo(390, 0);
  await sheet.evaluate((element) => {
    (element as LabSheet).open = false;
  });
  await expect(sheet.locator('dialog')).toBeHidden();
});

test('оба renderer сохраняют авторскую роль заголовка Sheet при системном масштабе', async ({
  page,
}) => {
  for (const route of ['/_fixtures/sheet.html', '/experience.html']) {
    await page.goto(route);
    await page.getByRole('button', { name: 'Изменить настройки', exact: true }).click();
    const heading = page.locator('.lab-sheet-heading');
    await expect(heading).toBeVisible();
    for (const scale of [1, 2]) {
      await page.locator('html').evaluate((el, value) => {
        el.style.fontSize = `${16 * value}px`;
      }, scale);
      await expect(heading).toHaveCSS('font-size', `${20 * scale}px`);
      await expect(heading).toHaveCSS('line-height', `${20 * scale}px`);
      await expect(heading).toHaveCSS('font-weight', '600');
      await expect(heading).toHaveCSS('letter-spacing', `${-0.33 * scale}px`);
    }
  }
});

test('Lit Sheet сохраняет slots, тему, ввод и focus после закрытия', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  const trigger = page.getByRole('button', { name: 'Изменить настройки', exact: true });
  const input = page.getByRole('textbox', { name: 'Название пространства' });
  const dialog = page.getByRole('dialog', { name: 'Настройки пространства' });
  await trigger.click();
  await expect(dialog).toBeVisible();
  await input.fill('Лаборатория ✨');
  expect(
    await page
      .locator('#sheet-form')
      .evaluate((el) => el.parentElement === document.querySelector('#sheet')),
  ).toBe(true);
  const colors = await page.locator('lab-sheet').evaluate((host) => {
    const panel = host.shadowRoot?.querySelector('.lab-sheet-content');
    if (!panel) throw new Error('Missing sheet content');
    return { host: getComputedStyle(host).color, panel: getComputedStyle(panel).color };
  });
  expect(colors.panel).toBe(colors.host);
  const content = page.locator('.lab-sheet-content');
  await expect.poll(async () => (await content.boundingBox())?.x).toBe(0);
  await expect.poll(async () => (await content.boundingBox())?.y).toBeCloseTo(390, 0);
  await page.locator('#outside').evaluate((button: HTMLButtonElement) => button.focus());
  expect(await page.locator('#outside').evaluate((el) => el === document.activeElement)).toBe(
    false,
  );
  await input.focus();
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();
  await trigger.click();
  await expect(input).toHaveValue('Лаборатория ✨');
  await page.getByRole('button', { name: 'Отмена', exact: true }).click();
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();
  expect(errors).toEqual([]);
});

test('a Sheet renders its slotted preview material and releases it when moved out', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 646 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const trigger = page.getByRole('button', { name: 'Изменить настройки' });
  await trigger.press('Enter');
  const dialog = page.getByRole('dialog', { name: 'Настройки пространства' });
  await expect(dialog).toBeVisible();

  await page.locator('#sheet-form').evaluate((form) => {
    const preview = document.createElement('div');
    preview.id = 'workspace-cover';
    preview.style.cssText = 'height:48px;position:relative';
    preview.innerHTML =
      '<div data-overlay="ghost" data-veil="bottom" aria-hidden="true" style="position:absolute;inset:0"></div>';
    form.append(preview);
  });
  const preview = page.locator('#workspace-cover');
  const blur = preview.locator('.lab-veil__strip');
  await expect(blur.first()).toHaveCSS('backdrop-filter', /^blur\(/);

  await preview.evaluate((cover) => document.querySelector('#sheet-scope')?.append(cover));
  await expect(blur).toHaveCount(0);
  await preview.evaluate((cover) => document.querySelector('#sheet-form')?.append(cover));
  await expect(blur.first()).toHaveCSS('backdrop-filter', /^blur\(/);

  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();
});

test('пять положений, outside close и reconnect не теряют содержимое', async ({ page }) => {
  const trigger = page.getByRole('button', { name: 'Изменить настройки', exact: true });
  await trigger.click();
  const sheet = page.locator('lab-sheet');
  const content = page.locator('.lab-sheet-content');
  for (const [position, top] of [
    ['full', 36],
    ['two-thirds', 272],
    ['half', 390],
    ['one-third', 542],
  ] as const) {
    await sheet.evaluate((host: LabSheet, next) => {
      host.position = next;
    }, position);
    await expect.poll(async () => (await content.boundingBox())?.y).toBeCloseTo(top, 0);
  }
  await page.getByRole('button', { name: 'Изменить высоту панели' }).press('End');
  await expect(sheet).toHaveAttribute('position', 'flex');
  await sheet.evaluate((host) => {
    const parent = host.parentElement;
    if (!parent) throw new Error('Missing sheet parent');
    host.remove();
    parent.append(host);
  });
  await expect(page.getByRole('dialog')).toBeVisible();
  await expect(page.getByRole('textbox', { name: 'Название пространства' })).toHaveValue('Labpics');
  await page.mouse.click(5, 5);
  await expect(page.getByRole('dialog')).toBeHidden();
  await expect(trigger).toBeFocused();
});

test('повторное открытие во время native close продолжает видимую панель', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  const trigger = page.getByRole('button', { name: 'Изменить настройки', exact: true });
  const dialog = page.getByRole('dialog');
  await trigger.click();
  await expect
    .poll(async () => (await page.locator('.lab-sheet-content').boundingBox())?.y)
    .toBeCloseTo(390, 0);
  await dialog.evaluate((element: HTMLDialogElement) => element.close());
  await expect(page.locator('lab-sheet')).not.toHaveAttribute('open', '');
  await trigger.click();
  await expect(dialog).toBeVisible();
  await expect
    .poll(async () => (await page.locator('.lab-sheet-content').boundingBox())?.y)
    .toBeCloseTo(390, 0);
  await expect(page.getByRole('textbox', { name: 'Название пространства' })).toHaveValue('Labpics');
});

test('Reversing a Sheet exit returns focus to the unchanged draft', async ({ page }) => {
  await page.clock.install();
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  const trigger = page.getByRole('button', { name: 'Изменить настройки', exact: true });
  const input = page.getByRole('textbox', { name: 'Название пространства' });
  const sheet = page.locator('lab-sheet');
  await trigger.click();
  await input.fill('Черновик без сохранения');
  await expect(input).toBeFocused();

  await page.clock.pauseAt((await page.evaluate(() => Date.now())) + 500);
  try {
    await sheet.evaluate(async (host: LabSheet) => {
      host.open = false;
      await host.updateComplete;
    });
    await expect(sheet.locator('dialog[open]')).toHaveCount(1);
    await expect(input).not.toBeFocused();
    await sheet.evaluate(async (host: LabSheet) => {
      host.open = true;
      await host.updateComplete;
    });
    await expect(input).toBeFocused();
    await expect(input).toHaveValue('Черновик без сохранения');
  } finally {
    await page.clock.resume();
  }
  await page.keyboard.press('Escape');
  await expect(trigger).toBeFocused();
});

test('Reversing a Sheet exit resumes typing in the nested editor without saving it', async ({
  page,
}) => {
  await page.clock.install();
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.locator('#sheet-form').evaluate((content) => {
    const nested = document.createElement('lab-dialog');
    nested.setAttribute('heading', 'Advanced settings');
    nested.innerHTML = [
      '<button type="button" slot="trigger">Edit advanced settings</button>',
      '<form slot="content">',
      '<button type="submit">Save advanced settings</button>',
      '<label>Advanced note <input name="note"></label>',
      '</form>',
    ].join('');
    const saved = document.createElement('output');
    saved.id = 'advanced-saved';
    saved.textContent = 'Not saved';
    nested.querySelector('form')?.addEventListener('submit', (event) => {
      event.preventDefault();
      saved.textContent = String(new FormData(event.currentTarget as HTMLFormElement).get('note'));
    });
    content.append(nested, saved);
  });

  const trigger = page.getByRole('button', { name: 'Изменить настройки', exact: true });
  const advanced = page.getByRole('button', { name: 'Edit advanced settings', exact: true });
  const outer = page.locator('lab-sheet');
  const dialog = page.getByRole('dialog', { name: 'Advanced settings', exact: true });
  const note = page.getByRole('textbox', { name: 'Advanced note', exact: true });
  const saved = page.locator('#advanced-saved');
  const setOpen = (open: boolean) =>
    outer.evaluate(async (host: LabSheet, value) => {
      host.open = value;
      await host.updateComplete;
    }, open);

  await trigger.click();
  await advanced.click();
  await note.fill('Draft');
  await note.press('Home');
  await note.press('ArrowRight');
  await page.clock.pauseAt((await page.evaluate(() => Date.now())) + 500);
  try {
    await setOpen(false);
    await expect(outer.locator('dialog[open]')).toHaveCount(1);
    expect(await dialog.isVisible()).toBe(false);
    await page.keyboard.press('Enter');
    await expect(saved).toHaveText('Not saved');

    await setOpen(true);
    await expect(dialog).toBeVisible();
    await page.keyboard.type('!');
    await expect(note).toHaveValue('D!raft');
    await expect(saved).toHaveText('Not saved');
  } finally {
    await page.clock.resume();
  }

  await setOpen(false);
  await expect(trigger).toBeFocused();
  await trigger.click();
  await expect(dialog).toBeHidden();
  await advanced.click();
  await note.fill('Explicit save');
  await page.getByRole('button', { name: 'Save advanced settings', exact: true }).click();
  await expect(saved).toHaveText('Explicit save');
});

test('Sheet keeps contextual focus or returns to a usable replacement trigger', async ({
  page,
}) => {
  const sheet = page.locator('#sheet');
  const dialog = sheet.locator('dialog');
  const contextual = page.locator('#outside');

  await contextual.focus();
  await sheet.evaluate(async (host: LabSheet) => {
    host.open = true;
    await host.updateComplete;
  });
  await expect(dialog).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(contextual).toBeFocused();

  for (const reason of ['disabled', 'inert slot'] as const) {
    await sheet.evaluate((host) => {
      const original = document.createElement('button');
      original.id = 'captured-opener';
      original.type = 'button';
      original.slot = 'trigger';
      original.textContent = 'Open settings';
      host.querySelector('[slot="trigger"]')?.replaceWith(original);
    });
    const opener = sheet.locator('#captured-opener');
    await expect(opener).toHaveAttribute('aria-expanded', 'false');
    await opener.focus();
    await expect(opener).toBeFocused();
    await opener.press('Enter');
    await expect(dialog).toBeVisible();
    await page.getByRole('textbox', { name: 'Название пространства' }).fill('Unfinished');

    await sheet.evaluate((host, reason) => {
      const opener = host.querySelector<HTMLButtonElement>('#captured-opener');
      if (!opener) throw new Error('Missing captured opener');
      const outside = document.createElement('div');
      outside.id = 'retired-trigger';
      const root = outside.attachShadow({ mode: 'open' });
      const slot = document.createElement('slot');
      slot.inert = reason === 'inert slot';
      root.append(slot);
      host.after(outside);
      opener.disabled = reason === 'disabled';
      opener.removeAttribute('slot');
      outside.append(opener);

      const replacement = document.createElement('button');
      replacement.type = 'button';
      replacement.slot = 'trigger';
      replacement.textContent = 'Return to settings';
      host.append(replacement);
    }, reason);
    const replacement = sheet.locator('button[slot="trigger"]');
    await expect(replacement).toHaveAttribute('aria-expanded', 'true');
    const retired = page.locator('#retired-trigger #captured-opener');
    expect(
      await retired.evaluate((button: HTMLButtonElement) => ({
        assigned: button.assignedSlot?.inert,
        nativeDisabled: button.disabled,
        lightTreeInert: Boolean(button.closest('[inert]')),
      })),
    ).toEqual({
      assigned: reason === 'inert slot',
      nativeDisabled: reason === 'disabled',
      lightTreeInert: false,
    });
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expect(replacement).toBeFocused();
    await page.locator('#retired-trigger').evaluate((element) => element.remove());
  }
});

test('native close освобождает scroll lock и не открывает панель повторно', async ({ page }) => {
  const trigger = page.getByRole('button', { name: 'Изменить настройки', exact: true });
  await trigger.click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  await dialog.evaluate((element: HTMLDialogElement) => element.close());
  await expect(dialog).toBeHidden();
  await expect(page.locator('lab-sheet')).not.toHaveAttribute('open', '');
  await expect(trigger).toBeFocused();
  expect(await page.evaluate(() => document.documentElement.style.overflow)).toBe('');
  const outside = page.getByRole('button', { name: 'Внешнее действие' });
  await outside.focus();
  await page.locator('lab-sheet').evaluate((host: LabSheet) => host.requestUpdate());
  await expect(outside).toBeFocused();
});

test('закрытие родителя завершает вложенную модальность и освобождает страницу', async ({
  page,
}) => {
  await page.locator('#sheet-form').evaluate((content) => {
    const nested = document.createElement('lab-sheet');
    nested.id = 'nested-sheet';
    nested.heading = 'Вложенная панель';
    const trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.slot = 'trigger';
    trigger.textContent = 'Открыть вложенную панель';
    nested.append(trigger);
    content.append(nested);
  });
  const trigger = page.getByRole('button', { name: 'Изменить настройки', exact: true });
  const nested = page.locator('#nested-sheet');
  for (const nativeClose of [false, true]) {
    await trigger.click();
    await page.getByRole('button', { name: 'Открыть вложенную панель', exact: true }).click();
    await expect(page.getByRole('dialog', { name: 'Вложенная панель', exact: true })).toBeVisible();
    await page.locator('#sheet').evaluate((host: LabSheet, nativeClose) => {
      if (nativeClose) host.shadowRoot?.querySelector('dialog')?.close();
      else host.open = false;
    }, nativeClose);
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await expect(nested).not.toHaveAttribute('open', '');
    expect(await nested.evaluate((host) => host.shadowRoot?.querySelector('dialog')?.open)).toBe(
      false,
    );
    expect(await page.evaluate(() => document.documentElement.style.overflow)).toBe('');
    await expect(trigger).toBeFocused();
    const outside = page.getByRole('textbox', { name: 'Внешний ввод' });
    await outside.focus();
    await expect(outside).toBeFocused();
  }
});
