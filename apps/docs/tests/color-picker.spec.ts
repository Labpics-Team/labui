import AxeBuilder from '@axe-core/playwright';
import { colorEditorText, defaultColorState } from '@labpics/ui-core/color-picker/contract';
import { expect, test } from '@playwright/test';
for (const renderer of ['lit', 'react'])
  test.describe(`${renderer} color picker`, () => {
    test.beforeEach(async ({ page }) => {
      await page.goto('/_fixtures/color-picker.html');
    });
    test('controlled refusal, accepted opacity and native form data stay in sync', async ({
      page,
    }) => {
      const form = page.getByTestId(`${renderer}-color`);
      const alpha = form.getByRole('slider', { name: 'Opacity', exact: true });
      const previous = await form.evaluate((node) =>
        new FormData(node as HTMLFormElement).get('color'),
      );
      await alpha.focus();
      await alpha.press('ArrowLeft');
      await expect(form.locator('[data-request]')).not.toBeEmpty();
      await expect(alpha).toHaveValue('100');
      expect(
        await form.evaluate((node) => new FormData(node as HTMLFormElement).get('color')),
      ).toBe(previous);
      await form.getByRole('checkbox', { name: 'Accept changes' }).check();
      await alpha.press('ArrowLeft');
      await expect(alpha).toHaveValue('99');
      expect(
        await form.evaluate((node) => new FormData(node as HTMLFormElement).get('color')),
      ).not.toBe(previous);
    });
    test('narrow editors keep each channel readable and editable', async ({ page }) => {
      await page.setViewportSize({ width: 320, height: 844 });
      const form = page.getByTestId(`${renderer}-color`);
      const panel = form.getByRole('group', { name: 'Brand color', exact: true });
      const channels = panel.getByRole('spinbutton', { name: /^(Hue|Saturation|Brightness)$/ });
      await expect(channels).toHaveCount(3);
      await page.evaluate(() => document.fonts.ready);
      const overflow = await panel.evaluate((el) => {
        const { left, right } = el.getBoundingClientRect();
        return Math.max(-left, right - window.innerWidth, el.scrollWidth - el.clientWidth);
      });
      expect(overflow, 'The editor and its controls fit the viewport').toBeLessThanOrEqual(1);
      const clipped = await channels.evaluateAll((inputs) =>
        inputs.flatMap((input) => {
          const label = input.closest('label');
          if (!label || !label.textContent) return ['Missing channel label'];
          return [input, label].some(
            (el) => el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1,
          )
            ? [label.textContent.trim()]
            : [];
        }),
      );
      expect(clipped, 'Clipped channel names or values').toEqual([]);
      await form.getByRole('checkbox', { name: 'Accept changes' }).check();
      const hue = panel.getByRole('spinbutton', { name: 'Hue', exact: true });
      await hue.fill('120');
      await hue.blur();
      await expect(panel.getByRole('slider', { name: 'Hue', exact: true })).toHaveValue('120');
    });
    test('fifteen views edit actual channels and preserve colors during model switching', async ({
      page,
    }) => {
      const form = page.getByTestId(`${renderer}-wide`);
      const initial = await form.evaluate((node) =>
        new FormData(node as HTMLFormElement).get('color'),
      );
      for (const view of ['Grid', 'Spectrum', 'Sliders']) {
        await form.getByRole('radio', { name: view, exact: true }).check();
        for (const model of ['hsb', 'hsl', 'lch', 'rgb', 'hex']) {
          await form.getByRole('combobox', { name: 'Color model' }).selectOption(model);
          expect(
            await form.evaluate((node) => new FormData(node as HTMLFormElement).get('color')),
          ).toBe(initial);
        }
      }
      await form.getByRole('combobox', { name: 'Color model' }).selectOption('lch');
      const chroma = form.getByRole('slider', { name: 'Chroma', exact: true });
      const before = Number(await chroma.inputValue());
      await chroma.press('ArrowLeft');
      expect(Number(await chroma.inputValue())).toBeLessThan(before);
    });
    test('spectrum keyboard, palette, canceled reset and disabled fieldset use the real path', async ({
      page,
    }) => {
      const form = page.getByTestId(`${renderer}-local`);
      const area = form.locator('.lab-color-area .lab-color-thumb');
      const initial = await form.evaluate((node) =>
        new FormData(node as HTMLFormElement).get('color'),
      );
      await area.focus();
      await area.press('ArrowLeft');
      await expect
        .poll(() => form.evaluate((node) => new FormData(node as HTMLFormElement).get('color')))
        .not.toBe(initial);
      await form.getByRole('radio', { name: 'Grid', exact: true }).check();
      await form.getByRole('button', { name: '#ffffff', exact: true }).click();
      await expect(form.getByRole('button', { name: '#ffffff', exact: true })).toHaveAttribute(
        'aria-pressed',
        'true',
      );
      await form.evaluate((node) =>
        node.addEventListener('reset', (event) => event.preventDefault(), { once: true }),
      );
      await form.getByRole('button', { name: 'Reset form' }).click();
      await expect(form.getByRole('button', { name: '#ffffff', exact: true })).toHaveAttribute(
        'aria-pressed',
        'true',
      );
      await form.getByRole('button', { name: 'Reset form' }).click();
      await expect
        .poll(() => form.evaluate((node) => new FormData(node as HTMLFormElement).get('color')))
        .toBe(initial);
      const controlled = page.getByTestId(`${renderer}-color`);
      await controlled.getByRole('group', { name: 'Brand', exact: true }).evaluate((node) => {
        (node as HTMLFieldSetElement).disabled = true;
      });
      await expect(controlled.getByRole('slider', { name: 'Opacity', exact: true })).toBeDisabled();
      expect(
        await page
          .getByTestId(`${renderer}-readonly`)
          .evaluate((node) => (node as HTMLFormElement).checkValidity()),
      ).toBe(true);
    });
    test('offers exact CSS until an sRGB swatch is chosen', async ({ page }) => {
      await page.setViewportSize({ width: 390, height: 844 });
      const form = page.getByTestId(`${renderer}-color`);
      await form.getByRole('checkbox', { name: 'Accept changes' }).check();
      await form.getByRole('radio', { name: 'Grid', exact: true }).check();
      await form.getByRole('combobox', { name: 'Color model' }).selectOption('hex');
      const hex = form.getByRole('textbox', { name: 'HEX', exact: true });
      await hex.fill('color(display-p3 1 0.46 0)');
      await hex.press('Tab');
      const css = form.getByRole('textbox', { name: 'CSS', exact: true });
      await expect(css).toHaveValue('color(display-p3 1 0.46 0 / 1)');
      const accepted = () =>
        form.evaluate((node) => new FormData(node as HTMLFormElement).get('color'));
      expect(await accepted()).toBe('color(display-p3 1 0.46 0)');

      const swatch = form.getByRole('button', { name: '#ff6a00', exact: true });
      await expect(swatch).toHaveAttribute('aria-pressed', 'false');
      await swatch.press('Space');
      await expect(swatch).toHaveAttribute('aria-pressed', 'true');
      await expect(hex).toHaveValue('#ff6a00');
      expect(await accepted()).toBe('rgb(100% 41.568627% 0%)');
    });
    test('Save submits an accepted wide-gamut color and returns to invalid CSS', async ({
      page,
    }) => {
      const writes: string[][] = [];
      await page.route('**/save-color', async (route) => {
        const body = new URLSearchParams(route.request().postData() ?? '');
        await route.fulfill({ status: 204 });
        writes.push(body.getAll('color'));
      });
      const form = page.getByTestId(`${renderer}-wide`);
      await form.evaluate((node) => {
        const form = node as HTMLFormElement;
        form.action = '/save-color';
        form.method = 'post';
        const save = document.createElement('button');
        save.type = 'submit';
        save.textContent = 'Save color';
        form.prepend(save);
        form.addEventListener(
          'invalid',
          () => {
            form.dataset.invalid = 'true';
          },
          true,
        );
      });
      const save = form.getByRole('button', { name: 'Save color' });
      const text = form.getByRole('textbox', { name: 'LCH', exact: true });
      const preset = 'color(display-p3 1 0 0 / 0.5)';
      await save.click();
      await expect.poll(() => writes).toEqual([[preset]]);

      await text.fill('bad color');
      await text.press('Tab');
      await expect(form.getByRole('alert')).toContainText('Enter a valid color');
      await save.click();
      await expect(form).toHaveAttribute('data-invalid', 'true');
      await expect(text).toBeFocused();
      await expect(text).toHaveValue('bad color');
      await expect(text).toHaveAccessibleDescription('Enter a valid color.');
      expect(writes).toEqual([[preset]]);

      await text.fill('lch(60 75 90 / .25)');
      await save.click();
      await expect.poll(() => writes).toEqual([[preset], ['lch(60% 75 90 / 0.25)']]);
    });
    test('the first Save click sends the corrected color', async ({ page }) => {
      await page.setViewportSize({ width: 1100, height: 1200 });
      const writes: string[][] = [];
      await page.route('**/save-edited-color', async (route) => {
        expect(route.request().method()).toBe('POST');
        writes.push(new URLSearchParams(route.request().postData() ?? '').getAll('color'));
        await route.fulfill({ status: 204 });
      });
      const form = page.getByTestId(`${renderer}-color`);
      await form.getByRole('checkbox', { name: 'Accept changes' }).check();
      await form.getByRole('combobox', { name: 'Color model' }).selectOption('lch');
      const field = form.getByRole('textbox', { name: 'LCH', exact: true });
      const accepted = () =>
        form.evaluate((node) => new FormData(node as HTMLFormElement).get('color'));
      const original = 'color(display-p3 1 0 0 / 0.5)';
      const corrected = 'color(display-p3 0.45 0.45 0.45 / 0.35)';
      await field.fill(original);
      await field.press('Tab');
      await expect.poll(accepted).toBe(original);
      await field.fill('bad color');
      await field.press('Tab');
      await expect(form.getByRole('alert')).toHaveText('Enter a valid color.');
      await field.fill(corrected);
      expect(await accepted()).toBe(original);

      const save = form.getByRole('button', { name: 'Save color', exact: true });
      await save.scrollIntoViewIfNeeded();
      const bounds = await save.boundingBox();
      if (!bounds) throw new Error('Save color is outside the viewport');
      const point = { x: bounds.x + bounds.width / 2, y: bounds.y + bounds.height / 2 };
      await page.mouse.move(point.x, point.y);
      await page.mouse.down();
      try {
        await expect.poll(accepted).toBe(corrected);
        const stillUnderPointer = await save.evaluate(
          (node, { x, y }) => node.contains(document.elementFromPoint(x, y)),
          point,
        );
        expect(stillUnderPointer, 'Save stays under the pointer').toBe(true);
      } finally {
        await page.mouse.up();
      }
      await expect.poll(() => writes).toEqual([[corrected]]);
    });
    test('an empty required picker saves a manually entered default color', async ({ page }) => {
      await page.goto('/_fixtures/color-picker.html?empty-required');
      const writes: string[][] = [];
      await page.route('**/save-edited-color', async (route) => {
        expect(route.request().method()).toBe('POST');
        writes.push(new URLSearchParams(route.request().postData() ?? '').getAll('color'));
        await route.fulfill({ status: 204 });
      });
      const form = page.getByTestId(`${renderer}-local`);
      const save = form.getByRole('button', { name: 'Save color', exact: true });
      const accepted = () =>
        form.evaluate((node) => new FormData(node as HTMLFormElement).get('color'));
      await form.getByRole('combobox', { name: 'Color model' }).selectOption('hex');
      const field = form.getByRole('textbox', { name: 'HEX', exact: true });
      await field.press('Tab');
      expect(await accepted()).toBeNull();
      await save.click();
      await expect(field).toBeFocused();
      expect(writes).toHaveLength(0);

      await field.fill('bad color');
      await field.press('Tab');
      await expect(form.getByRole('alert')).toHaveText('Enter a valid color.');
      const fallbackHex = colorEditorText(defaultColorState, 'hex');
      await field.fill(fallbackHex);
      expect(await accepted()).toBeNull();
      await save.click();
      await expect
        .poll(accepted, { message: 'The explicitly entered color is accepted' })
        .not.toBeNull();
      await expect
        .poll(() => writes, { message: 'Save submits the manually entered color' })
        .toHaveLength(1);
      expect(writes[0]).toHaveLength(1);
      const canvasColor = await page.evaluate(
        ({ submitted, fallback }) => {
          const pixel = document.createElement('canvas').getContext('2d');
          if (!pixel) throw new Error('Canvas 2D is unavailable');
          pixel.fillStyle = fallback;
          const expected = pixel.fillStyle;
          pixel.fillStyle = 'transparent';
          pixel.fillStyle = submitted;
          return pixel.fillStyle === expected;
        },
        { submitted: writes[0]?.[0] ?? '', fallback: fallbackHex },
      );
      expect(canvasColor).toBe(true);
    });
    test('changing an empty picker model clears its invalid draft without accepting a color', async ({
      page,
    }) => {
      await page.goto('/_fixtures/color-picker.html?empty-required');
      const writes: string[][] = [];
      await page.route('**/save-edited-color', async (route) => {
        expect(route.request().method()).toBe('POST');
        writes.push(new URLSearchParams(route.request().postData() ?? '').getAll('color'));
        await route.fulfill({ status: 204 });
      });
      const form = page.getByTestId(`${renderer}-local`);
      const model = form.getByRole('combobox', { name: 'Color model' });
      await model.selectOption('hex');
      const hex = form.getByRole('textbox', { name: 'HEX', exact: true });
      await hex.fill('bad color');
      await hex.press('Tab');
      await expect(form.getByRole('alert')).toHaveText('Enter a valid color.');

      await model.selectOption('lch');
      const lch = form.getByRole('textbox', { name: 'LCH', exact: true });
      await expect(lch).toHaveValue('');
      await expect(form.getByRole('alert')).toHaveCount(0);
      expect(
        await form.evaluate((node) => new FormData(node as HTMLFormElement).get('color')),
      ).toBeNull();

      await form.getByRole('button', { name: 'Save color', exact: true }).click();
      await expect(lch).toBeFocused();
      expect(writes).toHaveLength(0);
    });
    test('text edits preserve opacity and unedited precision; invalid drafts remain correctable', async ({
      page,
    }) => {
      const form = page.getByTestId(`${renderer}-wide`);
      const input = form.getByRole('textbox', { name: 'LCH', exact: true });
      const initial = await form.evaluate((node) =>
        new FormData(node as HTMLFormElement).get('color'),
      );
      await input.focus();
      await input.blur();
      expect(
        await form.evaluate((node) => new FormData(node as HTMLFormElement).get('color')),
      ).toBe(initial);
      await input.fill('lch(70 80 40)');
      await input.blur();
      await expect(form.getByRole('slider', { name: 'Opacity', exact: true })).toHaveValue('50');
      await input.fill('bad color');
      await input.blur();
      await expect(input).toHaveValue('bad color');
      await expect(form.getByRole('alert')).toContainText('Enter a valid color');
      expect(await form.evaluate((node) => (node as HTMLFormElement).checkValidity())).toBe(false);
      await input.fill('lch(60 75 90 / .25)');
      await input.blur();
      await expect(form.getByRole('slider', { name: 'Opacity', exact: true })).toHaveValue('25');
      expect(await form.evaluate((node) => (node as HTMLFormElement).checkValidity())).toBe(true);
    });
    test('native reset discards drafts even when the accepted color is unchanged', async ({
      page,
    }) => {
      const form = page.getByTestId(`${renderer}-wide`);
      const css = form.getByRole('textbox', { name: 'LCH', exact: true });
      const initial = await css.inputValue();
      await css.fill('bad color');
      await css.blur();
      await expect(form.getByRole('alert')).toBeVisible();
      await form.evaluate((node) => (node as HTMLFormElement).reset());
      await expect(form.getByRole('alert')).toHaveCount(0);
      await expect(css).toHaveValue(initial);
      await css.fill('lch(20 30 40)');
      await form.evaluate((node) => (node as HTMLFormElement).reset());
      await expect(css).toHaveValue(initial);
      await expect(css).toBeFocused();
      await css.blur();
      await form.getByRole('combobox', { name: 'Color model' }).selectOption('rgb');
      const red = form.getByRole('spinbutton', { name: 'Red', exact: true });
      const initialRed = await red.inputValue();
      await red.fill('17');
      await form.evaluate((node) => (node as HTMLFormElement).reset());
      await expect(red).toHaveValue(initialRed);
      await expect(red).toBeFocused();
    });
    test('LCH graphs, wide gamut switches and authored geometry remain accessible', async ({
      page,
    }, testInfo) => {
      const form = page.getByTestId(`${renderer}-wide`);
      const area = form.locator('.lab-color-plane [role=slider]').first();
      const initial = await area.getAttribute('aria-valuenow');
      await area.press('ArrowRight');
      if (initial === null) throw new Error('The color slider has no accessible value');
      await expect(area).not.toHaveAttribute('aria-valuenow', initial);
      await form.getByText('Show P3', { exact: true }).click();
      await expect(form.getByRole('switch', { name: 'Show P3' })).toBeChecked();
      const panel = form.locator('[data-lab-color-picker]');
      const bounds = await panel.boundingBox();
      expect(bounds?.width).toBeCloseTo(390, 0);
      const report = await new AxeBuilder({ page })
        .include(`[data-testid="${renderer}-wide"]`)
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
        .analyze();
      expect(report.violations).toEqual([]);
      await panel.screenshot({ path: testInfo.outputPath('color-picker-lch.png') });
    });
  });
