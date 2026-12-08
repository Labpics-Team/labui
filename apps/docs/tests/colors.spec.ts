import { expect, test } from '@playwright/test';

test('theme scopes paint and dispose inside a real SVG document', async ({ page }) => {
  await page.route('**/theme-scope.svg', (route) =>
    route.fulfill({
      contentType: 'image/svg+xml',
      body: '<svg xmlns="http://www.w3.org/2000/svg" width="200" height="60"><text x="8" y="24" style="fill:var(--lab-label-primary)">SVG scope</text></svg>',
    }),
  );
  await page.goto('/_fixtures/colors-scope.html');
  await page.waitForFunction(() => !!window.colorsProof);
  const result = await page.evaluate(async () => {
    const frame = document.createElement('iframe');
    const loaded = new Promise<void>((resolve) => {
      frame.onload = () => resolve();
    });
    frame.src = '/theme-scope.svg';
    document.body.append(frame);
    await loaded;
    const doc = frame.contentDocument;
    if (!doc?.defaultView) throw new Error('SVG document did not load');
    const view = doc.defaultView;
    const root = doc.documentElement as unknown as SVGSVGElement;
    const label = root.querySelector('text');
    if (!label) throw new Error('SVG text is missing');
    const scope = window.colorsProof.create(root);
    try {
      if (!scope.update({ theme: 'light' }).ok) throw new Error('SVG theme did not initialize');
      const read = () => view.getComputedStyle(label).fill;
      const light = read();
      scope.update({ theme: 'dark' });
      const dark = read();
      const namespace = root.querySelector('style')?.namespaceURI;
      scope.dispose();
      return { light, dark, namespace, styles: root.querySelectorAll('style').length };
    } finally {
      scope.dispose();
      frame.remove();
    }
  });
  expect(result).toEqual({
    light: 'rgb(16, 16, 18)',
    dark: 'rgb(246, 248, 250)',
    namespace: 'http://www.w3.org/2000/svg',
    styles: 0,
  });
});

test('authored first frame works without JavaScript', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, baseURL });
  try {
    const page = await context.newPage();
    await page.goto('/colors.html');
    await expect(page.locator('#theme-sample h2')).toHaveCSS('color', 'rgb(16, 16, 18)');
    await expect(page.locator('#theme-neighbor h2')).toHaveCSS('color', 'rgb(246, 248, 250)');
    await expect(page.locator('#sample-badge .badge')).toHaveCSS(
      'background-color',
      'rgba(0, 122, 255, 0.12)',
    );
    await expect(page.locator('#sample-badge .badge')).toHaveCSS('color', 'rgb(0, 21, 75)');
    await expect(page.locator('#sample-primary button')).toHaveCSS('color', 'rgb(255, 255, 255)');
    await expect(page.locator('#sample-primary button')).toHaveCSS(
      'background-color',
      'rgb(0, 122, 255)',
    );
    expect((await page.locator('#sample-primary button').boundingBox())?.height).toBe(48);
  } finally {
    await context.close();
  }
});

for (const width of [390, 1280]) {
  for (const scale of [16, 32]) {
    test(`SSR button geometry and nodes survive hydration at ${width}px/${scale}px`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 900 });
      let release: () => void = () => {};
      const hydration = new Promise<void>((resolve) => {
        release = resolve;
      });
      await page.route('**/assets/colors-*.js', async (route) => {
        await hydration;
        await route.continue();
      });
      await page.goto('/colors.html', { waitUntil: 'commit' });
      await expect(page.locator('#sample-primary button')).toBeVisible();
      await page.locator('html').evaluate((element, value) => {
        element.style.fontSize = `${value}px`;
      }, scale);
      // WebKit's fonts.ready also waits for document loading, which this test
      // deliberately pauses. Load the faces without releasing hydration.
      await page.evaluate(() => Promise.all([...document.fonts].map((face) => face.load())));
      const beforeNode = await page.locator('#sample-primary button').elementHandle();
      const read = () =>
        page.locator('.theme-grid section, lab-button').evaluateAll((elements) =>
          elements.map((element) => {
            const box = element.getBoundingClientRect();
            const button = element.shadowRoot?.querySelector('button');
            const style = getComputedStyle(button ?? element);
            return {
              width: box.width,
              height: box.height,
              color: style.color,
              background: style.backgroundColor,
              radius: style.borderRadius,
              font: style.fontFamily,
              size: style.fontSize,
            };
          }),
        );
      const before = await read();
      release();
      await expect(page.locator('#theme-sample')).toHaveAttribute('data-contrast', 'normal');
      await page.evaluate(async () => {
        await customElements.whenDefined('lab-button');
        const button = document.querySelector('#sample-primary') as HTMLElement & {
          updateComplete: Promise<unknown>;
        };
        await button.updateComplete;
      });
      expect(await read()).toEqual(before);
      expect(
        await page
          .locator('#sample-primary button')
          .evaluate((element, serverNode) => element === serverNode, beforeNode),
      ).toBe(true);
    });
  }
}

test('setTheme and raw attributes retain observations and reconcile through the same runtime', async ({
  page,
}) => {
  await page.goto('/_fixtures/colors-scope.html');
  await page.waitForFunction(() => !!window.colorsProof);
  expect(
    await page.evaluate(() =>
      window.colorsProof.update({ theme: 'light', contrast: 'more', backgrounds: [[0, 0, 0]] }),
    ),
  ).toBe(true);
  await page.evaluate(() => window.colorsProof.setTheme('dark'));
  await expect(page.locator('#scope')).toHaveAttribute('data-theme', 'dark');
  await expect(page.locator('#scope h2')).toHaveCSS('color', 'rgb(246, 248, 250)');
  await expect.poll(() => page.evaluate(() => window.colorsProof.scope.state?.theme)).toBe('dark');
  await page.evaluate(() => window.colorsProof.setTheme('light'));
  await expect.poll(() => page.evaluate(() => window.colorsProof.scope.state?.theme)).toBe('light');
  await expect(page.locator('#scope h2')).toHaveCSS('color', 'rgb(246, 248, 250)');
  expect(
    await page.evaluate(() => {
      window.colorsProof.setTheme('dark');
      return window.colorsProof.update({ backgrounds: [[255, 255, 255]] });
    }),
  ).toBe(true);
  await expect(page.locator('#scope')).toHaveAttribute('data-theme', 'dark');
  await expect(page.locator('#scope h2')).toHaveCSS('color', 'rgb(16, 16, 18)');
  expect(
    await page.evaluate(() =>
      window.colorsProof.update({
        contrast: 'normal',
        backgrounds: [
          [0, 0, 0],
          [255, 255, 255],
        ],
      }),
    ),
  ).toBe(true);
  const before = await page.locator('#scope').evaluate((element) => element.outerHTML);
  await page.locator('#scope').evaluate((element) => element.setAttribute('data-contrast', 'more'));
  await expect.poll(() => page.evaluate(() => window.colorsProof.errors.length)).toBe(1);
  expect(await page.locator('#scope').evaluate((element) => element.outerHTML)).toBe(before);
});

test('theme layout keeps content at 100% and 200% on narrow and wide screens', async ({ page }) => {
  await page.goto('/colors.html');
  for (const width of [390, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    for (const fontSize of ['16px', '32px']) {
      await page.locator('html').evaluate((element, value) => {
        element.style.fontSize = value;
      }, fontSize);
      const widths = await page.locator('.theme-grid').evaluate((element) => ({
        scroll: element.scrollWidth,
        width: element.clientWidth,
      }));
      expect(widths.scroll).toBeLessThanOrEqual(widths.width);
    }
  }
});

test('the scope restores attributes from immediately before its first successful write', async ({
  page,
}) => {
  await page.goto('/_fixtures/colors-scope.html');
  await page.waitForFunction(() => !!window.colorsProof);
  expect(await page.evaluate(() => window.colorsProof.update({ backgrounds: [] }))).toBe(false);
  await page.locator('#scope').evaluate((element) => {
    element.setAttribute('data-theme', 'dark');
    element.setAttribute('data-contrast', 'more');
    element.setAttribute('data-labui-color-scope', 'application-scope');
  });
  expect(
    await page.evaluate(() => window.colorsProof.update({ theme: 'light', contrast: 'normal' })),
  ).toBe(true);
  await page.evaluate(() => window.colorsProof.scope.dispose());
  await expect(page.locator('#scope')).toHaveAttribute('data-theme', 'dark');
  await expect(page.locator('#scope')).toHaveAttribute('data-contrast', 'more');
  await expect(page.locator('#scope')).toHaveAttribute(
    'data-labui-color-scope',
    'application-scope',
  );
});

test('cached page lifecycle preserves controls and the final departure releases the scope', async ({
  page,
}) => {
  await page.goto('/colors.html');
  await expect(page.locator('#theme-sample')).toHaveAttribute('data-contrast', 'normal');
  for (const theme of ['dark', 'light']) {
    await page.evaluate(() => {
      window.dispatchEvent(new PageTransitionEvent('pagehide', { persisted: true }));
      window.dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true }));
    });
    await page.locator('#theme-choice').selectOption(theme);
    await expect(page.locator('#theme-sample')).toHaveAttribute('data-theme', theme);
    await expect(page.locator('#theme-status')).toHaveText('Тема этой области готова.');
  }
  await page.evaluate(() => {
    window.dispatchEvent(new PageTransitionEvent('pagehide', { persisted: false }));
  });
  await expect(page.locator('#theme-sample')).not.toHaveAttribute('data-labui-color-scope');
});

test('scoped update, rejection, recovery and disposal preserve the actual DOM', async ({
  page,
}) => {
  await page.goto('/_fixtures/colors-scope.html');
  await page.waitForFunction(() => !!window.colorsProof);
  const neighbor = await page.locator('#neighbor').evaluate((element) => element.outerHTML);
  const original = await page.locator('#scope').getAttribute('style');
  expect(await page.evaluate(() => window.colorsProof.update({ theme: 'dark' }))).toBe(true);
  await expect(page.locator('#scope h2')).toHaveCSS('color', 'rgb(246, 248, 250)');
  await expect(page.locator('#shadow-host span')).toHaveCSS('color', 'rgb(246, 248, 250)');
  expect(await page.locator('#neighbor').evaluate((element) => element.outerHTML)).toBe(neighbor);
  expect(
    await page.evaluate(() => window.colorsProof.update({ theme: 'light', contrast: 'more' })),
  ).toBe(true);
  const before = await page.locator('#scope').evaluate((element) => element.outerHTML);
  expect(
    await page.evaluate(() =>
      window.colorsProof.update({
        backgrounds: [
          [0, 0, 0],
          [255, 255, 255],
        ],
      }),
    ),
  ).toBe(false);
  expect(await page.locator('#scope').evaluate((element) => element.outerHTML)).toBe(before);
  expect(await page.evaluate(() => window.colorsProof.errors.length)).toBe(1);
  expect(await page.evaluate(() => window.colorsProof.update({ backgrounds: [[0, 0, 0]] }))).toBe(
    true,
  );
  await expect(page.locator('#shadow-host span')).toHaveCSS('color', 'rgb(246, 248, 250)');
  await page.evaluate(() => {
    const element = document.querySelector<HTMLElement>('#scope');
    if (element) element.style.padding = '37px';
    window.colorsProof.scope.dispose();
    window.colorsProof.scope.dispose();
  });
  await expect(page.locator('#scope')).toHaveAttribute('data-theme', 'light');
  await expect(page.locator('#scope h2')).toHaveCSS('color', 'rgb(16, 16, 18)');
  await expect(page.locator('#scope')).toHaveCSS('padding', '37px');
  expect(
    await page.locator('#scope').evaluate((element) => element.getAttribute('style')),
  ).not.toBe(original);
  expect(
    await page.locator('#scope').evaluate((element) => element.getAttribute('style')),
  ).not.toContain('--lab-');
});

test('a Badge rebrand is atomic, scoped, and survives a theme change until reset', async ({
  page,
}) => {
  await page.goto('/colors.html');
  const scope = page.locator('#theme-sample');
  const badge = page.locator('#sample-badge .badge');
  const choice = page.locator('#badge-brand-choice');
  const neighbor = page.locator('#neighbor-badge .badge');
  await expect(scope).toHaveAttribute('data-contrast', 'normal');
  const readPaint = (element: HTMLElement) => {
    const paint = getComputedStyle(element);
    return [paint.backgroundColor, paint.color] as const;
  };
  const initial = await badge.evaluate(readPaint);
  const neighborBefore = await neighbor.evaluate(readPaint);
  const buttonBefore = await page.locator('#sample-primary button').evaluate(readPaint);

  await choice.selectOption('#a34600');
  await expect(badge).toHaveCSS('background-color', 'rgba(163, 70, 0, 0.12)');
  const terracotta = await badge.evaluate(readPaint);
  expect(terracotta[1]).not.toBe(initial[1]);
  expect(await page.locator('#sample-primary button').evaluate(readPaint)).toEqual(buttonBefore);
  await page.locator('#theme-choice').selectOption('dark');
  await expect(scope).toHaveAttribute('data-theme', 'dark');
  const dark = await badge.evaluate(readPaint);
  expect(dark[0]).toBe(terracotta[0]);
  expect(dark[1]).not.toBe(terracotta[1]);
  await page.locator('#contrast-choice').check();
  await expect(scope).toHaveAttribute('data-contrast', 'more');
  expect((await badge.evaluate(readPaint))[1]).not.toBe(dark[1]);

  const accepted = await badge.evaluate(readPaint);
  // Submit an unsupported input through the real page, then use its reset control.
  await choice.evaluate((element: HTMLSelectElement) => {
    element.add(new Option('not an RGB color', 'invalid', true, true));
    element.dispatchEvent(new Event('change', { bubbles: true }));
  });
  expect(await badge.evaluate(readPaint)).toEqual(accepted);
  expect(await scope.getAttribute('data-contrast')).toBe('more');
  await expect(choice).toHaveValue('#a34600');
  await expect(page.locator('#theme-status')).toHaveText(
    'Тему не удалось изменить. Сохранена предыдущая палитра.',
  );
  await choice.selectOption('');
  await expect(badge).toHaveCSS('background-color', 'rgba(64, 156, 255, 0.12)');
  expect(await neighbor.evaluate(readPaint)).toEqual(neighborBefore);
});

test('the documented theme controls update a real LabUI button and keep the neighbor', async ({
  page,
}) => {
  await page.goto('/colors.html');
  await expect(page.locator('#theme-sample')).toHaveAttribute('data-contrast', 'normal');
  const neighbor = await page
    .locator('#theme-neighbor')
    .evaluate((element) => getComputedStyle(element).backgroundColor);
  await expect(page.locator('#sample-primary button')).toHaveCSS('color', 'rgb(255, 255, 255)');
  await page.locator('#theme-choice').selectOption('dark');
  await expect(page.locator('#theme-sample')).toHaveAttribute('data-theme', 'dark');
  await expect(page.locator('#sample-primary button')).toHaveCSS('color', 'rgb(255, 255, 255)');
  await page.locator('#contrast-choice').check();
  await expect(page.locator('#theme-sample')).toHaveAttribute('data-contrast', 'more');
  expect(
    await page
      .locator('#theme-neighbor')
      .evaluate((element) => getComputedStyle(element).backgroundColor),
  ).toBe(neighbor);
});
