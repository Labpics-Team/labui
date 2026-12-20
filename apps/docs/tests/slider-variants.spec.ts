import { type Locator, type Page, expect, test } from '@playwright/test';
import { contrastRatio, normalizeCssColor } from './support/color.js';

const item = (page: Page, renderer: string, name: string) =>
  page.getByTestId(renderer).getByTestId(name);
const thumb = (item: Locator) => item.locator('.lab-slider-thumb').first();
async function point(item: Locator, percent: number) {
  await item.locator('.lab-slider-track').scrollIntoViewIfNeeded();
  const box = await item.locator('.lab-slider-track').boundingBox();
  if (!box) throw new Error('No slider track');
  const angle = percent * 2 * Math.PI - Math.PI / 2;
  return {
    x: box.x + box.width / 2 + Math.cos(angle) * (box.width / 2 - 2),
    y: box.y + box.height / 2 + Math.sin(angle) * (box.height / 2 - 2),
  };
}
test.beforeEach(async ({ page }) => {
  await page.goto('/_fixtures/slider-variants.html');
});

for (const renderer of ['lit', 'react']) {
  test(`${renderer}: Large keeps a readable external label at both ends in both themes`, async ({
    page,
  }) => {
    const large = item(page, renderer, 'large');
    const label = large.locator('.lab-slider-label');
    for (const theme of ['light', 'dark']) {
      await page.evaluate((value) => {
        document.documentElement.dataset.theme = value;
      }, theme);
      for (const key of ['Home', 'End']) {
        await thumb(large).press(key);
        await expect(label).toBeVisible();
        await expect(label).toHaveCSS('clip-path', 'none');
        const labelBox = await label.boundingBox();
        const trackBox = await large.locator('.lab-slider-track').boundingBox();
        if (!labelBox || !trackBox) throw new Error('Missing visible slider label or track');
        expect(labelBox.width).toBeGreaterThan(40);
        expect(labelBox.height).toBeGreaterThanOrEqual(12);
        expect(labelBox.y + labelBox.height).toBeLessThanOrEqual(trackBox.y);
        const foreground = await normalizeCssColor(
          page,
          await label.evaluate((node) => getComputedStyle(node).color),
        );
        const background = await normalizeCssColor(
          page,
          await page.locator('body').evaluate((node) => getComputedStyle(node).backgroundColor),
        );
        if (!foreground || !background) throw new Error('Invalid rendered label colors');
        expect(foreground.a).toBe(1);
        expect(background.a).toBe(1);
        expect(contrastRatio(foreground, background)).toBeGreaterThanOrEqual(4.5);
      }
    }
  });

  test(`${renderer}: author Circular and Large geometry`, async ({ page }) => {
    const circle = item(page, renderer, 'circular');
    await expect(thumb(circle)).toHaveAttribute('aria-valuenow', '25');
    const track = await circle.locator('.lab-slider-track').boundingBox();
    const handle = await thumb(circle).boundingBox();
    expect(track?.width).toBe(96);
    expect(track?.height).toBe(96);
    expect(handle?.width).toBe(12);
    expect(handle?.height).toBe(12);
    expect((handle?.x ?? 0) - (track?.x ?? 0)).toBeCloseTo(88, 0);
    expect((handle?.y ?? 0) - (track?.y ?? 0)).toBeCloseTo(42, 0);
    const large = item(page, renderer, 'large');
    const style = await large.locator('.lab-slider-track').evaluate((el) => ({
      height: el.getBoundingClientRect().height,
      radius: getComputedStyle(el).borderRadius,
    }));
    expect(style).toEqual({ height: 56, radius: '16px' });
    const indicator = await thumb(large).boundingBox();
    expect(indicator?.width).toBe(3);
    expect(indicator?.height).toBe(16);
    await expect(thumb(large)).toHaveAccessibleName('Brightness');
    await expect(large.locator('.lab-slider-track-label')).toHaveCount(2);
  });

  test(`${renderer}: circular pointer follows the ring and clamps the seam`, async ({ page }) => {
    const circle = item(page, renderer, 'circular');
    const left = await point(circle, 0.75);
    await page.mouse.click(left.x, left.y);
    await expect(thumb(circle)).toHaveAttribute('aria-valuenow', '75');
    await thumb(circle).press('End');
    await expect(thumb(circle)).toHaveAttribute('aria-valuenow', '100');
    const top = await point(circle, 1);
    await page.mouse.move(top.x, top.y);
    await page.mouse.down();
    const after = await point(circle, 0.02);
    await page.mouse.move(after.x, after.y, { steps: 3 });
    await expect(thumb(circle)).toHaveAttribute('aria-valuenow', '100');
    const back = await point(circle, 0.98);
    await page.mouse.move(back.x, back.y, { steps: 4 });
    await page.mouse.up();
    await expect(thumb(circle)).toHaveAttribute('aria-valuenow', '96');
    const box = await circle.locator('.lab-slider-track').boundingBox();
    if (!box) throw new Error('No circle');
    await page.mouse.click(box.x + 48, box.y + 48);
    await expect(thumb(circle)).toHaveAttribute('aria-valuenow', '96');
  });

  test(`${renderer}: controlled circular changes preserve acceptance and disabled/read-only`, async ({
    page,
  }) => {
    const root = page.getByTestId(renderer);
    const control = item(page, renderer, 'controlled');
    const bottom = await point(control, 0.5);
    await page.mouse.click(bottom.x, bottom.y);
    await expect(root.getByTestId('request')).toHaveText('[50]');
    await expect(thumb(control)).toHaveAttribute('aria-valuenow', '25');
    await root.getByRole('button', { name: 'Accept requests' }).click();
    await thumb(control).press('ArrowRight');
    await expect(thumb(control)).toHaveAttribute('aria-valuenow', '26');
    await root.getByRole('button', { name: 'Read-only control' }).click();
    await thumb(control).press('End');
    await expect(thumb(control)).toHaveAttribute('aria-valuenow', '26');
    await root.getByRole('button', { name: 'Disable control' }).click();
    await expect(thumb(control)).toHaveAttribute('aria-disabled', 'true');
    const left = await point(control, 0.75);
    await page.mouse.click(left.x, left.y);
    await expect(thumb(control)).toHaveAttribute('aria-valuenow', '26');
  });

  test(`${renderer}: multiple circular thumbs keep ordered bounds`, async ({ page }) => {
    const range = item(page, renderer, 'range');
    const thumbs = range.locator('.lab-slider-thumb');
    await thumbs.first().press('End');
    await expect(thumbs.first()).toHaveAttribute('aria-valuenow', '80');
    await expect(thumbs.last()).toHaveAttribute('aria-valuemin', '80');
    await thumbs.last().press('Home');
    await expect(thumbs.last()).toHaveAttribute('aria-valuenow', '80');
    await thumbs.first().press('Home');
    await expect(thumbs.first()).toHaveAttribute('aria-valuenow', '0');
  });

  test(`${renderer}: Large uses painted coordinates in horizontal, vertical and RTL`, async ({
    page,
  }) => {
    const large = item(page, renderer, 'large');
    const box = await large.locator('.lab-slider-track').boundingBox();
    if (!box) throw new Error('No Large track');
    await page.mouse.click(box.x + box.width / 2 - 13.5, box.y + box.height / 2);
    await expect(thumb(large)).toHaveAttribute('aria-valuenow', '50');
    const vertical = item(page, renderer, 'vertical');
    await thumb(vertical).press('ArrowUp');
    await expect(thumb(vertical)).toHaveAttribute('aria-valuenow', '41');
    const rtl = item(page, renderer, 'rtl');
    await thumb(rtl).press('ArrowLeft');
    await expect(thumb(rtl)).toHaveAttribute('aria-valuenow', '26');
    const rtlBox = await rtl.locator('.lab-slider-track').boundingBox();
    if (!rtlBox) throw new Error('No RTL track');
    await page.mouse.click(rtlBox.x + 3, rtlBox.y + 28);
    await expect(thumb(rtl)).toHaveAttribute('aria-valuenow', '100');
  });

  test(`${renderer}: applies the form once after a pointer gesture`, async ({ page }) => {
    const form = page.getByTestId(renderer).locator('form');
    const requests: Record<string, string>[] = [];
    await page.route('**/apply-slider', async (route) => {
      expect(route.request().method()).toBe('POST');
      requests.push(Object.fromEntries(new URLSearchParams(route.request().postData() ?? '')));
      await route.fulfill({ status: 204 });
    });
    await form.evaluate((node: HTMLFormElement) => {
      const target = document.createElement('iframe');
      target.hidden = true;
      target.name = 'slider-results';
      document.body.append(target);
      node.target = target.name;
      node.method = 'post';
      node.action = '/apply-slider';
      node.dataset.submitCount = '0';
      node.addEventListener('submit', () => {
        node.dataset.submitCount = String(Number(node.dataset.submitCount) + 1);
      });
    });

    const level = item(page, renderer, 'form-large');
    const handle = thumb(level);
    await expect(handle).toHaveAttribute('aria-valuenow', '50');
    await handle.scrollIntoViewIfNeeded();
    const track = await level.locator('.lab-slider-track').boundingBox();
    if (!track) throw new Error('Missing Level track');
    const y = track.y + track.height / 2;
    await page.mouse.move(track.x + track.width * 0.6, y);
    await page.mouse.down();
    await page.mouse.move(track.x + track.width * 0.72, y);
    await expect
      .poll(async () => Number(await handle.getAttribute('aria-valuenow')))
      .toBeGreaterThan(65);
    await page.mouse.move(track.x + track.width * 0.85, y);
    await expect
      .poll(async () => Number(await handle.getAttribute('aria-valuenow')))
      .toBeGreaterThan(80);
    await expect(form).toHaveAttribute('data-submit-count', '0');
    const released = await handle.getAttribute('aria-valuenow');
    await page.mouse.up();
    await expect.poll(() => requests).toEqual([{ level: released, angle: '25' }]);
    await expect(form).toHaveAttribute('data-submit-count', '1');

    await handle.press('Home');
    await expect
      .poll(() => requests)
      .toEqual([
        { level: released, angle: '25' },
        { level: '0', angle: '25' },
      ]);
    await expect(form).toHaveAttribute('data-submit-count', '2');
  });

  test(`${renderer}: Linear preserves a grab when its track widens`, async ({ page }) => {
    const sent: string[] = [];
    await page.route('**/save-fade', async (route) => {
      expect(route.request().method()).toBe('POST');
      sent.push(new URLSearchParams(route.request().postData() ?? '').get('fade') ?? '');
      await route.fulfill({ status: 204 });
    });
    await page.goto('/_fixtures/slider-variants.html?precise-fade');
    const fade = item(page, renderer, 'form-linear');
    const track = fade.locator('.lab-slider-track');
    const handle = thumb(fade);
    await expect(track).toHaveCSS('width', '112px');
    await expect(handle).toHaveAttribute('aria-valuenow', '5');
    await handle.scrollIntoViewIfNeeded();
    const box = await handle.boundingBox();
    if (!box) throw new Error('Missing Linear slider thumb');
    const x = box.x + box.width * 0.75;
    const y = box.y + box.height / 2;
    await page.mouse.move(x, y);
    await page.mouse.down();
    try {
      await expect(handle).toHaveAttribute('aria-valuenow', '5');
      await page.mouse.move(x + 10, y);
      await expect(handle).toHaveAttribute('aria-valuenow', '15');
      await fade.evaluate((node) => {
        node.style.width = '212px';
        node.style.marginInlineStart = '15px';
      });
      await expect(track).toHaveCSS('width', '212px');
      await expect(handle).toHaveAttribute('aria-valuenow', '15');
      await page.mouse.move(x + 30, y);
      await expect(handle).toHaveAttribute('aria-valuenow', '25');
    } finally {
      await page.mouse.up();
    }
    expect(sent).toEqual([]);
    await page.getByTestId(renderer).getByRole('button', { name: 'Save fade' }).click();
    await expect.poll(() => sent).toEqual(['25']);

    const mark = await fade.locator('.lab-slider-marker[data-value="10"]').boundingBox();
    if (!mark) throw new Error('Missing Linear value marker');
    await page.mouse.click(mark.x + mark.width / 2, mark.y + mark.height / 2);
    await expect(handle).toHaveAttribute('aria-valuenow', '10');
    await page.getByTestId(renderer).getByRole('button', { name: 'Save fade' }).click();
    await expect.poll(() => sent).toEqual(['25', '10']);
  });

  test(`${renderer}: both authored forms retain native reset and disabled fieldset`, async ({
    page,
  }) => {
    const root = page.getByTestId(renderer);
    const form = root.locator('form');
    const circle = item(page, renderer, 'form-circle');
    const large = item(page, renderer, 'form-large');
    await thumb(circle).press('End');
    await thumb(large).press('End');
    await expect
      .poll(() => form.evaluate((el) => Object.fromEntries(new FormData(el as HTMLFormElement))))
      .toEqual({ angle: '100', level: '100' });
    await form.getByRole('button', { name: 'Reset fields' }).click();
    await expect(thumb(circle)).toHaveAttribute('aria-valuenow', '25');
    await expect(thumb(large)).toHaveAttribute('aria-valuenow', '50');
    await form.locator('fieldset').evaluate((el) => {
      (el as HTMLFieldSetElement).disabled = true;
    });
    await expect(thumb(circle)).toHaveAttribute('aria-disabled', 'true');
    await expect(thumb(large)).toHaveAttribute('aria-disabled', 'true');
    await expect
      .poll(() => form.evaluate((el) => [...new FormData(el as HTMLFormElement)]))
      .toEqual([]);
  });
}
