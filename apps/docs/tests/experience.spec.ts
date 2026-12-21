import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test('настройки: проверка ввода, отмена, сохранение, фокус и повторное открытие', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/experience.html');
  const trigger = page.getByRole('button', { name: 'Изменить настройки' });
  await trigger.click();
  const dialog = page.getByRole('dialog', { name: 'Настройки пространства' });
  await expect(dialog).toBeVisible();
  const name = dialog.getByRole('textbox', { name: 'Название пространства' });
  await name.fill('   ');
  await dialog.getByRole('button', { name: 'Сохранить', exact: true }).click();
  await expect(name).toBeFocused();
  await expect(name).toHaveAttribute('aria-invalid', 'true');
  await expect(dialog.getByText('Введите название пространства')).toBeVisible();
  await name.fill('Лаборатория ✨');
  await dialog.getByRole('button', { name: 'Отмена' }).click();
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();
  await trigger.click();
  await expect(name).toHaveValue('Labpics');
  await name.fill('Лаборатория ✨');
  await dialog.getByRole('button', { name: 'Сохранить', exact: true }).click();
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();
  await expect(page.getByRole('status')).toHaveText('Настройки сохранены');
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Лаборатория ✨' })).toBeVisible();
  expect(errors).toEqual([]);
});

test('мобильная панель: тема, положение, Escape и доступность', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/experience.html');
  const dark = page.getByRole('switch', { name: 'Тёмная тема' });
  await expect(dark).toBeEnabled();
  const trailingGap = await dark.evaluate((input: HTMLInputElement) => {
    const row = input.labels?.[0];
    const track = row?.querySelector('.lab-switch-control');
    return row && track
      ? Math.abs(row.getBoundingClientRect().right - track.getBoundingClientRect().right)
      : Number.POSITIVE_INFINITY;
  });
  expect(trailingGap).toBeLessThan(1);
  await dark.focus();
  await dark.press('Space');
  await expect(dark).toBeChecked();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.getByRole('button', { name: 'Изменить настройки' }).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  const handle = dialog.getByRole('button', { name: 'Изменить высоту панели' });
  await handle.press('Home');
  await expect(page.locator('.lab-sheet-positioner')).toHaveAttribute('data-position', 'full');
  // The native dialog owns the full viewport; its visible sheet moves inside it.
  await expect
    .poll(async () => (await dialog.locator('.lab-sheet-content').boundingBox())?.y)
    .toBeCloseTo(68, 0);
  const axe = await new AxeBuilder({ page }).analyze();
  expect(
    axe.violations.map(({ id, nodes }) => ({ id, targets: nodes.map((node) => node.target) })),
  ).toEqual([]);
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(page.getByRole('button', { name: 'Изменить настройки' })).toBeFocused();
});

test('Escape discards edits even if Save is clicked during the visible Sheet exit', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1100, height: 1100 });
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.clock.install({ time: new Date(0) });
  await page.clock.pauseAt(60_000);
  await page.goto('/experience.html');
  await page.locator('html').evaluate((html: HTMLElement) => {
    html.style.setProperty('--lab-motion-entrance-duration', '0ms');
    html.style.setProperty('--lab-motion-exit-duration', '1000ms');
    html.style.setProperty('--lab-motion-exit-easing', 'linear');
  });
  const trigger = page.getByRole('button', { name: 'Изменить настройки' });
  await trigger.click();
  const dialog = page.locator('dialog.lab-native-dialog');
  await page.clock.runFor(64);
  await expect(dialog).toBeVisible();
  await dialog.getByRole('button', { name: 'Изменить высоту панели' }).press('Home');
  await page.clock.runFor(320);
  await dialog
    .getByRole('textbox', { name: 'Название пространства' })
    .fill('Не сохранять после Escape');
  const save = dialog.locator('button[type="submit"]');
  const opened = await save.boundingBox();
  if (!opened) throw new Error('Save was not visible before dismissal');
  await page.keyboard.press('Escape');
  await page.clock.runFor(24);
  const leaving = await save.boundingBox();
  if (!leaving) throw new Error('Save was not visibly retained during exit');
  await expect(dialog).toBeVisible();
  expect(leaving.y).toBeGreaterThan(opened.y);
  const x = leaving.x + leaving.width / 2;
  const y = leaving.y + leaving.height / 2;
  expect(y).toBeLessThan(1100);
  await page.mouse.click(x, y);
  await page.clock.runFor(1100);
  await expect(dialog).toBeHidden();
  await page.reload();
  await expect(trigger).toBeEnabled();
  await expect(page.getByRole('heading', { name: 'Labpics', exact: true })).toBeVisible();
});

test('reduced motion сохраняет конечное положение и быстрый обратный ход', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/experience.html');
  const trigger = page.getByRole('button', { name: 'Изменить настройки' });
  await trigger.click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  await dialog.getByRole('button', { name: 'Изменить высоту панели' }).press('ArrowUp');
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await trigger.click();
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole('textbox', { name: 'Название пространства' })).toHaveValue(
    'Labpics',
  );
});

test('Snackbar отменяет последнее сохранение и сохраняет отмену после reload', async ({ page }) => {
  await page.goto('/experience.html');
  await page.getByRole('button', { name: 'Изменить настройки' }).click();
  const dialog = page.getByRole('dialog');
  await dialog.getByRole('textbox', { name: 'Название пространства' }).fill('Новая лаборатория');
  await dialog.getByRole('button', { name: 'Сохранить', exact: true }).click();
  await expect(dialog).toBeHidden();
  await expect(page.getByRole('heading', { name: 'Новая лаборатория' })).toBeVisible();
  await page.getByRole('button', { name: 'Отменить', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Labpics', exact: true })).toBeVisible();
  await expect(page.getByRole('status')).toHaveText('Изменения отменены');
  await expect(page.getByRole('button', { name: 'Изменить настройки' })).toBeFocused();
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Labpics', exact: true })).toBeVisible();
});

for (const width of [320, 390]) {
  test(`Settings keep readable labels and save at ${width}px with 200% text`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/experience.html');
    await page.evaluate(async () => {
      document.documentElement.style.fontSize = '32px';
      await document.fonts.ready;
    });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    const trigger = page.getByRole('button', { name: 'Изменить настройки' });
    await trigger.click();
    const dialog = page.getByRole('dialog', { name: 'Настройки пространства' });
    await dialog.getByRole('button', { name: 'Изменить высоту панели' }).press('Home');
    const name = dialog.getByRole('textbox', { name: 'Название пространства' });
    await name.scrollIntoViewIfNeeded();
    for (const label of ['Название пространства', 'Описание', 'Почта для уведомлений']) {
      const field = dialog.getByRole('textbox', { name: label, exact: true });
      await expect(field).toBeVisible();
      const caption = await field.evaluate((element) => {
        const node = (element as HTMLInputElement | HTMLTextAreaElement).labels?.[0];
        if (!node) return null;
        return {
          text: node.innerText,
          visible: node.checkVisibility({ opacityProperty: true, visibilityProperty: true }),
          clipped:
            node.scrollWidth > node.clientWidth + 1 ||
            (getComputedStyle(node).overflowY !== 'visible' &&
              node.scrollHeight > node.clientHeight + 1),
        };
      });
      expect(caption, label).toEqual({
        text: expect.stringContaining(label),
        visible: true,
        clipped: false,
      });
      await dialog.locator('label').filter({ hasText: label }).click();
      await expect(field).toBeFocused();
    }
    const heading = dialog.getByRole('heading');
    expect(
      await heading.evaluate((element) => element.scrollWidth <= element.clientWidth + 1),
    ).toBe(true);
    await name.fill('Новая лаборатория');
    const notifications = dialog.getByRole('switch', { name: 'Уведомления команды' });
    await notifications.focus();
    await notifications.press('Space');
    await expect(notifications).not.toBeChecked();
    await dialog.getByRole('button', { name: 'Сохранить', exact: true }).click();
    await expect(dialog).toBeHidden();
    await expect(trigger).toBeFocused();
    await page.reload();
    await expect(page.getByRole('heading', { name: 'Новая лаборатория' })).toBeVisible();
    await expect(page.getByText('Выключены', { exact: true })).toBeVisible();
  });
}

test('асинхронная запись сохраняет ширину, исключает повтор и удерживает панель до результата', async ({
  page,
}) => {
  await page.goto('/experience.html');
  await page.getByRole('button', { name: 'Изменить настройки' }).click();
  const dialog = page.getByRole('dialog');
  await dialog.getByRole('textbox', { name: 'Название пространства' }).fill('После записи');
  const save = dialog.getByRole('button', { name: 'Сохранить', exact: true });
  const before = await save.boundingBox();
  await page.evaluate(() => {
    const completion = Object.getOwnPropertyDescriptor(IDBTransaction.prototype, 'oncomplete');
    if (!completion?.set) throw new Error('Missing IndexedDB completion event');
    Object.defineProperty(IDBTransaction.prototype, 'oncomplete', {
      ...completion,
      set(callback: ((event: Event) => void) | null) {
        if (this.mode !== 'readwrite') return completion.set?.call(this, callback);
        completion.set?.call(this, (event: Event) => {
          Reflect.set(window, 'releaseWorkspaceCommit', () => {
            Object.defineProperty(IDBTransaction.prototype, 'oncomplete', completion);
            callback?.call(this, event);
          });
        });
      },
    });
  });
  await save.click();
  await expect(save).toHaveAttribute('aria-busy', 'true');
  expect((await save.boundingBox())?.width).toBeCloseTo(before?.width ?? 0, 1);
  await expect(dialog.getByRole('textbox', { name: 'Название пространства' })).toHaveAttribute(
    'readonly',
    '',
  );
  await page.keyboard.press('Escape');
  await expect(dialog).toBeVisible();
  await dialog.locator('form').evaluate((form: HTMLFormElement) => form.requestSubmit());
  await expect
    .poll(() => page.evaluate(() => typeof Reflect.get(window, 'releaseWorkspaceCommit')))
    .toBe('function');
  await page.evaluate(() => Reflect.get(window, 'releaseWorkspaceCommit')());
  await expect(dialog).toBeHidden();
  await expect(page.getByRole('heading', { name: 'После записи' })).toBeVisible();
  await page.getByRole('button', { name: 'Отменить', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Labpics', exact: true })).toBeVisible();
});

test('ошибка записи оставляет ввод и действие; повтор сохраняет все поля', async ({
  page,
  context,
}) => {
  await page.goto('/experience.html');
  await page.getByRole('button', { name: 'Изменить настройки' }).click();
  const dialog = page.getByRole('dialog');
  const name = dialog.getByRole('textbox', { name: 'Название пространства' });
  await name.fill('Сохранённая студия');
  await dialog
    .getByRole('textbox', { name: 'Описание', exact: true })
    .fill('Заметки о работе команды');
  await dialog.getByRole('textbox', { name: 'Почта для уведомлений' }).fill('team@example.com');
  await page.evaluate(() => {
    const put = IDBObjectStore.prototype.put;
    IDBObjectStore.prototype.put = () => {
      IDBObjectStore.prototype.put = put;
      throw new DOMException('Injected browser quota failure', 'QuotaExceededError');
    };
  });
  const save = dialog.getByRole('button', { name: 'Сохранить', exact: true });
  await save.click();
  await expect(dialog.getByRole('alert')).toHaveText(
    'Не удалось сохранить изменения. Попробуйте ещё раз.',
  );
  await expect(save).toBeFocused();
  await expect(save).toBeEnabled();
  await expect(name).toHaveValue('Сохранённая студия');
  const other = await context.newPage();
  await other.goto('/experience.html');
  await expect(other.getByRole('heading', { name: 'Labpics', exact: true })).toBeVisible();
  await other.close();
  await save.click();
  await expect(dialog).toBeHidden();
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Сохранённая студия' })).toBeVisible();
  await expect(page.getByText('Заметки о работе команды', { exact: true })).toBeVisible();
  await expect(page.getByText('team@example.com', { exact: true })).toBeVisible();
});

test('Closing after a save error cannot activate the outgoing form', async ({ page }) => {
  await page.clock.install();
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/experience.html');
  const trigger = page.getByRole('button', { name: 'Изменить настройки', exact: true });
  const panel = page.getByRole('dialog', { name: 'Настройки пространства' });
  const name = panel.getByRole('textbox', { name: 'Название пространства' });
  const save = panel.getByRole('button', { name: 'Сохранить', exact: true });
  await trigger.click();
  await name.fill('Не сохранять после отмены');
  await page.evaluate(() => {
    const put = IDBObjectStore.prototype.put;
    IDBObjectStore.prototype.put = () => {
      IDBObjectStore.prototype.put = put;
      throw new DOMException('Injected browser quota failure', 'QuotaExceededError');
    };
  });
  await save.click();
  await expect(panel.getByRole('alert')).toHaveText(
    'Не удалось сохранить изменения. Попробуйте ещё раз.',
  );
  await expect(save).toBeFocused();

  // Exercise the exit while it still paints, not after a slow input round trip.
  await page.clock.pauseAt((await page.evaluate(() => Date.now())) + 500);
  try {
    await page.keyboard.press('Escape');
    await expect(page.locator('dialog[open]')).toHaveCount(1);
    await page.keyboard.press('Enter');
  } finally {
    await page.clock.resume();
  }
  await expect(panel).toBeHidden();
  await expect(trigger).toBeFocused();
  await trigger.click();
  await expect(name).toHaveValue('Labpics');
  await expect(panel.getByRole('alert')).toHaveCount(0);

  await name.fill('Явно сохранённая студия');
  await save.click();
  await expect(panel).toBeHidden();
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Явно сохранённая студия' })).toBeVisible();
});

test('отмена не затирает более новое сохранение из другой вкладки', async ({ page, context }) => {
  await page.goto('/experience.html');
  await page.getByRole('button', { name: 'Изменить настройки' }).click();
  await page.getByRole('textbox', { name: 'Название пространства' }).fill('Первая запись');
  await page.getByRole('button', { name: 'Сохранить', exact: true }).click();
  await expect(page.getByRole('dialog')).toBeHidden();
  // Hold the actual action, which pauses its countdown, while the other tab writes.
  await page.getByRole('button', { name: 'Отменить', exact: true }).focus();
  const other = await context.newPage();
  await other.goto('/experience.html');
  await other.getByRole('button', { name: 'Изменить настройки' }).click();
  await other.getByRole('textbox', { name: 'Название пространства' }).fill('Вторая запись');
  await other.getByRole('button', { name: 'Сохранить', exact: true }).click();
  await expect(other.getByRole('dialog')).toBeHidden();
  await page.getByRole('button', { name: 'Отменить', exact: true }).click();
  await expect(page.getByRole('status')).toHaveText('Настройки уже изменились');
  await expect(page.getByRole('heading', { name: 'Вторая запись' })).toBeVisible();
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Вторая запись' })).toBeVisible();
  await other.close();
});

test('Independent edits survive and an unchanged form does not block Undo', async ({
  page,
  context,
}) => {
  const other = await context.newPage();
  for (const tab of [page, other]) {
    await tab.goto('/experience.html');
    await tab.getByRole('button', { name: 'Изменить настройки' }).click();
  }

  const description = 'Описание из первой вкладки';
  await page.getByRole('textbox', { name: 'Описание', exact: true }).fill(description);
  await page.getByRole('button', { name: 'Сохранить', exact: true }).click();
  await expect(page.getByRole('status')).toHaveText('Настройки сохранены');
  await other.getByRole('textbox', { name: 'Почта для уведомлений' }).fill('team@example.com');
  await other.getByRole('button', { name: 'Сохранить', exact: true }).click();
  await expect(other.getByRole('status')).toHaveText('Настройки сохранены');

  const undo = other.getByRole('button', { name: 'Отменить', exact: true });
  await expect(other.getByRole('dialog')).toBeHidden();
  await undo.focus();
  await expect(undo).toBeFocused();
  await page.reload();
  await expect(page.getByText(description, { exact: true })).toBeVisible();
  await expect(page.getByText('team@example.com', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Изменить настройки' }).click();
  await page.getByRole('button', { name: 'Сохранить', exact: true }).click();
  await expect(page.getByRole('status')).toHaveText('Изменений нет');

  await undo.click();
  await expect(other.getByRole('status')).toHaveText('Изменения отменены');
  await page.reload();
  await expect(page.getByText(description, { exact: true })).toBeVisible();
  await expect(page.getByText('hello@labpics.ru', { exact: true })).toBeVisible();
});

test('Concurrent notification and email edits cannot commit an invalid form', async ({
  page,
  context,
}) => {
  const edit = (tab: typeof page) => tab.getByRole('button', { name: 'Изменить настройки' });
  const save = (tab: typeof page) => tab.getByRole('button', { name: 'Сохранить', exact: true });
  const notifications = (tab: typeof page) =>
    tab.getByRole('switch', { name: 'Уведомления команды' });
  const email = (tab: typeof page) => tab.getByRole('textbox', { name: 'Почта для уведомлений' });

  await page.goto('/experience.html');
  await edit(page).click();
  await notifications(page).press('Space');
  await save(page).click();
  await expect(page.getByRole('status')).toHaveText('Настройки сохранены');
  const other = await context.newPage();
  await other.goto('/experience.html');
  await edit(other).click();
  await notifications(other).press('Space');

  await edit(page).click();
  await email(page).fill('');
  await save(page).click();
  await expect(page.getByText('Не указана', { exact: true })).toBeVisible();

  await save(other).click();
  await expect(other.getByRole('dialog')).toBeVisible();
  await expect(
    other.getByText(
      'Настройки изменились в другой вкладке. Проверьте поля. «Сохранить» применит этот вариант, «Отмена» оставит сохранённые настройки.',
    ),
  ).toBeVisible();
  await expect(email(other)).toHaveValue('');
  await expect(email(other)).toHaveAttribute('aria-invalid', 'true');
  await expect(notifications(other)).toBeChecked();
  await page.reload();
  await expect(page.getByText('Выключены', { exact: true })).toBeVisible();

  await email(other).fill('fresh@example.com');
  await save(other).click();
  await expect(other.getByRole('status')).toHaveText('Настройки сохранены');
  await page.reload();
  await expect(page.getByText('fresh@example.com', { exact: true })).toBeVisible();
  await expect(page.getByText('Включены', { exact: true })).toBeVisible();
});

test('Cancel keeps the committed value when two tabs edit the same field', async ({
  page,
  context,
}) => {
  const other = await context.newPage();
  for (const tab of [page, other]) {
    await tab.goto('/experience.html');
    await tab.getByRole('button', { name: 'Изменить настройки' }).click();
  }
  const field = (tab: typeof page) => tab.getByRole('textbox', { name: 'Название пространства' });
  const save = (tab: typeof page) => tab.getByRole('button', { name: 'Сохранить', exact: true });
  await field(page).fill('Сохранено в первой вкладке');
  await save(page).click();
  await expect(page.getByRole('status')).toHaveText('Настройки сохранены');

  await field(other).fill('Мои несохранённые правки');
  await save(other).click();
  await expect(other.getByRole('dialog')).toBeVisible();
  await expect(field(other)).toHaveValue('Мои несохранённые правки');
  await expect(other.getByText(/«Отмена» оставит сохранённые настройки/)).toBeVisible();
  await other.getByRole('button', { name: 'Отмена', exact: true }).click();
  await expect(other.getByRole('heading', { name: 'Сохранено в первой вкладке' })).toBeVisible();
  await other.reload();
  await expect(other.getByRole('heading', { name: 'Сохранено в первой вкладке' })).toBeVisible();
});

test('Reopening settings starts with the latest saved workspace', async ({ page, context }) => {
  const edit = (tab: typeof page) => tab.getByRole('button', { name: 'Изменить настройки' });
  const name = (tab: typeof page) => tab.getByRole('textbox', { name: 'Название пространства' });
  const save = (tab: typeof page) => tab.getByRole('button', { name: 'Сохранить', exact: true });

  await page.goto('/experience.html');
  await edit(page).click();
  await expect(name(page)).toHaveValue('Labpics');
  await page.getByRole('button', { name: 'Отмена', exact: true }).click();
  await expect(page.getByRole('dialog')).toBeHidden();
  await expect(edit(page)).toBeFocused();

  const other = await context.newPage();
  await other.goto('/experience.html');
  await edit(other).click();
  await name(other).fill('Сохранено в соседней вкладке');
  await save(other).click();
  await expect(other.getByRole('status')).toHaveText('Настройки сохранены');
  await other.close();

  await edit(page).click();
  await expect(name(page)).toHaveValue('Сохранено в соседней вкладке');
  await name(page).fill('Актуальные настройки пространства');
  await save(page).click();
  await expect(page.getByRole('dialog')).toBeHidden();
  await expect(page.getByRole('status')).toHaveText('Настройки сохранены');
  await page.reload();
  await expect(
    page.getByRole('heading', { name: 'Актуальные настройки пространства' }),
  ).toBeVisible();
});

test('недоступное хранилище допускает повтор чтения', async ({ page }) => {
  await page.addInitScript(() => {
    const open = IDBFactory.prototype.open;
    IDBFactory.prototype.open = () => {
      throw new DOMException('Storage unavailable', 'UnknownError');
    };
    Reflect.set(window, 'restoreWorkspaceStorage', () => {
      IDBFactory.prototype.open = open;
    });
  });
  await page.goto('/experience.html');
  await expect(page.getByRole('alert')).toHaveText('Не удалось прочитать настройки.');
  await expect(page.getByRole('button', { name: 'Изменить настройки' })).toHaveCount(0);
  await page.evaluate(() => Reflect.get(window, 'restoreWorkspaceStorage')());
  await page.getByRole('button', { name: 'Повторить', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Labpics', exact: true })).toBeVisible();
  const edit = page.getByRole('button', { name: 'Изменить настройки' });
  await expect(edit).toBeEnabled();

  await page.evaluate(() => {
    const open = IDBFactory.prototype.open;
    IDBFactory.prototype.open = function (name, version) {
      if (name !== 'labui.workspace') return open.call(this, name, version);
      IDBFactory.prototype.open = open;
      throw new DOMException('Storage unavailable', 'UnknownError');
    };
  });
  await edit.click();
  await expect(page.getByText('Не удалось открыть настройки. Попробуйте ещё раз.')).toBeVisible();
  await expect(page.getByRole('dialog')).toBeHidden();
  await edit.click();
  await expect(page.getByRole('textbox', { name: 'Название пространства' })).toHaveValue('Labpics');
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toBeHidden();
  await expect(edit).toBeFocused();
});
