import { type Locator, type Page, expect, test } from '@playwright/test';

type Renderer = 'lit' | 'react';
type Size = 's' | 'm' | 'l';
const sizes = ['s', 'm', 'l'] as const;
const renderers = ['lit', 'react'] as const;

function specimen(page: Page, renderer: Renderer, size: Size, variant = 'text') {
  const host = page.getByTestId(`${renderer}-${size}-${variant}`);
  return renderer === 'lit' ? host.locator('button') : host;
}

async function measureButtons(controls: Locator, direction: 'ltr' | 'rtl') {
  return controls.evaluateAll(
    (elements, rtl) =>
      elements.map((element) => {
        const style = getComputedStyle(element);
        const box = element.getBoundingClientRect();
        const host = (element.getRootNode() as ShadowRoot).host ?? element;
        const label = host.querySelector('[data-label]')?.getBoundingClientRect();
        const leading = host
          .querySelector('[slot="icon"], [data-optical-edge="start"]')
          ?.getBoundingClientRect();
        const trailing = host
          .querySelector('[slot="icon-end"], [data-optical-edge="end"]')
          ?.getBoundingClientRect();
        const start = (rect: DOMRect) => (rtl ? box.right - rect.right : rect.left - box.left);
        const end = (rect: DOMRect) => (rtl ? rect.left - box.left : box.right - rect.right);
        return {
          id: host.getAttribute('data-testid'),
          direction: style.direction,
          height: box.height,
          width: box.width,
          radius: Number.parseFloat(style.borderTopLeftRadius),
          inset: Number.parseFloat(style.paddingInlineStart),
          labelStart: label ? start(label) : null,
          labelEnd: label ? end(label) : null,
          leadingStart: leading ? start(leading) : null,
          leadingTop: leading ? leading.top - box.top : null,
          leadingWidth: leading?.width ?? null,
          trailingEnd: trailing ? end(trailing) : null,
          trailingTop: trailing ? trailing.top - box.top : null,
          trailingWidth: trailing?.width ?? null,
          leadingGap: leading && label ? start(label) - start(leading) - leading.width : null,
          trailingGap: trailing && label ? end(label) - end(trailing) - trailing.width : null,
          overflow: element.scrollWidth - element.clientWidth,
        };
      }),
    direction === 'rtl',
  );
}

async function measureButton(control: Locator, direction: 'ltr' | 'rtl' = 'ltr') {
  const results = await measureButtons(control, direction);
  if (results.length !== 1 || !results[0]) throw new Error(`Expected one button for ${control}`);
  return results[0];
}

type ButtonMetrics = Awaited<ReturnType<typeof measureButton>>;

function expectGeometry(actual: ButtonMetrics, expected: Partial<ButtonMetrics>, context: string) {
  const differences = [];
  for (const key of Object.keys(expected) as (keyof ButtonMetrics)[]) {
    const value = actual[key];
    const target = expected[key];
    if (value === target) continue;
    // Same 0.05 CSS pixel tolerance as toBeCloseTo(..., 1).
    if (typeof value === 'number' && typeof target === 'number' && Math.abs(value - target) < 0.05)
      continue;
    differences.push({ key, expected: target, received: value });
  }
  expect(
    differences.slice(0, 3),
    `${actual.id} at ${context}: ${differences.length} differences`,
  ).toEqual([]);
}

async function openButtons(page: Page) {
  await page.goto('/_fixtures/optical-buttons.html');
  await expect(specimen(page, 'react', 'm')).toBeVisible();
  await page.evaluate(() => {
    document.documentElement.style.setProperty('--lab-radius-corner-k', '1');
    return document.fonts.ready;
  });
}

test('button: exterior text and icon edges follow geometry without changing internal gaps', async ({
  page,
}) => {
  await openButtons(page);
  const variants = ['text', 'start', 'end', 'both', 'icon'] as const;
  for (const scale of [1, 1.25, 1.5, 2]) {
    for (const direction of ['ltr', 'rtl'] as const) {
      await page.evaluate(
        ({ scale, direction }) => {
          document.documentElement.style.fontSize = `${16 * scale}px`;
          document.documentElement.dir = direction;
        },
        { scale, direction },
      );
      for (const size of sizes) {
        const buttons = variants
          .flatMap((variant) =>
            renderers.map((renderer) => specimen(page, renderer, size, variant)),
          )
          .reduce((a, b) => a.or(b));
        const height = { s: 36, m: 48, l: 56 }[size] * scale;
        const icon = { s: 20, m: 24, l: 24 }[size] * scale;
        const baseInset = (size === 'l' ? 24 : 20) * scale;
        for (const requestedRadius of [0, 8 * scale, 9999]) {
          await page.evaluate(
            ({ size, requestedRadius }) => {
              document.documentElement.style.setProperty(
                `--lab-radius-button-${size}`,
                `${requestedRadius}px`,
              );
            },
            { size, requestedRadius },
          );
          const radius = Math.min(requestedRadius, height / 2);
          const textEdge = baseInset + (2 * radius * radius * (1 - Math.PI / 4)) / height;
          const iconEdge = (height - icon) / 2;
          const afterIcon = iconEdge + icon + 8 * scale;
          const rows = await measureButtons(buttons, direction);
          const byId = new Map(rows.map((row) => [row.id, row]));
          expect(byId.size, 'Button examples must be unique').toBe(rows.length);
          for (const variant of variants) {
            const context = `${scale}× ${direction}, radius ${requestedRadius}px`;
            const lit = byId.get(`lit-${size}-${variant}`);
            const react = byId.get(`react-${size}-${variant}`);
            if (!lit || !react)
              throw new Error(
                `${context}: missing ${lit ? 'React' : 'Lit'} ${size} ${variant} button`,
              );
            const leading = variant === 'start' || variant === 'both' || variant === 'icon';
            const trailing = variant === 'end' || variant === 'both';
            const expected = {
              direction,
              height,
              radius,
              ...(variant === 'icon' && { width: height }),
              labelStart: variant === 'icon' ? null : leading ? afterIcon : textEdge,
              labelEnd: variant === 'icon' ? null : trailing ? afterIcon : textEdge,
              leadingStart: leading ? iconEdge : null,
              leadingTop: leading ? iconEdge : null,
              trailingEnd: trailing ? iconEdge : null,
              trailingTop: trailing ? iconEdge : null,
              leadingGap: leading && variant !== 'icon' ? 8 * scale : null,
              trailingGap: trailing ? 8 * scale : null,
            };
            expectGeometry(lit, expected, context);
            expectGeometry(react, expected, context);
            expectGeometry(
              react,
              {
                height: lit.height,
                width: lit.width,
                radius: lit.radius,
                inset: lit.inset,
              },
              `${context}, compared to Lit`,
            );
          }
        }
      }
    }
  }
});

// Independent area oracle: integrate the polar superellipse. It deliberately
// shares neither coefficients nor Gamma evaluation with the shipped CSS.
function cornerDeficit(k: number) {
  const q = 2 ** -Math.max(0, k);
  const integrand = (t: number) => -Math.expm1(-2 * q * Math.log1p(t ** (1 / q)));
  const steps = 4096;
  let sum = integrand(0) + integrand(1);
  for (let i = 1; i < steps; i++) sum += (i % 2 === 0 ? 2 : 4) * integrand(i / steps);
  return sum / (3 * steps);
}

test('button: live corner shape uses its own area, with a round fallback', async ({ page }) => {
  await openButtons(page);
  const shaped = await page.evaluate(() => CSS.supports('corner-shape: superellipse(1)'));
  for (const k of [-2, 0, 0.25, 1, 1.1, 2.3, 4, 8]) {
    await page.evaluate((value) => {
      document.documentElement.style.setProperty('--lab-radius-corner-k', String(value));
      document.documentElement.style.setProperty('--lab-radius-button-m', '9999px');
    }, k);
    const expected = 20 + 24 * (shaped ? cornerDeficit(k) : 1 - Math.PI / 4);
    for (const renderer of renderers) {
      const measured = await measureButton(specimen(page, renderer, 'm'));
      expect(measured.height).toBe(48);
      expect(measured.radius).toBe(24);
      expect(measured.inset, `${renderer}/K=${k}`).toBeCloseTo(expected, 2);
    }
  }
});

test('button: custom icon size stays centered and long text grows without clipping', async ({
  page,
}) => {
  await openButtons(page);
  for (const size of sizes) {
    for (const iconSize of [16, 32]) {
      await page.evaluate(
        ({ size, iconSize }) => {
          document.documentElement.style.setProperty(
            `--lab-size-button-${size}-icon`,
            `${iconSize}px`,
          );
        },
        { size, iconSize },
      );
      for (const renderer of renderers) {
        const measured = await measureButton(specimen(page, renderer, size, 'both'));
        const context = `${renderer}/${size}/icon-size=${iconSize}`;
        const iconEdge = (measured.height - iconSize) / 2;
        expect(measured.leadingStart, context).toBeCloseTo(iconEdge, 1);
        expect(measured.trailingEnd, context).toBeCloseTo(iconEdge, 1);
        expect(measured.leadingTop, context).toBeCloseTo(iconEdge, 1);
        expect(measured.trailingTop, context).toBeCloseTo(iconEdge, 1);
      }
    }
  }
  for (const renderer of renderers) {
    for (const size of sizes) {
      const short = await measureButton(specimen(page, renderer, size, 'short'));
      expect(short.width).toBeGreaterThanOrEqual(short.height);
      const control = specimen(page, renderer, size, 'long');
      const long = await measureButton(control);
      expect(long.height).toBeGreaterThan({ s: 36, m: 48, l: 56 }[size]);
      expect(long.overflow).toBeLessThanOrEqual(1);
      await expect(control).toHaveAccessibleName('Сохранить изменения в проекте');
    }
  }
});

for (const direction of ['ltr', 'rtl'] as const) {
  test(`Compact buttons keep one centered glyph as the toolbar narrows in ${direction}`, async ({
    page,
  }) => {
    const resize = (width: number) => page.setViewportSize({ width, height: 740 });
    await resize(900);
    await openButtons(page);
    await page.evaluate((value) => {
      document.documentElement.dir = value;
    }, direction);
    for (const renderer of renderers) {
      const control = specimen(page, renderer, 'm', 'responsive');
      const measure = () => measureButton(control, direction);
      const tailSize = renderer === 'lit' ? 16 : 24;
      const tailInset = (48 - tailSize) / 2;
      const expectSameAction = async () => {
        await expect(control).toBeFocused();
        await expect(control).toHaveAccessibleName('Настройки вида');
      };

      await control.focus();
      const expanded = await measure();
      expectGeometry(
        expanded,
        { direction, leadingWidth: 24, trailingWidth: tailSize },
        'expanded',
      );

      await resize(720);
      await expect.poll(measure, { message: `${renderer}: leading glyph` }).toMatchObject({
        width: 48,
        height: 48,
        leadingStart: 12,
        leadingTop: 12,
        leadingWidth: 24,
        trailingWidth: 0,
      });
      await expectSameAction();

      await resize(680);
      await expect.poll(measure, { message: `${renderer}: trailing glyph` }).toMatchObject({
        width: 48,
        height: 48,
        leadingWidth: 0,
        trailingEnd: tailInset,
        trailingTop: tailInset,
        trailingWidth: tailSize,
      });
      await expectSameAction();

      await resize(900);
      await expect.poll(measure).toEqual(expanded);
      await expectSameAction();
    }
  });
}

test('shared styles: loading another React entry preserves component overrides', async ({
  page,
}) => {
  await openButtons(page);
  const select = page.getByTestId('import-order').locator('.lab-select-trigger');
  await expect(select).toBeVisible();
  const measure = () =>
    select.evaluate((element) => {
      const style = getComputedStyle(element);
      const rect = element.getBoundingClientRect();
      const indicator = element.querySelector('.lab-select-indicator')?.getBoundingClientRect();
      return {
        width: rect.width,
        height: rect.height,
        minWidth: style.minInlineSize,
        inset: style.paddingInlineEnd,
        border: style.getPropertyValue('--_lab-optical-border'),
        iconCenter: indicator ? rect.right - indicator.left - indicator.width / 2 : 0,
      };
    });
  const before = await measure();
  expect(before.height).toBe(48);
  expect(before.width).toBeGreaterThanOrEqual(before.height);
  await page.getByTestId('load-component').click();
  await expect(page.getByTestId('import-order').getByText('Подключён')).toBeVisible();
  expect(await measure()).toEqual(before);
});

test('standalone Lit: optical geometry is present before JavaScript or React loads', async ({
  browser,
  baseURL,
}) => {
  const context = await browser.newContext({ javaScriptEnabled: false, baseURL });
  try {
    const page = await context.newPage();
    await page.goto('/colors.html');
    const control = page.locator('#sample-primary button');
    await expect(control).toBeVisible();
    for (const scale of [1, 1.25, 2]) {
      await page.locator('html').evaluate((element, value) => {
        element.style.fontSize = `${16 * value}px`;
      }, scale);
      const measured = await control.evaluate((element) => {
        const style = getComputedStyle(element);
        return {
          height: element.getBoundingClientRect().height,
          computedHeight: style.getPropertyValue('--_lab-optical-height'),
          radius: Number.parseFloat(style.borderTopLeftRadius),
          inset: Number.parseFloat(style.paddingInlineStart),
        };
      });
      expect(measured.height).toBe(48 * scale);
      expect(measured.computedHeight).toBe(`${48 * scale}px`);
      expect(measured.radius).toBe(16 * scale);
      expect(measured.inset).toBeGreaterThan(20 * scale);
    }
  } finally {
    await context.close();
  }
});

test('component geometry wins over tag resets without depending on stylesheet order', async ({
  page,
}) => {
  await openButtons(page);
  const controls = [
    specimen(page, 'lit', 'm'),
    specimen(page, 'react', 'm'),
    page.getByTestId('import-order').locator('.lab-select-trigger'),
  ];
  const before = await Promise.all(controls.map((control) => measureButton(control)));
  await page.addStyleTag({
    content:
      'button, input { border-radius: 0; padding: 0; min-inline-size: 0; min-block-size: 0; }',
  });
  expect(await Promise.all(controls.map((control) => measureButton(control)))).toEqual(before);
});
