import { type Locator, type Page, expect, test } from '@playwright/test';

type Renderer = 'lit' | 'react';
type Size = 's' | 'm' | 'l';
const sizes = ['s', 'm', 'l'] as const;
const renderers = ['lit', 'react'] as const;

function specimen(page: Page, renderer: Renderer, size: Size, variant = 'text') {
  const host = page.getByTestId(`${renderer}-${size}-${variant}`);
  return { host, control: renderer === 'lit' ? host.locator('button') : host };
}

async function metrics(control: Locator) {
  return control.evaluate((element) => {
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
    const rtl = style.direction === 'rtl';
    const start = (rect: DOMRect) => (rtl ? box.right - rect.right : rect.left - box.left);
    const end = (rect: DOMRect) => (rtl ? rect.left - box.left : box.right - rect.right);
    return {
      height: box.height,
      width: box.width,
      radius: Number.parseFloat(style.borderTopLeftRadius),
      inset: Number.parseFloat(style.paddingInlineStart),
      labelStart: label ? start(label) : null,
      labelEnd: label ? end(label) : null,
      leadingStart: leading ? start(leading) : null,
      leadingTop: leading ? leading.top - box.top : null,
      trailingEnd: trailing ? end(trailing) : null,
      trailingTop: trailing ? trailing.top - box.top : null,
      leadingGap: leading && label ? start(label) - start(leading) - leading.width : null,
      trailingGap: trailing && label ? end(label) - end(trailing) - trailing.width : null,
      overflow: element.scrollWidth - element.clientWidth,
    };
  });
}

test.beforeEach(async ({ page }) => {
  await page.goto('/_fixtures/optical-buttons.html');
  await expect(specimen(page, 'react', 'm').control).toBeVisible();
  await page.evaluate(() => {
    document.documentElement.style.setProperty('--lab-radius-corner-k', '1');
    return document.fonts.ready;
  });
});

test('button: exterior text and icon edges follow geometry without changing internal gaps', async ({
  page,
}) => {
  for (const scale of [1, 1.25, 1.5, 2]) {
    for (const direction of ['ltr', 'rtl']) {
      await page.evaluate(
        ({ scale, direction }) => {
          document.documentElement.style.fontSize = `${16 * scale}px`;
          document.documentElement.dir = direction;
        },
        { scale, direction },
      );
      for (const size of sizes) {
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
          for (const variant of ['text', 'start', 'end', 'both', 'icon']) {
            const measurements = [];
            for (const renderer of renderers) {
              const measured = await metrics(specimen(page, renderer, size, variant).control);
              const context = `${renderer}/${size}/${variant}/${scale}/${direction}/${requestedRadius}`;
              expect(measured.height, context).toBeCloseTo(height, 1);
              expect(measured.radius, context).toBeCloseTo(radius, 1);
              if (variant === 'icon') expect(measured.width, context).toBeCloseTo(height, 1);
              if (variant === 'text' || variant === 'end')
                expect(measured.labelStart, context).toBeCloseTo(textEdge, 1);
              if (variant === 'text' || variant === 'start')
                expect(measured.labelEnd, context).toBeCloseTo(textEdge, 1);
              if (variant === 'start' || variant === 'both' || variant === 'icon') {
                expect(measured.leadingStart, context).not.toBeNull();
                expect(measured.leadingStart, context).toBeCloseTo(iconEdge, 1);
                expect(measured.leadingTop, context).toBeCloseTo(iconEdge, 1);
              }
              if (variant === 'end' || variant === 'both') {
                expect(measured.trailingEnd, context).not.toBeNull();
                expect(measured.trailingEnd, context).toBeCloseTo(iconEdge, 1);
                expect(measured.trailingTop, context).toBeCloseTo(iconEdge, 1);
              }
              if (variant === 'start' || variant === 'both')
                expect(measured.leadingGap, context).toBeCloseTo(8 * scale, 1);
              if (variant === 'end' || variant === 'both')
                expect(measured.trailingGap, context).toBeCloseTo(8 * scale, 1);
              measurements.push(measured);
            }
            for (const key of ['height', 'width', 'radius', 'inset'] as const) {
              expect(measurements[0]?.[key]).toBeCloseTo(measurements[1]?.[key] ?? -1, 1);
            }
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
  const shaped = await page.evaluate(() => CSS.supports('corner-shape: superellipse(1)'));
  for (const k of [-2, 0, 0.25, 1, 1.1, 2.3, 4, 8]) {
    await page.evaluate((value) => {
      document.documentElement.style.setProperty('--lab-radius-corner-k', String(value));
      document.documentElement.style.setProperty('--lab-radius-button-m', '9999px');
    }, k);
    const expected = 20 + 24 * (shaped ? cornerDeficit(k) : 1 - Math.PI / 4);
    for (const renderer of renderers) {
      const measured = await metrics(specimen(page, renderer, 'm').control);
      expect(measured.height).toBe(48);
      expect(measured.radius).toBe(24);
      expect(measured.inset, `${renderer}/K=${k}`).toBeCloseTo(expected, 2);
    }
  }
});

test('button: custom icon size stays centered and long text grows without clipping', async ({
  page,
}) => {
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
        const measured = await metrics(specimen(page, renderer, size, 'both').control);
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
      const short = await metrics(specimen(page, renderer, size, 'short').control);
      expect(short.width).toBeGreaterThanOrEqual(short.height);
      const { control } = specimen(page, renderer, size, 'long');
      const long = await metrics(control);
      expect(long.height).toBeGreaterThan({ s: 36, m: 48, l: 56 }[size]);
      expect(long.overflow).toBeLessThanOrEqual(1);
      await expect(control).toHaveAccessibleName('Сохранить изменения в проекте');
    }
  }
});

test('shared styles: loading another React entry preserves component overrides', async ({
  page,
}) => {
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
  const controls = [
    specimen(page, 'lit', 'm').control,
    specimen(page, 'react', 'm').control,
    page.getByTestId('import-order').locator('.lab-select-trigger'),
  ];
  const before = await Promise.all(controls.map(metrics));
  await page.addStyleTag({
    content:
      'button, input { border-radius: 0; padding: 0; min-inline-size: 0; min-block-size: 0; }',
  });
  expect(await Promise.all(controls.map(metrics))).toEqual(before);
});
