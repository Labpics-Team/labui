import AxeBuilder from '@axe-core/playwright';
import { type Locator, expect, test } from '@playwright/test';

async function observeDateSubmissions(form: Locator): Promise<void> {
  await form.evaluate((element) => {
    const node = element as HTMLFormElement;
    const submissions: FormDataEntryValue[][] = [];
    node.dataset.submissions = '[]';
    node.addEventListener('keydown', (event) => {
      if (!event.ctrlKey || event.key !== 's') return;
      event.preventDefault();
      node.requestSubmit();
    });
    node.addEventListener('submit', (event) => {
      event.preventDefault();
      submissions.push(new FormData(node).getAll('date'));
      node.dataset.submissions = JSON.stringify(submissions);
    });
  });
}

for (const renderer of ['lit', 'react'] as const) {
  test.describe(`${renderer} date family`, () => {
    // West of UTC a local interpretation of midnight would name the previous day.
    test.use({ timezoneId: 'America/Bogota' });
    test.beforeEach(async ({ page }) => {
      await page.goto('/_fixtures/calendar.html');
      await expect(page.getByTestId(`${renderer}-calendar`).getByRole('grid')).toBeVisible();
      await page.evaluate(() => document.fonts.ready);
    });
    test('The calendar names the days it shows as keyboard focus moves between months', async ({
      page,
    }, testInfo) => {
      const root = page.getByTestId(`${renderer}-calendar`);
      const grid = root.getByRole('grid');
      await expect(grid.getByRole('gridcell')).toHaveCount(42);
      await expect(grid).toHaveAccessibleName('May, 2025');
      await expect(
        grid.getByRole('button', { name: 'Thursday, May 1, 2025', exact: true }),
      ).toHaveText('1');
      await expect(
        grid.getByRole('button', { name: 'Wednesday, May 14, 2025, Events: 2' }),
      ).toHaveText('14');
      const box = await root.locator('[data-lab-calendar]').boundingBox();
      expect(box?.width).toBeCloseTo(400, 0);
      expect(box?.height).toBeCloseTo(472, 0);
      await root
        .locator('[data-lab-calendar]')
        .screenshot({ path: testInfo.outputPath('calendar-medium.png') });
      await expect(root.locator('.lab-calendar-day[tabindex="0"]')).toHaveCount(1);
      const selected = root.locator('[role="gridcell"][aria-selected="true"]');
      await expect(selected).toHaveAttribute('data-value', '2025-05-15');
      await root.locator('.lab-calendar-day[data-value="2025-05-15"]').focus();
      await page.keyboard.press('ArrowRight');
      await expect(root.locator('.lab-calendar-day[data-value="2025-05-16"]')).toBeFocused();
      await page.keyboard.press('Enter');
      await expect(root.locator('[data-request]')).toHaveText('["2025-05-16"]');
      await expect(selected).toHaveAttribute('data-value', '2025-05-15');
      await root.getByRole('checkbox', { name: 'Accept changes' }).check();
      await root.locator('.lab-calendar-day[data-value="2025-05-17"]').click();
      await expect(selected).toHaveAttribute('data-value', '2025-05-17');
      await root.locator('.lab-calendar-day[data-value="2025-05-17"]').focus();
      await page.keyboard.press('PageDown');
      await expect(grid).toHaveAccessibleName('June, 2025');
      const focused = grid.getByRole('button', { name: 'Tuesday, June 17, 2025' });
      await expect(focused).toBeFocused();
      await expect(focused).toHaveAttribute('data-value', '2025-06-17');
      await expect(root.getByRole('button', { name: 'Next month' })).toBeDisabled();
    });
    test('ranges cannot cross an unavailable day and small geometry stays authored', async ({
      page,
    }) => {
      const root = page.getByTestId(`${renderer}-range`);
      const box = await root.locator('[data-lab-calendar]').boundingBox();
      expect(box?.width).toBeCloseTo(320, 0);
      expect(box?.height).toBeCloseTo(364, 0);
      await expect(root.locator('[role="gridcell"][aria-selected="true"]')).toHaveCount(0);
      await root.locator('.lab-calendar-day[data-value="2025-05-15"]').click();
      await root.locator('.lab-calendar-day[data-value="2025-05-17"]').click();
      await expect(root.locator('[data-request]')).toHaveText('["2025-05-15","2025-05-17"]');
      await expect(root.locator('[role="gridcell"][aria-selected="true"]')).toHaveCount(3);
      await root.locator('.lab-calendar-day[data-value="2025-05-19"]').click();
      await root.locator('.lab-calendar-day[data-value="2025-05-16"]').click();
      await expect(root.locator('[data-request]')).toHaveText('["2025-05-19"]');
      await expect(root.locator('.lab-calendar-sr').and(root.getByRole('status'))).toContainText(
        'Choose an available date',
      );
    });
    test('date editor validates real dates, top layer restores focus, form resets natively', async ({
      page,
    }) => {
      const form = page.getByTestId(`${renderer}-picker`);
      const input = form.getByRole('textbox', { name: 'Appointment date' });
      await expect(input).toHaveValue('2025-05-15');
      const trigger = form.getByRole('button', { name: 'Choose date', exact: true });
      await trigger.click();
      await expect(form.locator('dialog')).toHaveAttribute('open', '');
      await expect(form.locator('.lab-calendar-day[data-value="2025-05-15"]')).toBeFocused();
      await page.keyboard.press('Escape');
      await expect(form.locator('dialog')).not.toHaveAttribute('open', '');
      await expect(trigger).toBeFocused();
      await input.fill('2025-02-30');
      await input.press('Enter');
      await expect(form.getByRole('alert')).toContainText('Choose an available date');
      expect(await form.evaluate((node) => (node as HTMLFormElement).checkValidity())).toBe(false);
      await input.fill('2025-05-16');
      await input.press('Enter');
      expect(
        await form.evaluate((node) => new FormData(node as HTMLFormElement).getAll('date')),
      ).toEqual(['2025-05-16']);
      await form.evaluate((node) =>
        node.addEventListener('reset', (event) => event.preventDefault(), { once: true }),
      );
      await form.getByRole('button', { name: 'Reset form' }).click();
      await expect(input).toHaveValue('2025-05-16');
      await form.getByRole('button', { name: 'Reset form' }).click();
      await expect(input).toHaveValue('2025-05-15');
      await form.getByRole('button', { name: 'Clear dates' }).click();
      await expect(input).toHaveValue('');
      expect(
        await form.evaluate((node) => new FormData(node as HTMLFormElement).getAll('date')),
      ).toEqual([]);
      expect(await form.evaluate((node) => (node as HTMLFormElement).checkValidity())).toBe(false);
    });
    test('Keyboard selection keeps focus when leaving a newly unavailable month', async ({
      page,
    }) => {
      const form = page.getByTestId(`${renderer}-picker`);
      const field = form.getByRole('textbox', { name: 'Appointment date' });
      const calendar = form.locator('dialog');
      await observeDateSubmissions(form);
      await field.press('Alt+ArrowDown');
      await expect(calendar.locator('.lab-calendar-day[data-value="2025-05-15"]')).toBeFocused();
      await page.keyboard.press('PageDown');
      await expect(calendar.locator('.lab-calendar-day[data-value="2025-06-15"]')).toBeFocused();

      await form.evaluate((node) =>
        node.dispatchEvent(
          new CustomEvent('appointment-update', { detail: { max: '2025-05-16' } }),
        ),
      );
      await expect(form).toHaveAttribute('data-available-max', '2025-05-16');
      await expect(calendar.locator('.lab-calendar-day[data-value="2025-06-15"]')).toBeFocused();
      await page.keyboard.press('ArrowLeft');
      await expect(calendar.locator('.lab-calendar-day[data-value="2025-05-16"]')).toBeFocused();
      await page.keyboard.press('Enter');
      await expect(calendar).not.toHaveAttribute('open', '');
      await expect(field).toHaveValue('2025-05-16');
      await form.getByRole('button', { name: 'Save appointment' }).press('Enter');
      await expect(form).toHaveAttribute('data-submissions', '[["2025-05-16"]]');
    });
    if (renderer === 'react') {
      test('Availability does not revive an abandoned date focus', async ({ page }) => {
        const form = page.getByTestId('react-picker');
        const calendar = form.locator('dialog');
        const day = (date: string) => calendar.locator(`.lab-calendar-day[data-value="${date}"]`);
        const update = (detail: { max?: string; open?: boolean; unavailableDates?: string[] }) =>
          form.evaluate((node, data) => {
            node.dispatchEvent(new CustomEvent('appointment-update', { detail: data }));
          }, detail);
        await update({ open: true });
        await expect(day('2025-05-15')).toBeFocused();
        await page.keyboard.press('PageDown');
        await expect(day('2025-06-15')).toBeFocused();
        await update({ max: '2025-05-16', unavailableDates: ['2025-05-16'] });
        await expect(form).toHaveAttribute('data-available-max', '2025-05-16');
        await page.keyboard.press('ArrowLeft');
        const blocked = day('2025-05-16');
        await expect(blocked).toHaveAttribute('aria-disabled', 'true');

        await page.evaluate(() => {
          const notes = document.createElement('input');
          notes.setAttribute('aria-label', 'Appointment notes');
          document.body.prepend(notes);
        });
        const notes = page.getByRole('textbox', { name: 'Appointment notes', exact: true });
        await notes.click();
        await expect(notes).toBeFocused();
        await expect(calendar).toHaveAttribute('open', '');
        await notes.evaluate((node) => node.remove());
        expect(await page.evaluate(() => document.activeElement === document.body)).toBe(true);

        await update({ unavailableDates: [] });
        await expect(blocked).not.toHaveAttribute('aria-disabled', 'true');
        expect(await page.evaluate(() => document.activeElement === document.body)).toBe(true);
      });
    }
    test('A save shortcut validates and submits the date still being edited', async ({ page }) => {
      const form = page.getByTestId(`${renderer}-picker`);
      const input = form.getByRole('textbox', { name: 'Appointment date' });
      await observeDateSubmissions(form);
      await input.fill('2025-05-18');
      await input.press('Control+s');
      await expect(form).toHaveAttribute('data-submissions', '[]');
      await input.fill('2025-02-30');
      await input.press('Control+s');
      await expect(form).toHaveAttribute('data-submissions', '[]');
      await expect(input).toBeFocused();
      await input.fill('');
      await input.press('Control+s');
      await expect(form).toHaveAttribute('data-submissions', '[]');
      const updateAvailability = async (max: string) => {
        await form.evaluate((node, value) => {
          node.dispatchEvent(new CustomEvent('appointment-update', { detail: { max: value } }));
        }, max);
        await expect(form).toHaveAttribute('data-available-max', max);
      };

      await input.fill('2025-05-16');
      await updateAvailability('2025-05-15');
      await expect(input).toHaveValue('2025-05-16');
      await input.press('Control+s');
      await expect(form).toHaveAttribute('data-submissions', '[]');
      await input.press('Enter');
      await expect(form.getByRole('alert')).toContainText('Choose an available date');

      await updateAvailability('2025-06-21');
      await expect(form.getByRole('alert')).toBeEmpty();
      await expect(input).toHaveValue('2025-05-16');
      await input.press('Control+s');
      await expect(form).toHaveAttribute('data-submissions', '[["2025-05-16"]]');
      await expect(input).toBeFocused();
    });

    test('Keep a chosen optional date when it becomes unavailable', async ({ page }) => {
      await page.goto('/_fixtures/calendar.html?optional-picker');
      const form = page.getByTestId(`${renderer}-picker`);
      const input = form.getByRole('textbox', { name: 'Appointment date' });
      const save = form.getByRole('button', { name: 'Save appointment' });
      const clear = form.getByRole('button', { name: 'Clear dates' });
      await observeDateSubmissions(form);
      await input.press('Alt+ArrowDown');
      await expect(form.locator('.lab-calendar-day[data-value="2025-05-15"]')).toBeFocused();
      await page.keyboard.press('ArrowRight');
      await page.keyboard.press('Enter');
      await expect(input).toHaveValue('2025-05-16');

      const setMax = async (max: string) => {
        await form.evaluate((node, value) => {
          node.dispatchEvent(new CustomEvent('appointment-update', { detail: { max: value } }));
        }, max);
        await expect(form).toHaveAttribute('data-available-max', max);
      };

      await save.focus();
      await setMax('2025-05-15');
      await expect(save).toBeFocused();
      await expect(input).toHaveValue('2025-05-16');
      await expect(input).toHaveAttribute('aria-invalid', 'true');
      await expect(form.getByRole('alert')).toContainText('Choose an available date');
      await expect(clear).toBeEnabled();
      await save.press('Enter');
      await expect(form).toHaveAttribute('data-submissions', '[]');
      await expect(input).toBeFocused();

      await setMax('2025-06-20');
      await expect(input).toHaveValue('2025-05-16');
      await expect(form.getByRole('alert')).toBeEmpty();
      await save.press('Enter');
      await expect(form).toHaveAttribute('data-submissions', '[["2025-05-16"]]');

      await setMax('2025-05-15');
      await clear.click();
      await expect(input).toHaveValue('');
      await save.press('Enter');
      await expect(form).toHaveAttribute('data-submissions', '[["2025-05-16"],[]]');

      await setMax('2025-05-14');
      await form.getByRole('button', { name: 'Reset form' }).click();
      await expect(input).toHaveValue('2025-05-15');
      await expect(input).toHaveAttribute('aria-invalid', 'true');
      await save.press('Enter');
      await expect(form).toHaveAttribute('data-submissions', '[["2025-05-16"],[]]');
    });

    test('Save cannot submit the previous date while a typed proposal awaits acceptance', async ({
      page,
    }) => {
      await page.goto('/_fixtures/calendar.html?controlled-picker');
      const form = page.getByTestId(`${renderer}-picker`);
      const input = form.getByRole('textbox', { name: 'Appointment date' });
      const save = form.getByRole('button', { name: 'Save appointment' });
      await expect(input).toHaveValue('2025-05-15');
      await observeDateSubmissions(form);

      await input.fill('2025-05-16');
      await save.click();
      await expect(form).toHaveAttribute('data-submissions', '[]');
      await expect(input).toHaveValue('2025-05-16');
      expect(await form.evaluate((node) => (node as HTMLFormElement).checkValidity())).toBe(false);

      await input.press('Enter');
      await save.click();
      await expect(form).toHaveAttribute('data-submissions', '[]');
      await expect(input).toHaveValue('2025-05-16');

      await input.focus();
      await input.press('Tab');
      await expect(form.getByRole('button', { name: 'Choose date' })).toBeFocused();
      await expect(input).toHaveValue('2025-05-16');

      await form.getByRole('button', { name: 'Reset form' }).click();
      await expect(input).toHaveValue('2025-05-15');
      await save.click();
      await expect(form).toHaveAttribute('data-submissions', '[["2025-05-15"]]');

      await input.fill('2025-05-16');
      await form.evaluate((node) =>
        node.dispatchEvent(
          new CustomEvent('appointment-update', { detail: { value: ['2025-05-17'] } }),
        ),
      );
      await expect(input).toHaveValue('2025-05-17');
      await save.click();
      await expect(form).toHaveAttribute('data-submissions', '[["2025-05-15"],["2025-05-17"]]');
    });

    test('disabled fieldset controls the complete picker and form submission', async ({ page }) => {
      const form = page.getByTestId(`${renderer}-picker`);
      await form
        .locator('fieldset')
        .first()
        .evaluate((node) => {
          (node as HTMLFieldSetElement).disabled = true;
        });
      await expect(form.getByRole('textbox', { name: 'Appointment date' })).toBeDisabled();
      await expect(form.getByRole('button', { name: 'Choose date', exact: true })).toBeDisabled();
      expect(
        await form.evaluate((node) => new FormData(node as HTMLFormElement).getAll('date')),
      ).toEqual([]);
    });
    test('calendar and open picker expose accessible structure', async ({ page }) => {
      const form = page.getByTestId(`${renderer}-picker`);
      await form.getByRole('button', { name: 'Choose date', exact: true }).click();
      await expect(form.locator('dialog')).toHaveAttribute('open', '');
      const report = await new AxeBuilder({ page })
        .include(`[data-testid="${renderer}-calendar"]`)
        .include(`[data-testid="${renderer}-picker"]`)
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
        .analyze();
      expect(report.violations).toEqual([]);
    });
    test('read-only required empty calendar does not block native validation', async ({ page }) => {
      const form = page.getByTestId(`${renderer}-readonly`);
      expect(await form.evaluate((node) => (node as HTMLFormElement).checkValidity())).toBe(true);
      await form.locator('.lab-calendar-day[data-value="2025-05-15"]').click({ force: true });
      await expect(form.locator('[role="gridcell"][aria-selected="true"]')).toHaveCount(0);
      expect(
        await form.evaluate((node) =>
          new FormData(node as HTMLFormElement).getAll('readonly-date'),
        ),
      ).toEqual([]);
    });
  });
}
