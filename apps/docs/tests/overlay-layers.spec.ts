import { type Locator, type Page, expect, test } from '@playwright/test';

async function variance(page: Page, region: Locator, from = 0.35, to = 0.65) {
  const image = (await region.screenshot()).toString('base64');
  return page.evaluate(
    async ({ image, from, to }) => {
      const bitmap = new Image();
      bitmap.src = `data:image/png;base64,${image}`;
      await bitmap.decode();
      const canvas = document.createElement('canvas');
      canvas.width = bitmap.width;
      canvas.height = bitmap.height;
      const context = canvas.getContext('2d', { willReadFrequently: true });
      if (!context) throw new Error('Missing pixel reader');
      context.drawImage(bitmap, 0, 0);
      const pixels = context.getImageData(
        40,
        Math.floor(bitmap.height * from),
        bitmap.width - 80,
        Math.floor(bitmap.height * (to - from)),
      ).data;
      let sum = 0;
      let square = 0;
      const count = pixels.length / 4;
      for (let index = 0; index < pixels.length; index += 4) {
        const value = pixels[index] ?? 0;
        sum += value;
        square += value * value;
      }
      return square / count - (sum / count) ** 2;
    },
    { image, from, to },
  );
}

test.beforeEach(async ({ page }) => {
  await page.goto('/_fixtures/overlay-layers.html');
  await expect(page.locator('#ready')).toHaveText('ready');
});

test('ordinary authored layers apply blur and Screen grain in document and Shadow DOM', async ({
  page,
}) => {
  for (const [name, blur] of [
    ['base', '12px'],
    ['soft', '6px'],
    ['strong', '64px'],
    ['shadow-base', '12px'],
  ] as const) {
    const layer = page.getByTestId(name).locator('[data-overlay]');
    const style = await layer.evaluate((el) => ({
      blur: getComputedStyle(el).backdropFilter,
      noise: getComputedStyle(el, '::after').backgroundImage,
      blend: getComputedStyle(el, '::after').mixBlendMode,
    }));
    expect(style.blur).toBe(`blur(${blur})`);
    expect(style.noise).toContain('data:image/png');
    expect(style.blend).toBe('screen');
    await expect(layer.locator('.lab-veil__strip')).toHaveCount(0);
  }
});

test('ordinary layers blur actual pixels instead of only tinting them', async ({
  page,
  browserName,
}) => {
  test.skip(
    browserName !== 'chromium',
    'Firefox/WebKit snapshots omit backdrop effects; Material pixels verifies the real compositor against a plain CSS control.',
  );
  for (const name of ['soft', 'base', 'strong']) {
    const region = page.getByTestId(name);
    const layer = region.locator('[data-overlay]');
    const blurred = await variance(page, region);
    await layer.evaluate((el) => {
      (el as HTMLElement).style.backdropFilter = 'none';
    });
    const sharp = await variance(page, region);
    expect(sharp).toBeGreaterThan(50);
    expect(blurred, `${name} must remove high-frequency stripes, retaining its paint`).toBeLessThan(
      sharp * 0.3,
    );
  }
});

test('public Ghost is one progressive pass without a second host blur', async ({ page }) => {
  const layer = page.getByTestId('ghost').locator('[data-overlay]');
  await expect.poll(() => layer.locator('.lab-veil__strip').count()).toBeGreaterThan(0);
  await expect(layer.locator('.lab-veil__noise')).toHaveCount(1);
  expect(await layer.evaluate((el) => getComputedStyle(el).backdropFilter)).toBe('none');
});

test('public Ghost actual blur follows the chosen edge', async ({ page, browserName }) => {
  test.skip(
    browserName !== 'chromium',
    'Firefox/WebKit snapshots omit backdrop effects; Material pixels verifies the real compositor against a plain CSS control.',
  );
  const region = page.getByTestId('ghost');
  const layer = region.locator('[data-overlay]');
  await expect.poll(() => layer.locator('.lab-veil__strip').count()).toBeGreaterThan(0);
  const top = await variance(page, region, 0.1, 0.25);
  const bottom = await variance(page, region, 0.85, 0.95);
  expect(top).toBeLessThan(bottom * 0.5);
  await layer.evaluate((el) => el.setAttribute('data-veil', 'bottom'));
  await expect
    .poll(async () => await variance(page, region, 0.85, 0.95))
    .toBeLessThan(bottom * 0.5);
  expect(await variance(page, region, 0.1, 0.25)).toBeGreaterThan(top * 2);
});

test('recipe changes remove retained strips and preserve pointer access', async ({ page }) => {
  const layer = page.getByTestId('ghost').locator('[data-overlay]');
  await expect.poll(() => layer.locator('.lab-veil__strip').count()).toBeGreaterThan(0);
  await layer.evaluate((el) => el.setAttribute('data-overlay', 'base'));
  await expect(layer.locator('.lab-veil__strip')).toHaveCount(0);
  await expect(layer.locator('.lab-veil__noise')).toHaveCount(0);
  expect(await layer.evaluate((el) => getComputedStyle(el).backdropFilter)).toBe('blur(12px)');
  await layer.evaluate((el) => el.setAttribute('data-overlay', 'ghost'));
  await expect.poll(() => layer.locator('.lab-veil__strip').count()).toBeGreaterThan(0);
  await page.getByRole('button', { name: 'Underlying action' }).click();
  await expect(page.locator('#clicks')).toHaveText('1');
});

test('contrast preference releases optical layers and restores them when normal returns', async ({
  page,
}) => {
  const ghost = page.getByTestId('ghost').locator('[data-overlay]');
  await page.evaluate(() => {
    document.documentElement.dataset.contrast = 'more';
  });
  await expect(ghost.locator('.lab-veil__strip')).toHaveCount(0);
  const normal = page.getByTestId('base').locator('[data-overlay]');
  expect(await normal.evaluate((el) => getComputedStyle(el).backdropFilter)).toBe('none');
  expect(await normal.evaluate((el) => getComputedStyle(el, '::after').display)).toBe('none');
  expect(await ghost.evaluate((el) => getComputedStyle(el, '::after').backgroundColor)).toBe(
    'rgb(255, 255, 255)',
  );
  await page.evaluate(() => {
    document.documentElement.dataset.contrast = 'normal';
  });
  await expect.poll(() => ghost.locator('.lab-veil__strip').count()).toBeGreaterThan(0);
});

test('reduced transparency disables ordinary blur and the progressive engine', async ({
  page,
  browserName,
}) => {
  test.skip(browserName !== 'chromium', 'Chromium exposes reduced-transparency media emulation.');
  const session = await page.context().newCDPSession(page);
  await session.send('Emulation.setEmulatedMedia', {
    features: [{ name: 'prefers-reduced-transparency', value: 'reduce' }],
  });
  const ghost = page.getByTestId('ghost').locator('[data-overlay]');
  await expect(ghost.locator('.lab-veil__strip')).toHaveCount(0);
  expect(
    await page
      .getByTestId('base')
      .locator('[data-overlay]')
      .evaluate((el) => getComputedStyle(el).backdropFilter),
  ).toBe('none');
  expect(await ghost.evaluate((el) => getComputedStyle(el, '::after').backgroundColor)).toBe(
    'rgb(255, 255, 255)',
  );
  await session.detach();
});

test('live Lit and React Dialogs consume Base without changing native dismissal', async ({
  page,
}) => {
  await page.goto('/layers.html');
  for (const renderer of ['Lit', 'React']) {
    await page.getByRole('button', { name: `Открыть ${renderer} Dialog` }).click();
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    expect(
      await dialog
        .locator('[data-overlay="base"]')
        .evaluate((el) => getComputedStyle(el).backdropFilter),
    ).toBe('blur(12px)');
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
  }
});
