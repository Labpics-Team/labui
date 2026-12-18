import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { type Page, expect, test } from '@playwright/test';

const cap = (page: Page, renderer: string, size: string, count: number) =>
  page.getByTestId(`${renderer}-${size}-${count}`).locator('.lab-kbd-key');
const paint = (el: Element) => {
  const s = getComputedStyle(el);
  const rim = getComputedStyle(el, '::before');
  const edge = getComputedStyle(el, '::after');
  return {
    family: s.fontFamily,
    weight: s.fontWeight,
    fontSize: s.fontSize,
    lineHeight: s.lineHeight,
    gradient: s.backgroundImage,
    color: s.color,
    radius: s.borderRadius,
    shadow: s.boxShadow,
    border: rim.borderTopColor,
    stroke: rim.borderTopWidth,
    edge: edge.backgroundColor,
    depth: edge.bottom,
  };
};

test.beforeEach(async ({ page }) => {
  await page.goto('/kbd.html');
  await expect(page.getByTestId('react-s-1')).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
});

test('single slots, nested chords and legacy size keep keyboard-input semantics', async ({
  page,
  request,
}) => {
  expect(await (await request.get('/kbd.html')).text()).toContain('<lab-kbd');
  for (const renderer of ['lit', 'react']) {
    const single = page.getByTestId(`${renderer}-slot`);
    const singleKey = renderer === 'lit' ? single.locator('kbd') : single;
    expect(await singleKey.evaluate((el) => el.tagName)).toBe('KBD');
    await expect(single).toHaveText('Esc');
    for (const size of ['s', 'l'])
      for (const count of [1, 2, 3, 4]) {
        const keys = cap(page, renderer, size, count);
        await expect(keys).toHaveCount(count);
        for (const key of await keys.all()) {
          expect(
            await key.evaluate((el) => el.tagName === 'KBD' && el.parentElement?.tagName === 'KBD'),
          ).toBe(true);
        }
      }
    const alias = page.getByTestId(`${renderer}-alias`);
    const key = renderer === 'lit' ? alias.locator('kbd') : alias;
    await expect(key).toHaveAttribute('data-size', 'l');
    expect(await key.evaluate((el) => (el as HTMLElement).tabIndex)).toBe(-1);
  }
});

test('Ctrl+N stays one text cap and follows the theme font family', async ({ page }) => {
  await page.evaluate(() =>
    document.documentElement.style.setProperty('--lab-font-family', 'monospace'),
  );
  for (const renderer of ['lit', 'react']) {
    const label = page.getByTestId(`${renderer}-shortcut-label`);
    const rendered = await label.evaluate((element: HTMLElement) => {
      const customElement = element.tagName === 'LAB-KBD';
      const root = customElement ? element.shadowRoot : null;
      const cap = customElement ? root?.querySelector('.lab-kbd-key') : element;
      return {
        text: element.textContent,
        capCount: customElement
          ? (root?.querySelectorAll('.lab-kbd-key').length ?? 0)
          : Number(element.matches('.lab-kbd-key')) +
            element.querySelectorAll('.lab-kbd-key').length,
        kbdCount: customElement
          ? (root?.querySelectorAll('kbd').length ?? 0)
          : Number(element.tagName === 'KBD') + element.querySelectorAll('kbd').length,
        fontFamily: cap ? getComputedStyle(cap).fontFamily : '',
      };
    });

    expect(rendered.text).toBe('Ctrl+N');
    expect(rendered.capCount).toBe(1);
    expect(rendered.kbdCount).toBe(1);
    expect(rendered.fontFamily).toBe('monospace');
  }
});

test('small and large text roles remain live and isolated in both renderers', async ({ page }) => {
  const read = (renderer: string, size: string) =>
    cap(page, renderer, size, 1)
      .first()
      .evaluate((element) => {
        const style = getComputedStyle(element);
        return {
          fontSize: style.fontSize,
          lineHeight: style.lineHeight,
          fontWeight: style.fontWeight,
          letterSpacing: style.letterSpacing,
        };
      });
  const roles = {
    s: {
      name: 'caption-xs',
      values: {
        'font-size': '15px',
        'line-height': '18px',
        'font-weight': '600',
        'letter-spacing': '0.5px',
      },
    },
    l: {
      name: 'body-emphasized',
      values: {
        'font-size': '19px',
        'line-height': '26px',
        'font-weight': '700',
        'letter-spacing': '1.25px',
      },
    },
  } as const;
  const properties = Object.keys(roles.s.values);

  for (const size of ['s', 'l'] as const) {
    const { name: role, values } = roles[size];
    const original = {
      lit: await read('lit', size),
      react: await read('react', size),
    };
    const otherSize = size === 's' ? 'l' : 's';

    for (const renderer of ['lit', 'react'] as const) {
      const otherRenderer = renderer === 'lit' ? 'react' : 'lit';
      const unaffectedSize = await read(renderer, otherSize);
      await page.getByTestId(renderer + '-renderer').evaluate(
        (container, override) => {
          for (const [property, value] of Object.entries(override.values))
            container.style.setProperty('--lab-text-' + override.role + '-' + property, value);
        },
        { role, values },
      );

      expect(await read(renderer, size)).toEqual({
        fontSize: values['font-size'],
        lineHeight: values['line-height'],
        fontWeight: values['font-weight'],
        letterSpacing: values['letter-spacing'],
      });
      expect(await read(renderer, otherSize)).toEqual(unaffectedSize);
      expect(await read(otherRenderer, size)).toEqual(original[otherRenderer]);

      await page.getByTestId(renderer + '-renderer').evaluate(
        (container, override) => {
          for (const property of override.names)
            container.style.removeProperty('--lab-text-' + override.role + '-' + property);
        },
        { role, names: properties },
      );
      expect(await read(renderer, size)).toEqual(original[renderer]);
    }
  }
});

test('the delivered SSR adapter preserves a chord across hydration and later updates', async ({
  browser,
  baseURL,
}) => {
  // A fresh process catches bootstrap ordering: an earlier SSR import in the
  // Playwright worker must not accidentally prepare the registry for this test.
  const module = new URL('../../../packages/vue/dist/ssr.js', import.meta.url).href;
  const output = execFileSync(
    process.execPath,
    [
      '--input-type=module',
      '-e',
      `const {renderKbd} = await import(${JSON.stringify(module)}); process.stdout.write(renderKbd({keys:['Ctrl','Shift','P'],size:'l'}));`,
    ],
    { encoding: 'utf8' },
  );
  expect(output).toContain('shadowrootmode="open"');
  expect(output).toContain('keys=');
  const installer = new URL(
    '../../../packages/core/node_modules/@lit-labs/ssr/lib/dom-shim.js',
    import.meta.url,
  ).href;
  const preserved = execFileSync(
    process.execPath,
    [
      '--input-type=module',
      '-e',
      `const {installWindowOnGlobal}=await import(${JSON.stringify(installer)}); installWindowOnGlobal(); const previous=customElements; previous.define('lab-kbd-sentinel',class extends HTMLElement{}); await import(${JSON.stringify(module)}); process.stdout.write(String(customElements===previous && !!customElements.get('lab-kbd-sentinel')));`,
    ],
    { encoding: 'utf8' },
  );
  expect(preserved).toBe('true');
  const page = await browser.newPage();
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  try {
    await page.route('**/kbd-ssr.html', async (route) => {
      const response = await route.fetch();
      await route.fulfill({
        response,
        body: (await response.text()).replace('<!-- SSR-KBD -->', output),
      });
    });
    await page.goto(`${baseURL}/_fixtures/kbd-ssr.html`);
    await page.evaluate(async () => {
      await customElements.whenDefined('lab-kbd');
      const key = document.querySelector('lab-kbd');
      if (!key) throw new Error('Missing server-rendered Kbd');
      await key.updateComplete;
      key.size = 's';
      await key.updateComplete;
    });
    await expect(page.locator('lab-kbd .lab-kbd-key')).toHaveText(['Ctrl', 'Shift', 'P']);
    expect(
      await page.locator('lab-kbd').evaluate((el) => (el as HTMLElementTagNameMap['lab-kbd']).keys),
    ).toEqual(['Ctrl', 'Shift', 'P']);
    expect(errors).toEqual([]);
  } finally {
    await page.close();
  }
});

test('keys fit their labels with matching Lit and React geometry', async ({ page }) => {
  for (const size of ['s', 'l'])
    for (const count of [1, 2, 3, 4]) {
      const lit = cap(page, 'lit', size, count);
      const react = cap(page, 'react', size, count);
      const height = size === 's' ? 16 : 24;
      const minimum = height * count + 2 * (count - 1);
      const boxes = await Promise.all(
        ['lit', 'react'].map((renderer) =>
          page.getByTestId(`${renderer}-${size}-${count}`).boundingBox(),
        ),
      );
      expect(boxes[0]?.width).toBeGreaterThanOrEqual(minimum);
      expect(boxes[0]?.width).toBe(boxes[1]?.width);
      for (const box of boxes) expect(box?.height).toBe(height);
      for (let i = 0; i < count; i++) {
        const actual = await react.nth(i).evaluate(paint);
        expect(actual).toEqual(await lit.nth(i).evaluate(paint));
        expect(actual.family).toContain('Geist');
        expect(actual.family).not.toContain('Mono');
        expect(actual.weight).toBe('500');
        expect(actual.fontSize).toBe(size === 's' ? '12px' : '16px');
        expect(actual.lineHeight).toBe(size === 's' ? '12px' : '24px');
        expect(actual.radius).toBe(size === 's' ? '4px' : '6px');
        expect(actual.depth).toBe(size === 's' ? '-1px' : '-2px');
        expect(actual.stroke).toBe('1px');
        expect(actual.shadow).toBe('none');
      }
      if (count > 1)
        expect((await react.nth(0).evaluate(paint)).gradient).not.toBe(
          (await react.nth(1).evaluate(paint)).gradient,
        );
    }
});

test('semantic paint roles affect both renderers and follow the theme', async ({ page }) => {
  const lit = cap(page, 'lit', 'l', 4).first();
  const react = cap(page, 'react', 'l', 4).first();
  const before = await lit.evaluate(paint);
  await page.evaluate(() => document.documentElement.setAttribute('data-theme', 'dark'));
  await expect.poll(() => lit.evaluate((el) => getComputedStyle(el).color)).not.toBe(before.color);
  expect(await lit.evaluate(paint)).toEqual(await react.evaluate(paint));
  await page.evaluate(() => {
    document.documentElement.style.setProperty('--lab-fill-tertiary', 'rgb(1, 2, 3)');
    document.documentElement.style.setProperty('--lab-label-secondary', 'rgb(4, 5, 6)');
  });
  for (const el of [lit, react]) {
    expect((await el.evaluate(paint)).gradient).toContain('rgb(1, 2, 3)');
    expect((await el.evaluate(paint)).color).toBe('rgb(4, 5, 6)');
  }
});

test('long names and text scaling grow without clipping', async ({ page }) => {
  await page.evaluate(() =>
    document.documentElement.style.setProperty('--lab-font-family', 'monospace'),
  );
  for (const scale of [1, 1.25, 2]) {
    await page.evaluate((scale) => {
      document.documentElement.style.fontSize = `${16 * scale}px`;
    }, scale);
    for (const renderer of ['lit', 'react']) {
      const keys = page.getByTestId(`${renderer}-long`).locator('.lab-kbd-key');
      for (const key of await keys.all()) {
        await expect(key).toHaveCSS('font-family', 'monospace');
        const bounds = await key.evaluate((el) => {
          const range = document.createRange();
          range.selectNodeContents(el);
          const text = range.getBoundingClientRect();
          const cap = el.getBoundingClientRect();
          return {
            width: cap.width,
            height: cap.height,
            textWidth: text.width,
            textHeight: text.height,
          };
        });
        expect(bounds.width).toBeGreaterThanOrEqual(bounds.textWidth + 8 * scale - 0.1);
        expect(bounds.height).toBe(24 * scale);
        expect(bounds.textHeight).toBeLessThanOrEqual(bounds.height);
      }
    }
  }
});

for (const theme of ['light', 'dark'])
  test(`eight variants render identically in ${theme}`, async ({ page }, testInfo) => {
    await page.evaluate(
      (theme) => document.documentElement.setAttribute('data-theme', theme),
      theme,
    );
    // Use the same physical origin: natural section positions have fractional
    // heading advances, which would compare two different text raster phases.
    const capture = async (renderer: string) => {
      const matrix = page.getByTestId(`${renderer}-renderer`);
      await matrix.evaluate((el) => {
        for (const other of document.querySelectorAll<HTMLElement>('.kbd-matrix'))
          other.style.visibility = 'hidden';
        (el as HTMLElement).style.cssText =
          'position:fixed;top:0;left:0;width:1000px;visibility:visible;background:var(--lab-bg-primary)';
      });
      return matrix.screenshot();
    };
    const lit = await capture('lit');
    const react = await capture('react');
    await testInfo.attach(`kbd-${theme}`, { body: lit, contentType: 'image/png' });
    expect(lit.equals(react), 'Lit and React must paint the same pixels').toBe(true);
  });

test('the cap surface and outside bottom edge follow the Figma SVG', async ({ page }, testInfo) => {
  const source = readFileSync(
    new URL('fixtures/kbd-small-key.svg', import.meta.url),
    'utf8',
  ).replace(/<path[^>]+fill="#3C3C43"[^>]*\/>/, '');
  await page.evaluate(() => {
    const properties = {
      'fill-tertiary': 'rgba(120,120,128,.12)',
      'fill-none': 'rgba(120,120,128,0)',
      'border-base': 'rgba(120,120,128,.16)',
      'border-soft': 'rgba(120,120,128,.08)',
    };
    for (const [role, paint] of Object.entries(properties))
      document.documentElement.style.setProperty(`--lab-${role}`, paint);
    const capture = document.createElement('div');
    capture.id = 'source-comparison';
    capture.style.cssText =
      'position:fixed;top:0;left:0;width:48px;height:51px;background:white;line-height:0';
    const kbd = document.createElement('lab-kbd');
    kbd.style.cssText = 'transform:scale(3);transform-origin:top left';
    capture.append(kbd);
    document.body.replaceChildren(capture);
  });
  const actual = await page.locator('#source-comparison').screenshot();
  const error = await page.evaluate(
    async ({ source, png }) => {
      const pixels = async (src: string) => {
        const image = new Image();
        image.src = src;
        await image.decode();
        const canvas = document.createElement('canvas');
        canvas.width = 48;
        canvas.height = 51;
        const context = canvas.getContext('2d');
        if (!context) throw new Error('Canvas 2D is required for source comparison');
        context.fillStyle = 'white';
        context.fillRect(0, 0, 48, 51);
        context.drawImage(image, 0, 0, 48, 51);
        return context.getImageData(0, 0, 48, 51).data;
      };
      const expected = await pixels(`data:image/svg+xml,${encodeURIComponent(source)}`);
      const actual = await pixels(`data:image/png;base64,${png}`);
      let difference = 0;
      for (let i = 0; i < actual.length; i++)
        if (i % 4 !== 3) difference += Math.abs((actual[i] ?? 0) - (expected[i] ?? 0));
      return difference / (48 * 51 * 3);
    },
    { source, png: actual.toString('base64') },
  );
  await testInfo.attach('kbd-source-surface', { body: actual, contentType: 'image/png' });
  expect(error, 'Mean channel difference from the authored surface at 3x').toBeLessThan(1.25);
});
