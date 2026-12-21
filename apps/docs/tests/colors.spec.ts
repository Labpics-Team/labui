import { expect, test } from '@playwright/test';
import { assertLabelContrast } from './support/axe.js';
import { normalizeCssColor } from './support/color.js';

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
    await expect(page.locator('#sample-badge .badge')).toHaveCSS(
      'background-color',
      'rgba(0, 122, 255, 0.12)',
    );
    await expect(page.locator('#theme-neighbor h2')).toHaveCSS('color', 'rgb(246, 248, 250)');
    const save = page.locator('#sample-primary button');
    await expect(save).toHaveCSS('color', 'rgb(255, 255, 255)');
    await assertLabelContrast(save);
    const background = await normalizeCssColor(
      page,
      await save.evaluate((button) => getComputedStyle(button).backgroundColor),
    );
    if (!background) throw new Error('The authored button fill did not paint');
    expect(background.b).toBeGreaterThan(background.g);
    expect(background.g).toBeGreaterThan(background.r);
    expect((await save.boundingBox())?.height).toBe(48);
  } finally {
    await context.close();
  }
});

test('a live pigment follows the scope across themes and resets to the authored palette', async ({
  page,
}) => {
  await page.goto('/_fixtures/colors-scope.html');
  await page.waitForFunction(() => !!window.colorsProof);
  await page.evaluate(() => {
    for (const id of ['scope', 'neighbor']) {
      const badge = document.createElement('lab-badge');
      badge.setAttribute('color', 'mint');
      badge.setAttribute('type', 'fill');
      badge.textContent = 'Active';
      document.getElementById(id)?.append(badge);
    }
  });
  const fill = page.locator('#scope lab-badge [part="badge"]');
  const neighbor = page.locator('#neighbor lab-badge [part="badge"]');
  const originalNeighbor = await neighbor.evaluate(
    (badge) => getComputedStyle(badge).backgroundColor,
  );
  const accepted = await page.evaluate(() => {
    const mint: [number, number, number] = [24, 170, 162];
    const result = window.colorsProof.apply({ palette: { mint } });
    mint[0] = 200;
    return result;
  });
  expect(accepted.palette).toEqual({ mint: [24, 170, 162] });
  await expect(fill).toHaveCSS('background-color', 'rgb(24, 170, 162)');
  await page.evaluate(() => window.colorsProof.setTheme('dark'));
  await expect.poll(() => page.evaluate(() => window.colorsProof.scope.state?.theme)).toBe('dark');
  await expect(fill).toHaveCSS('background-color', 'rgb(24, 170, 162)');
  expect(
    await page.evaluate(() => window.colorsProof.scope.update({ palette: { typo: [1, 2, 3] } })),
  ).toMatchObject({ ok: false, state: { palette: accepted.palette } });
  await expect(fill).toHaveCSS('background-color', 'rgb(24, 170, 162)');
  expect(await page.evaluate(() => window.colorsProof.scope.state?.palette)).toEqual({
    mint: [24, 170, 162],
  });
  expect((await page.evaluate(() => window.colorsProof.apply({ palette: {} }))).palette).toEqual(
    {},
  );
  await expect(fill).toHaveCSS('background-color', originalNeighbor);
  await expect(neighbor).toHaveCSS('background-color', originalNeighbor);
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
      window.colorsProof.apply({ theme: 'light', contrast: 'more', backgrounds: [[0, 0, 0]] }),
    ),
  ).toMatchObject({ theme: 'light', contrast: 'more', backgrounds: [[0, 0, 0]] });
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
      return window.colorsProof.apply({ backgrounds: [[255, 255, 255]] });
    }),
  ).toMatchObject({ theme: 'dark', backgrounds: [[255, 255, 255]] });
  await expect(page.locator('#scope')).toHaveAttribute('data-theme', 'dark');
  await expect(page.locator('#scope h2')).toHaveCSS('color', 'rgb(16, 16, 18)');
  expect(
    await page.evaluate(() =>
      window.colorsProof.apply({
        contrast: 'normal',
        backgrounds: [
          [0, 0, 0],
          [255, 255, 255],
        ],
      }),
    ),
  ).toMatchObject({ theme: 'dark', contrast: 'normal' });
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
  expect(
    await page.evaluate(() => window.colorsProof.scope.update({ backgrounds: [] })),
  ).toMatchObject({ ok: false, state: null });
  await page.locator('#scope').evaluate((element) => {
    element.setAttribute('data-theme', 'dark');
    element.setAttribute('data-contrast', 'more');
    element.setAttribute('data-labui-color-scope', 'application-scope');
  });
  expect(
    await page.evaluate(() => window.colorsProof.apply({ theme: 'light', contrast: 'normal' })),
  ).toMatchObject({ theme: 'light', contrast: 'normal' });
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
  expect(await page.evaluate(() => window.colorsProof.apply({ theme: 'dark' }))).toMatchObject({
    theme: 'dark',
  });
  await expect(page.locator('#scope h2')).toHaveCSS('color', 'rgb(246, 248, 250)');
  await expect(page.locator('#shadow-host span')).toHaveCSS('color', 'rgb(246, 248, 250)');
  expect(await page.locator('#neighbor').evaluate((element) => element.outerHTML)).toBe(neighbor);
  const accepted = await page.evaluate(() =>
    window.colorsProof.apply({ theme: 'light', contrast: 'more' }),
  );
  expect(accepted).toMatchObject({ theme: 'light', contrast: 'more' });
  await expect(page.locator('#shadow-host span')).toHaveCSS('color', 'rgb(16, 16, 18)');
  const before = await page.locator('#scope').evaluate((element) => element.outerHTML);
  expect(
    await page.evaluate(() =>
      window.colorsProof.scope.update({
        backgrounds: [
          [0, 0, 0],
          [255, 255, 255],
        ],
      }),
    ),
  ).toMatchObject({ ok: false, state: accepted });
  expect(await page.locator('#scope').evaluate((element) => element.outerHTML)).toBe(before);
  expect(await page.evaluate(() => window.colorsProof.errors.length)).toBe(1);
  expect(
    await page.evaluate(() => window.colorsProof.apply({ backgrounds: [[0, 0, 0]] })),
  ).toMatchObject({ theme: 'light', contrast: 'more', backgrounds: [[0, 0, 0]] });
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

test('Badge tint changes without recolouring Brand Fill or Save', async ({ page }) => {
  await page.goto('/colors.html');
  const scope = page.locator('#theme-sample');
  const choice = page.getByLabel('Цвет метки');
  const badge = scope.locator('#sample-badge .badge');
  await scope.locator('#sample-badge').evaluate((element) => {
    const fill = element.cloneNode(true) as HTMLElement;
    fill.id = 'sample-brand-fill';
    fill.setAttribute('type', 'fill');
    element.after(fill);
  });
  const fill = scope.locator('#sample-brand-fill .badge');
  const action = scope.locator('#sample-primary button');
  const neighbor = page.locator('#neighbor-badge .badge');
  await expect(scope).toHaveAttribute('data-contrast', 'normal');
  const paint = (element: Element) => getComputedStyle(element).backgroundColor;
  const before = await action.evaluate(paint);
  const neighborBefore = await neighbor.evaluate(paint);
  const fillBefore = await fill.evaluate(paint);
  const inkBefore = await fill.evaluate((element) => getComputedStyle(element).color);

  await choice.selectOption('#a34600');
  await expect(badge).toHaveCSS('background-color', 'rgba(163, 70, 0, 0.12)');
  await expect(fill).toHaveCSS('background-color', fillBefore);
  await expect(fill).toHaveCSS('color', inkBefore);
  await expect(action).toHaveCSS('background-color', before);
  await page.getByLabel('Повышенный контраст').check();
  await expect(scope).toHaveAttribute('data-contrast', 'more');
  const acceptedInk = await badge.evaluate((element) => getComputedStyle(element).color);

  await choice.evaluate((element: HTMLSelectElement) => {
    element.add(new Option('Invalid', 'invalid', true, true));
    element.dispatchEvent(new Event('change', { bubbles: true }));
  });
  await expect(choice).toHaveValue('#a34600');
  await expect(badge).toHaveCSS('color', acceptedInk);
  await expect(scope).toHaveAttribute('data-contrast', 'more');

  await choice.selectOption('');
  await expect(badge).not.toHaveCSS('background-color', 'rgba(163, 70, 0, 0.12)');
  await expect(neighbor).toHaveCSS('background-color', neighborBefore);
});
